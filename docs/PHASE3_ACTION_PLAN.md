# Phase 3: Testing & Final Hardening - Action Plan

## Overview
Phase 3 focuses on comprehensive testing, final security hardening, and preparing for production deployment.

## Current Status
- **Phase 1 (XSS Prevention)**: ✅ 100% Complete (no innerHTML in StandardMode.js or main.js)
- **Phase 2 (Data Validation)**: ✅ 100% Complete
- **Phase 3 (Testing & Hardening)**: ⏳ 30% Complete

## High Priority Tasks

### 1. Browser Testing 🔴 CRITICAL
**Estimated Time**: 2-3 hours

**Objective**: Verify all Phase 1 & 2 features work correctly in browser

**Steps**:
1. Start local server: `npx http-server -p 8080`
2. Follow `docs/TESTING_CHECKLIST.md`
3. Complete all 15 tests
4. Document any issues found

**Deliverables**:
- Completed testing checklist
- Bug report (if issues found)
- Performance metrics

---

### 2. XSS Penetration Testing 🔴 CRITICAL
**Estimated Time**: 1-2 hours

**Objective**: Verify XSS prevention is effective

**Test Payloads**:
```javascript
// Test in save slot names, area names, etc.
const xssPayloads = [
  '<script>alert("XSS")</script>',
  '<img src=x onerror=alert("XSS")>',
  '"><script>alert(String.fromCharCode(88,83,83))</script>',
  '<svg/onload=alert("XSS")>',
  'javascript:alert("XSS")',
  '<iframe src="javascript:alert(\'XSS\')">',
  '<body onload=alert("XSS")>',
  '{{7*7}}', // Template injection
  '${7*7}', // Template literal injection
];
```

**Test Locations**:
- Save slot metadata
- Custom area names
- Player names (if applicable)
- Dialog content
- Tooltip content

**Expected Result**: All payloads should be sanitized/escaped

---

### 3. CSP Refinement 🟡 HIGH
**Estimated Time**: 1 hour

**Current CSP**:
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';">
```

**Goal**: Remove `'unsafe-inline'` from `style-src`

**Steps**:
1. Audit all inline styles in HTML
2. Move inline styles to CSS files
3. Test with stricter CSP:
   ```html
   <meta http-equiv="Content-Security-Policy" 
         content="default-src 'self'; script-src 'self'; style-src 'self';">
   ```
4. Fix any broken functionality
5. Update CSP in index.html

**Alternative**: Use nonce-based CSP if inline styles are necessary

---

### 4. Remaining innerHTML Audit ✅ COMPLETE
**Status**: No innerHTML found in StandardMode.js or main.js

---

## Medium Priority Tasks

### 5. Privacy Policy 🟡 MEDIUM
**Estimated Time**: 30 minutes

**Objective**: Document data handling practices

**Create**: `PRIVACY.md`

**Content**:
- What data is collected (save files, settings)
- Where data is stored (localStorage only)
- No third-party data sharing
- No analytics/tracking
- User's right to delete data
- Contact information

---

### 6. Clear Data Feature 🟡 MEDIUM
**Estimated Time**: 1 hour

**Objective**: Allow users to delete all saved data

**Implementation**:
1. Add "Clear All Data" button to Options menu
2. Show confirmation dialog
3. Delete all localStorage items with `minequest_` prefix
4. Show success message
5. Reload page

**Code**:
```javascript
function clearAllData() {
  if (confirm('Delete all save data? This cannot be undone!')) {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('minequest_')) {
        localStorage.removeItem(key);
      }
    }
    alert('All data cleared successfully');
    location.reload();
  }
}
```

---

### 7. Strict Mode Audit 🟡 MEDIUM
**Estimated Time**: 30 minutes

**Objective**: Add `'use strict';` to all JavaScript files

**Steps**:
1. Search for files without strict mode
2. Add `'use strict';` at top of each file (after imports)
3. Test for any strict mode violations
4. Fix violations

**Benefits**:
- Catches common coding errors
- Prevents accidental globals
- Disallows unsafe actions

---

### 8. const/let Audit 🟡 MEDIUM
**Estimated Time**: 1 hour

**Objective**: Replace any remaining `var` declarations

**Steps**:
1. Search codebase for `var ` declarations
2. Replace with `const` (if never reassigned) or `let`
3. Test thoroughly
4. Commit changes

**Command**:
```bash
grep -r "var " js/ --include="*.js"
```

---

## Low Priority Tasks

### 9. Rate Limiting 🟢 LOW
**Estimated Time**: 1-2 hours

**Objective**: Prevent save operation spam

**Implementation**:
```javascript
class RateLimiter {
  constructor(maxOps, windowMs) {
    this.maxOps = maxOps;
    this.windowMs = windowMs;
    this.operations = [];
  }
  
  canPerform() {
    const now = Date.now();
    this.operations = this.operations.filter(t => now - t < this.windowMs);
    
    if (this.operations.length >= this.maxOps) {
      return false;
    }
    
    this.operations.push(now);
    return true;
  }
}

// Usage: max 10 saves per minute
const saveRateLimiter = new RateLimiter(10, 60000);
```

---

### 10. Path Traversal Prevention 🟢 LOW
**Estimated Time**: 30 minutes

**Objective**: Ensure file names can't escape intended directory

**Implementation**:
```javascript
function sanitizeFileName(fileName) {
  // Remove path separators and special characters
  return fileName
    .replace(/[\/\\]/g, '') // Remove slashes
    .replace(/\.\./g, '') // Remove parent directory references
    .replace(/[^a-zA-Z0-9_\-\.]/g, '_') // Replace special chars
    .substring(0, 255); // Limit length
}
```

**Apply to**:
- Export save file names
- Custom area file names
- Any user-provided file names

---

### 11. Incident Response Plan 🟢 LOW
**Estimated Time**: 1 hour

**Objective**: Define procedures for security incidents

**Create**: `SECURITY_INCIDENT_RESPONSE.md`

**Content**:
1. **Detection**: How to identify security issues
2. **Assessment**: Severity classification
3. **Containment**: Immediate actions
4. **Remediation**: Fix procedures
5. **Communication**: User notification
6. **Post-Incident**: Review and improvements

---

### 12. Server Headers 🟢 LOW
**Estimated Time**: 30 minutes (if deploying to server)

**Objective**: Add security headers via server configuration

**For Apache** (`.htaccess`):
```apache
Header set X-Content-Type-Options "nosniff"
Header set X-Frame-Options "DENY"
Header set X-XSS-Protection "1; mode=block"
Header set Referrer-Policy "strict-origin-when-cross-origin"
```

**For Nginx**:
```nginx
add_header X-Content-Type-Options "nosniff";
add_header X-Frame-Options "DENY";
add_header X-XSS-Protection "1; mode=block";
add_header Referrer-Policy "strict-origin-when-cross-origin";
```

**Note**: Only applicable if deploying to a web server

---

## Testing Strategy

### Automated Testing
Create `tests/security.test.js`:
```javascript
// Example test structure
describe('Security Tests', () => {
  describe('XSS Prevention', () => {
    it('should sanitize HTML in save slot names', () => {
      const malicious = '<script>alert("XSS")</script>';
      const sanitized = Sanitizer.sanitizeHTML(malicious);
      expect(sanitized).not.toContain('<script>');
    });
  });
  
  describe('Save Validation', () => {
    it('should reject saves without version', () => {
      const invalid = { player: {}, currentArea: {} };
      const result = saveSystem.validateSaveData(invalid);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Missing version');
    });
  });
});
```

### Manual Testing
Use `docs/TESTING_CHECKLIST.md` for systematic manual testing

---

## Success Criteria

Phase 3 is complete when:
- ✅ All browser tests pass
- ✅ XSS penetration tests pass
- ✅ CSP is as strict as possible
- ✅ Privacy policy documented
- ✅ Clear data feature implemented
- ✅ Strict mode enabled everywhere
- ✅ No `var` declarations remain
- ✅ No console errors in production
- ✅ All documentation complete

---

## Timeline

| Task | Priority | Time | Status |
|------|----------|------|--------|
| Browser Testing | 🔴 Critical | 2-3h | ⏳ Pending |
| XSS Penetration Testing | 🔴 Critical | 1-2h | ⏳ Pending |
| CSP Refinement | 🟡 High | 1h | ⏳ Pending |
| innerHTML Audit | 🟡 High | - | ✅ Complete |
| Privacy Policy | 🟡 Medium | 30m | ⏳ Pending |
| Clear Data Feature | 🟡 Medium | 1h | ⏳ Pending |
| Strict Mode | 🟡 Medium | 30m | ⏳ Pending |
| const/let Audit | 🟡 Medium | 1h | ⏳ Pending |
| Rate Limiting | 🟢 Low | 1-2h | ⏳ Optional |
| Path Traversal | 🟢 Low | 30m | ⏳ Optional |
| Incident Response | 🟢 Low | 1h | ⏳ Optional |
| Server Headers | 🟢 Low | 30m | ⏳ Optional |

**Total Estimated Time**: 8-12 hours (critical + high + medium tasks)

---

## Next Steps

1. **Start with browser testing** - This will reveal any immediate issues
2. **Run XSS penetration tests** - Verify sanitization works
3. **Refine CSP** - Tighten security policy
4. **Complete medium priority tasks** - Privacy policy, clear data, etc.
5. **Consider low priority tasks** - Based on deployment needs

---

## Resources

- **Testing Guide**: `docs/PHASE2_TESTING_GUIDE.md`
- **Testing Checklist**: `docs/TESTING_CHECKLIST.md`
- **Security Status**: `SECURITY_STATUS.md`
- **Security Checklist**: `SECURITY_CHECKLIST.md`

---

**Created**: 2025-11-26  
**Phase 3 Start**: 2025-11-26  
**Target Completion**: TBD (based on testing results)
