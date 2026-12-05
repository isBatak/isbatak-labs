use std::cell::RefCell;
use std::collections::BTreeSet;
use std::io;
use std::path::{Path, PathBuf};

use crate::source_fs::SourceFs;

thread_local! {
    static READS: RefCell<Option<BTreeSet<PathBuf>>> = const { RefCell::new(None) };
    static FS: RefCell<SourceFs> = const { RefCell::new(SourceFs::Os) };
}

pub fn read_source(path: &Path) -> io::Result<String> {
    let source = FS.with_borrow(|fs| fs.read_source(path))?;
    READS.with_borrow_mut(|reads| {
        if let Some(reads) = reads {
            reads.insert(path.to_path_buf());
        }
    });
    Ok(source)
}

pub fn reading_from<T>(fs: &SourceFs, run: impl FnOnce() -> T) -> T {
    let outer = FS.replace(fs.clone());
    let value = run();
    FS.set(outer);
    value
}

pub fn recording<T>(run: impl FnOnce() -> T) -> (T, BTreeSet<PathBuf>) {
    let outer = READS.replace(Some(BTreeSet::new()));
    let value = run();
    let reads = READS.replace(outer).unwrap_or_default();
    READS.with_borrow_mut(|outer| {
        if let Some(outer) = outer {
            outer.extend(reads.iter().cloned());
        }
    });
    (value, reads)
}
