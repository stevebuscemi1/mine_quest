# Changelog

All notable changes to Mine Quest will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.7] - 2025-12-02

### Added
- **Desktop Application**: First Electron-based Windows release
  - Built with Electron 39.2.4 and electron-builder 26.0.12
  - NSIS installer with one-click installation
  - Code signing for Windows security
  - Automatic update support via block maps
  - Native dependency compilation with @electron/rebuild

### Fixed
- **Save System**: Save slots now immediately display updated information after saving
  - Fixed async handling in `SaveLoadUI.handleSave()` to properly await save operations
  - Resolved "failed to save: undefined" error
  - Save dialog now refreshes automatically to show current slot metadata
  - Slots display area name, player level, screenshot, save date, and play time
- **Inventory System**: Fixed validation to support both `items` and `slots` array formats
- **Content Security Policy**: Resolved CSP violations for Google Fonts
  - Added `https://fonts.googleapis.com` to `style-src`
  - Added `https://fonts.gstatic.com` to `font-src`
- **File References**: Fixed case-sensitive import for `ResponsiveDesign.js`
- **Font Loading**: Corrected font file reference from `OldeTome.ttf` to `AncientModernTales-a7Po.ttf`
- **UI Sanitization**: Enhanced HTML sanitizer to preserve `<button>` and `<img>` tags in dialogs

### Changed
- Save dialog behavior: Now refreshes instead of closing after successful save
- Event listeners for save buttons now properly handle async operations

### Technical
- Target Platform: Windows x64
- Installer Type: NSIS (per-user installation)
- ASAR integrity protection enabled
- Delta update support via blockmap generation

## [0.4.6] - Previous Release

### Security
- Implemented XSS prevention in UI system
- Added input validation for save system
- Enhanced data integrity checks with checksums

---

## Release Notes

For detailed release information, see individual release notes in the releases section.

**Download**: Get the latest version from the [Releases](https://github.com/yourusername/mine-quest/releases) page.
