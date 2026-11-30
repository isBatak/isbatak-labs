use napi_derive::napi;

#[napi]
pub fn version() -> &'static str {
    zag_compiler::VERSION
}
