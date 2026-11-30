use std::fs;
use std::path::{Path, PathBuf};

use oxc_allocator::Allocator;
use oxc_ast::ast::{Expression, ObjectPropertyKind};
use oxc_parser::Parser;
use oxc_span::SourceType;
use zag_compiler::{DiagnosticCode, LoadedMachine, MachineLoader, SUPPORTED_CORE_VERSION};

fn package_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../..")
}

fn first_line(source: &str) -> &str {
    source.lines().next().unwrap_or_default()
}

fn config_keys(config: &str) -> String {
    let allocator = Allocator::default();
    let expression = Parser::new(&allocator, config, SourceType::mjs())
        .parse_expression()
        .unwrap();
    let Expression::ObjectExpression(object) = expression else {
        panic!("config is not an object");
    };
    object
        .properties
        .iter()
        .map(|property| match property {
            ObjectPropertyKind::ObjectProperty(property) => property
                .key
                .static_name()
                .map(|name| name.to_string())
                .unwrap_or_else(|| "<computed>".to_string()),
            ObjectPropertyKind::SpreadProperty(_) => "...".to_string(),
        })
        .collect::<Vec<_>>()
        .join(", ")
}

fn summary(loaded: &LoadedMachine) -> String {
    let file = |path: &Path| {
        path.file_name()
            .and_then(|name| name.to_str())
            .unwrap_or_default()
            .to_string()
    };
    format!(
        "package: {}\nversion: {}\ncore: {}\nmachine module: {}\nmachine config keys: {}\nconnect module: {}\nconnect: {}\n",
        loaded.package,
        loaded.version,
        loaded.core_version,
        file(&loaded.machine_module.path),
        config_keys(loaded.machine_config_source()),
        file(&loaded.connect_module.path),
        first_line(loaded.connect_source()),
    )
}

fn load(specifier: &str) -> LoadedMachine {
    MachineLoader::new()
        .load(&package_root(), specifier)
        .unwrap_or_else(|diagnostic| panic!("{diagnostic}"))
}

#[test]
fn loads_tabs() {
    let tabs = load("@zag-js/tabs");
    assert_eq!(tabs.core_version, SUPPORTED_CORE_VERSION);
    assert!(tabs.machine_config_source().starts_with('{'));
    assert!(tabs.machine_config_source().ends_with('}'));
    assert!(tabs.machine_config_source().contains("initialState()"));
    assert!(
        tabs.connect_source()
            .starts_with("function connect(service, normalize)")
    );
    insta::assert_snapshot!(summary(&tabs));
}

#[test]
fn loads_popover_with_imported_create_machine() {
    let popover = load("@zag-js/popover");
    assert!(popover.machine_config_source().contains("initialState("));
    insta::assert_snapshot!(summary(&popover));
}

#[test]
fn loads_tooltip_with_imported_create_machine() {
    let tooltip = load("@zag-js/tooltip");
    assert!(tooltip.machine_config_source().contains("initialState:"));
    insta::assert_snapshot!(summary(&tooltip));
}

struct Fixture {
    root: PathBuf,
}

impl Fixture {
    fn new(name: &str) -> Self {
        let root =
            std::env::temp_dir().join(format!("zag-compiler-loader-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(&root).unwrap();
        Self { root }
    }

    fn package(&self, name: &str, version: &str, files: &[(&str, &str)]) -> &Self {
        let dir = self.root.join("node_modules").join(name);
        fs::create_dir_all(&dir).unwrap();
        fs::write(
            dir.join("package.json"),
            format!(
                r#"{{"name":"{name}","version":"{version}","exports":{{".":{{"import":"./index.mjs"}}}}}}"#
            ),
        )
        .unwrap();
        for (file, source) in files {
            let path = dir.join(file);
            fs::create_dir_all(path.parent().unwrap()).unwrap();
            fs::write(path, source).unwrap();
        }
        self
    }

    fn core(&self, version: &str) -> &Self {
        self.package(
            "@zag-js/core",
            version,
            &[(
                "index.mjs",
                "export function createMachine(c) { return c }\nexport function setup() { return { createMachine } }\n",
            )],
        )
    }

    fn load(&self, specifier: &str) -> Result<LoadedMachine, zag_compiler::Diagnostic> {
        MachineLoader::new().load(&self.root, specifier)
    }
}

impl Drop for Fixture {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.root);
    }
}

#[test]
fn follows_star_exports_and_arrow_connect() {
    let fixture = Fixture::new("star");
    fixture.core(SUPPORTED_CORE_VERSION).package(
        "@zag-js/fake",
        "1.0.0",
        &[
            ("index.mjs", "export * from \"./parts/barrel.mjs\";\n"),
            (
                "parts/barrel.mjs",
                "export { machine as machine } from \"./machine.mjs\";\nexport * from \"./connect.mjs\";\n",
            ),
            (
                "parts/machine.mjs",
                "import { setup as s } from \"@zag-js/core\";\nconst { createMachine: cm } = s();\nexport const machine = cm({ initialState() { return \"idle\" } });\n",
            ),
            (
                "parts/connect.mjs",
                "export const connect = (service, normalize) => ({});\n",
            ),
        ],
    );
    let loaded = fixture.load("@zag-js/fake").unwrap();
    assert_eq!(
        loaded.machine_config_source(),
        "{ initialState() { return \"idle\" } }"
    );
    assert_eq!(loaded.connect_source(), "(service, normalize) => ({})");
}

#[test]
fn rejects_other_core_versions() {
    let fixture = Fixture::new("version");
    fixture.core("1.0.0").package(
        "@zag-js/fake",
        "1.0.0",
        &[(
            "index.mjs",
            "import { createMachine } from \"@zag-js/core\";\nexport const machine = createMachine({});\nexport function connect() {}\n",
        )],
    );
    let diagnostic = fixture.load("@zag-js/fake").unwrap_err();
    assert_eq!(diagnostic.code, DiagnosticCode::UnsupportedCoreVersion);
    assert!(diagnostic.message.contains("@zag-js/core@1.0.0"));
}

#[test]
fn reports_unresolved_packages_and_missing_exports() {
    let fixture = Fixture::new("missing");
    fixture.core(SUPPORTED_CORE_VERSION).package(
        "@zag-js/fake",
        "1.0.0",
        &[(
            "index.mjs",
            "import { createMachine } from \"@zag-js/core\";\nexport const machine = createMachine({});\n",
        )],
    );
    let missing_package = fixture.load("@zag-js/nope").unwrap_err();
    assert_eq!(missing_package.code, DiagnosticCode::UnresolvedMachine);

    let missing_connect = fixture.load("@zag-js/fake").unwrap_err();
    assert_eq!(missing_connect.code, DiagnosticCode::UnresolvedMachine);
    assert!(missing_connect.message.contains("\"connect\""));
}

#[test]
fn reports_machines_not_built_with_create_machine() {
    let fixture = Fixture::new("shape");
    fixture.core(SUPPORTED_CORE_VERSION).package(
        "@zag-js/fake",
        "1.0.0",
        &[(
            "index.mjs",
            "import { createMachine } from \"@zag-js/core\";\nconst config = {};\nexport const machine = createMachine(config);\nexport function connect() {}\n",
        )],
    );
    let diagnostic = fixture.load("@zag-js/fake").unwrap_err();
    assert_eq!(diagnostic.code, DiagnosticCode::UnsupportedConstruct);
    assert!(diagnostic.message.contains("inline config object"));

    let other = Fixture::new("factory");
    other.core(SUPPORTED_CORE_VERSION).package(
        "@zag-js/fake",
        "1.0.0",
        &[(
            "index.mjs",
            "const make = (c) => c;\nexport const machine = make({});\nexport function connect() {}\n",
        )],
    );
    let diagnostic = other.load("@zag-js/fake").unwrap_err();
    assert_eq!(diagnostic.code, DiagnosticCode::UnsupportedConstruct);
}
