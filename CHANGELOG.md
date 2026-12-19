# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.1.0] - 2026-12-18

### Added

- **web-client**:
    - **File browser:** Web client: drill in file browser for selecting a curated set of example files in multi-noun mode. (9404cf7, f8b1246, eb42aee). 
    - **Collapsible panel module:** a dedicated, shared collapsible panel DOM component (rather than inlining collapsible panel behaviour in multiplie views) (af03214, 25df16b). Multiple follow up commits to refine the collapsible panel (c2c8ccd, 891780c, 83aac7d, 2ba6864, c11cd54, e4666e8e, 9382c68, 955fce9, fec559e)         
    - **config.json:** A default config.json file now ships with the project, to allow for specifying custom host and port for FastAPI backend (previously, user had to create their own if they wished to deviate from http://127.0.0.1:8000) (c55f46d) 
    - **i18n:** i18n now supports attribute exclusions with regex (ce585ab).
- **docker**:
    - ruslovar-client docker images now have vim to assist in debugging in offline setups (2874e0a)
- **GitHub Actions:** Initial GitHub actions workflow for automating multi-arch Docker image builds for ruslovar-api and ruslovar-client (1c3daa8)
- **database setup**: added custom entry col to database setup script (480064b)

### Changed

- root match containers switched from stack to tab view in batch noun view (1acbc2d)
- Documentation: README updated with instructions for custom networking setups when using Docker deployment (9bd8969)
- Various styling changes (default padding for collapsible panel, fixing padding on match containers in batch view, etc.) (0aa39c9, 4bd0276,   

### Fixed

- Numerous web client fixes. Notably, the file browser (for selecting pre-made example files in multi-noun noun mode) has fixes it string displays (previously, no localized strings of any kind were displaying) (07b65de)

## [3.0.0] - 2026-09-03

### Added

- Batch noun lookup endpoint: POST /api/v1/nouns/batch for processing multiple words in one request (0fe9dbd)
- Web client: full replacement for the demo page, with view registry architecture, state management, i18n support, and responsive UI (a0fb58d)
- Web client: Curated batch example files (585d2c2)
- Web client testing infrastructure: dependency-free test harness (376fd45), run-all.js aggregator (1f33d7b), npm test script (dfee82f)
- CLI client: new built-in themes (277aac7) and random theme option (d0f5a74).
- Documentation: User-facing README for CLI client README (c7dde20) and Web client (38fbd43)
- Documentation: New grammar-translations.md with Russian and English translations for grammar terms used in the app and documentation (281e1b4)
- Documentation: developer docs for web client architecture (1d50c58), state management (8247b64), and word list parser (f25bff8)
- Documentation: API contract updated for batch endpoint and restructured response model (c1edf22, 32db557, 4217401), and dedicated grammar translation section with grammar terms used in API (eec0f28)

### Changed

- Web client features: view state management (3ad1a44), i18n system with attribute handlers and placeholder substitution (c5b4947, 3126412, f6a4837), automatic localization of dynamically added elements (1fbd14c)
- CLI client: moved from client/declensions.py to dedicated client/cli/declensions.py (8f38fb1)
- Docker: web client container replaces demo container (bc8dc54), with multi-arch support for arm64 and amd64 (376b628, 71fd413)
- Documentation: restructured docs/ directory by topic (750de06)
- Documentation: README updated to replace demo page with web client and add new doc links (fb35d59, 35a3fb2, db048f7)

### Removed

- Demo container: replaced by web client container (bc8dc54)
- client/demo/ directory: replaced by web-client/ (ec8eb07)

### Fixed

- Numerous web client fixes: i18n error displays, state management error handling, view error fallbacks, and test harness improvements

## [2.0.0] - 2026-26-8

### Added

- Multiple root matches support: the API now returns all possible dictionary roots for a word, wrapped in a `matches` list (`e6fd30e`)
- Multiple plural paradigm support: `plural` is now a list to handle nouns with more than one plural form (`2d5d1fe`)
- Invariant noun handling: invariant nouns return the same word for all cases with `invariant: true` (`22778af`, `62c9176`)
- Strict mode restored for multi-root lookups (`8ae241e`)
- Docker support with compose file, pre-built images on Docker Hub, and multi-arch support (`ba74dfa`, `71fd413`)
- Database verification script for confirming setup (`ce93a47`)
- Database setup script with data fix for `дети` → `ребенок` (`9106fd7`)
- CLI client table output mode with colors and language support (`017c130`, `9552c2d`, and related refinements)
- CLI client gender value localization (`201b96d`)
- CLI client color theme support (`c41cb6a`)
- Demo page multi-root rendering with tabs and metadata (`36ea6a7`)
- Demo page URL parameter support (`748b091`)
- Demo page metadata label language switching (`cc1c63d`)
- Docker developer guide for building and testing images (`036f54c`)
- Multi-arch building documentation for arm64 support (`69f940b`)

### Changed

- API response schema: top-level `word` and `matches` list replaces single-root response (`e6fd30e`)
- API response schema: `plural` changed from object to list (`2d5d1fe`)
- Demo page UI updated for new schema with tabs, metadata, and plural lists (`36ea6a7`)
- CLI client refactored with consolidated table output, language strings, and color handling (`9552c2d`)
- README rewritten with Docker and manual quickstart paths (`9623f15`)
- Database setup docs updated for new scripts and data fixes (`0b442be`, `b046fca`, `bf44e4f`, `7646b97`, `1c9223c`)

### Fixed

- Invariant noun misclassification for plural-only forms like `люди` (`cc982b5`)
- Correct nominative forms in declension assembly (`21dbb3a`)
- Irregular plural resolution for words like `люди` (`7a2fcb1`)
- Standardized `get_children` return type to list (`8d0585a`)
- Verification script misleading summary message (`5c4cf6b`)
- Expected row count updated after `дети` data fix (`c3157fa`)

### Security

- None

## [1.0.0] - 2026-22-8

### Added

- Repository scaffolding, license, and initial README stub (`dff1e5f`)
- Project dependencies and environment configuration template (`03e406d`, `07c155f`)
- Noun declension API with FastAPI (`6511ac1`)
  - `GET /api/v1/nouns/{word}/declensions`
  - Strict mode via query parameter
  - Automatic resolution of declined forms to dictionary root
  - Invariant noun handling
  - Read-only database access
- CLI client for noun declension lookup (`32b5239`)
- Database schema analysis documentation (`7697885`)
- API contract documentation (`98c5f24`)
- Database setup guide and helper SQL file (`82414fd`)
- Quickstart guide (`5377093`)
- Developer guide with request lifecycle and extension documentation (`c8c2a2c`)
- Offline Swagger UI support with local assets (`0c58f96`)
- Swagger UI appendix in developer guide (`477bca6`)
- Browser demo page with Russian/English language toggle (`5cc4daa`)
- Demo page README (`d7eb11d`)
- Full README with project overview and links (`b7cd75a`)

### Changed

- None

### Deprecated

- None

### Removed

- None

### Fixed

- None

### Security

- None
