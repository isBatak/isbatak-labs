use std::collections::{BTreeMap, BTreeSet};
use std::io;
use std::path::{Component, Path, PathBuf};
use std::sync::Arc;

use oxc_resolver::{FileMetadata, FileSystem, FileSystemOs, ResolveError, ResolverGeneric};

pub type SourceResolver = ResolverGeneric<SourceFs>;

#[derive(Debug, Default)]
pub struct MemoryFs {
    files: BTreeMap<PathBuf, String>,
    dirs: BTreeSet<PathBuf>,
}

impl MemoryFs {
    pub fn new(files: impl IntoIterator<Item = (PathBuf, String)>) -> Self {
        let files: BTreeMap<PathBuf, String> = files
            .into_iter()
            .map(|(path, source)| (normalize(&path), source))
            .collect();
        let dirs = files
            .keys()
            .flat_map(|path| path.ancestors().skip(1).map(Path::to_path_buf))
            .collect();
        Self { files, dirs }
    }

    pub fn read(&self, path: &Path) -> io::Result<&str> {
        self.files
            .get(&normalize(path))
            .map(String::as_str)
            .ok_or_else(|| not_found(path))
    }

    fn metadata(&self, path: &Path) -> io::Result<FileMetadata> {
        let path = normalize(path);
        if self.files.contains_key(&path) {
            Ok(FileMetadata::new(true, false, false))
        } else if self.dirs.contains(&path) {
            Ok(FileMetadata::new(false, true, false))
        } else {
            Err(not_found(&path))
        }
    }
}

#[derive(Debug, Clone, Default)]
pub enum SourceFs {
    #[default]
    Os,
    Memory(Arc<MemoryFs>),
}

impl SourceFs {
    pub fn memory(files: impl IntoIterator<Item = (PathBuf, String)>) -> Self {
        Self::Memory(Arc::new(MemoryFs::new(files)))
    }

    pub fn read_source(&self, path: &Path) -> io::Result<String> {
        match self {
            Self::Os => std::fs::read_to_string(path),
            Self::Memory(memory) => memory.read(path).map(str::to_string),
        }
    }
}

impl FileSystem for SourceFs {
    fn new() -> Self {
        Self::Os
    }

    fn read(&self, path: &Path) -> io::Result<Vec<u8>> {
        match self {
            Self::Os => std::fs::read(path),
            Self::Memory(memory) => memory.read(path).map(|source| source.as_bytes().to_vec()),
        }
    }

    fn read_to_string(&self, path: &Path) -> io::Result<String> {
        match self {
            Self::Os => FileSystemOs::read_to_string(path),
            Self::Memory(memory) => memory.read(path).map(str::to_string),
        }
    }

    fn metadata(&self, path: &Path) -> io::Result<FileMetadata> {
        match self {
            Self::Os => FileSystemOs::metadata(path),
            Self::Memory(memory) => memory.metadata(path),
        }
    }

    fn symlink_metadata(&self, path: &Path) -> io::Result<FileMetadata> {
        match self {
            Self::Os => FileSystemOs::symlink_metadata(path),
            Self::Memory(memory) => memory.metadata(path),
        }
    }

    fn read_link(&self, path: &Path) -> Result<PathBuf, ResolveError> {
        match self {
            Self::Os => FileSystemOs::read_link(path),
            Self::Memory(_) => Err(io::Error::new(
                io::ErrorKind::InvalidInput,
                format!("{} is not a symlink", path.display()),
            )
            .into()),
        }
    }

    fn canonicalize(&self, path: &Path) -> io::Result<PathBuf> {
        match self {
            Self::Os => FileSystemOs::canonicalize(path),
            Self::Memory(memory) => memory.metadata(path).map(|_| normalize(path)),
        }
    }
}

fn normalize(path: &Path) -> PathBuf {
    let mut normalized = PathBuf::new();
    for component in path.components() {
        match component {
            Component::CurDir => {}
            Component::ParentDir => {
                normalized.pop();
            }
            other => normalized.push(other),
        }
    }
    normalized
}

fn not_found(path: &Path) -> io::Error {
    io::Error::new(
        io::ErrorKind::NotFound,
        format!("{} is not in the file map", path.display()),
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn memory_files_answer_reads_and_metadata_for_their_ancestors() {
        let fs = SourceFs::memory([(
            PathBuf::from("/node_modules/a/./dist/index.mjs"),
            "export {}".to_string(),
        )]);
        let file = Path::new("/node_modules/a/dist/index.mjs");
        assert_eq!(fs.read_source(file).unwrap(), "export {}");
        assert!(fs.metadata(file).unwrap().is_file());
        assert!(fs.metadata(Path::new("/node_modules/a")).unwrap().is_dir());
        assert!(fs.metadata(Path::new("/")).unwrap().is_dir());
        assert_eq!(
            fs.canonicalize(Path::new("/node_modules/a/dist/../dist/index.mjs"))
                .unwrap(),
            file
        );
        assert!(fs.metadata(Path::new("/node_modules/b")).is_err());
        assert!(fs.read_link(file).is_err());
    }
}
