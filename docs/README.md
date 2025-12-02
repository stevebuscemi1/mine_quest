# Mine Quest Documentation

## Security Documentation

### Phase 2: Save System Validation (Current)

- **[SAVE_VALIDATION_GUIDE.md](./SAVE_VALIDATION_GUIDE.md)** - Developer reference for save data validation rules and debugging
- **[PHASE2_TESTING_GUIDE.md](./PHASE2_TESTING_GUIDE.md)** - Comprehensive testing guide for validation and checksum features
- **[MIGRATION_GUIDE_PHASE2.md](./MIGRATION_GUIDE_PHASE2.md)** - Guide for updating existing code to Phase 2

### Project-Level Documentation

- **[../PHASE2_IMPLEMENTATION.md](../PHASE2_IMPLEMENTATION.md)** - Complete implementation summary for Phase 2
- **[../SECURITY_STATUS.md](../SECURITY_STATUS.md)** - Overall security implementation status

## Quick Start

### For Developers

1. **Understanding Validation**: Start with [SAVE_VALIDATION_GUIDE.md](./SAVE_VALIDATION_GUIDE.md)
2. **Testing**: Follow [PHASE2_TESTING_GUIDE.md](./PHASE2_TESTING_GUIDE.md)
3. **Migrating Code**: See [MIGRATION_GUIDE_PHASE2.md](./MIGRATION_GUIDE_PHASE2.md)

### For Security Reviewers

1. **Implementation Details**: [../PHASE2_IMPLEMENTATION.md](../PHASE2_IMPLEMENTATION.md)
2. **Security Status**: [../SECURITY_STATUS.md](../SECURITY_STATUS.md)
3. **Testing Coverage**: [PHASE2_TESTING_GUIDE.md](./PHASE2_TESTING_GUIDE.md)

## Key Features Documented

### Input Validation
- Required field validation
- Type checking
- Range validation
- Structure validation
- Size limits

### Data Integrity
- SHA-256 checksums
- Corruption detection
- Version compatibility
- Migration support

### Architecture
- Async/await pattern
- Dependency injection
- Single SaveSystem instance
- Backward compatibility

## Documentation Standards

All documentation follows:
- Markdown format
- Clear section headers
- Code examples with syntax highlighting
- Step-by-step instructions
- Expected results for tests

## Contributing

When adding new documentation:
1. Use clear, concise language
2. Include code examples
3. Add to this README
4. Link related documents
5. Keep examples up-to-date

## Version History

- **v2.0** (2025-11-26) - Phase 2: Input validation and checksums
- **v1.0** (2025-11-26) - Phase 1: XSS prevention

## Related Files

### Source Code
- `js/systems/SaveSystem.js` - Main save system implementation
- `js/utils/Checksum.js` - SHA-256 checksum utility
- `js/utils/Sanitizer.js` - XSS prevention utility

### Configuration
- `index.html` - CSP meta tag
- `.gitignore` - Excludes sensitive files

## Support

For questions or issues:
1. Check relevant guide in this directory
2. Review console error messages
3. Run tests from testing guide
4. Check implementation documentation

## License

Documentation follows the same license as the Mine Quest project.
