use std::cell::RefCell;
use std::collections::BTreeSet;
use std::fs;
use std::io;
use std::path::{Path, PathBuf};

thread_local! {
    static READS: RefCell<Option<BTreeSet<PathBuf>>> = const { RefCell::new(None) };
}

pub fn read_source(path: &Path) -> io::Result<String> {
    let source = fs::read_to_string(path)?;
    READS.with_borrow_mut(|reads| {
        if let Some(reads) = reads {
            reads.insert(path.to_path_buf());
        }
    });
    Ok(source)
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
