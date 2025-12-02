# Migration Guide: Phase 2 Save System Updates

## Overview
This guide helps you update existing code to work with the new async SaveSystem and validation features.

## Breaking Changes

### 1. SaveSystem is Now Async

**Before (Phase 1)**:
```javascript
const saveSystem = new SaveSystem();
// Immediately ready to use
saveSystem.saveGame(1, gameData);
```

**After (Phase 2)**:
```javascript
const saveSystem = new SaveSystem();
await saveSystem.initialize(); // Must await initialization
// Now ready to use
await saveSystem.saveGame(1, gameData); // saveGame is now async
```

### 2. SaveSystem Constructor Pattern

**Before**:
```javascript
// Each component created its own instance
class Game {
  constructor() {
    this.saveSystem = new SaveSystem();
  }
}

class StartPage {
  constructor() {
    // Used window.saveSystem or created new instance
  }
}
```

**After**:
```javascript
// Single instance passed via dependency injection
class MineQuest {
  constructor() {
    this.saveSystem = new SaveSystem();
  }
  
  async init() {
    await this.saveSystem.initialize();
    this.startPage = new StartPage(this.saveSystem);
    this.game = new Game(this.saveSystem);
  }
}
```

### 3. Save Format Changed

**Old Format (v1)**:
```javascript
// Direct save data in localStorage
{
  "version": "1.0.0",
  "timestamp": 1234567890,
  "player": {...},
  "currentArea": {...}
}
```

**New Format (v2)**:
```javascript
// Wrapped with checksum
{
  "data": "compressed_and_serialized_save_data",
  "checksum": "sha256_hash_string",
  "format": "v2",
  "timestamp": 1234567890
}
```

**Note**: Old saves are automatically detected and loaded. They will be upgraded to v2 on next save.

## Code Migration Steps

### Step 1: Update SaveSystem Initialization

**Find all instances of**:
```javascript
new SaveSystem()
```

**Update to**:
```javascript
const saveSystem = new SaveSystem();
await saveSystem.initialize();
```

### Step 2: Update Component Constructors

**Before**:
```javascript
class StartPage {
  constructor() {
    this.container = document.getElementById('startPage');
  }
  
  getSaveSlots() {
    if (window.saveSystem) {
      return window.saveSystem.getSaveSlots();
    }
  }
}
```

**After**:
```javascript
class StartPage {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.container = document.getElementById('startPage');
  }
  
  getSaveSlots() {
    if (this.saveSystem) {
      return this.saveSystem.getSaveSlots();
    }
  }
}
```

### Step 3: Update Async Save/Load Calls

**Before**:
```javascript
function saveGame(slot, data) {
  const result = saveSystem.saveGame(slot, data);
  if (result.success) {
    console.log('Saved!');
  }
}
```

**After**:
```javascript
async function saveGame(slot, data) {
  const result = await saveSystem.saveGame(slot, data);
  if (result.success) {
    console.log('Saved!');
  }
}
```

### Step 4: Add Validation Error Handling

**New Code**:
```javascript
async function saveGame(slot, data) {
  try {
    const result = await saveSystem.saveGame(slot, data);
    if (result.success) {
      console.log('Saved!');
    } else {
      console.error('Save failed:', result.error);
      // Show user-friendly error message
      showError('Failed to save game: ' + result.error);
    }
  } catch (error) {
    console.error('Save error:', error);
    showError('An error occurred while saving');
  }
}
```

## Common Migration Issues

### Issue 1: "saveSystem.initialize is not a function"

**Cause**: Using old SaveSystem code

**Solution**: Update to latest SaveSystem.js from Phase 2

### Issue 2: "Cannot read property 'getSaveSlots' of undefined"

**Cause**: SaveSystem not passed to component

**Solution**: Update component constructor to accept saveSystem parameter

### Issue 3: Saves not loading after update

**Cause**: Old saves might be corrupted or invalid

**Solution**: 
1. Check console for validation errors
2. Use validation guide to fix save data
3. If necessary, clear old saves and start fresh

### Issue 4: Performance degradation

**Cause**: Not awaiting async operations

**Solution**: Ensure all saveSystem calls use `await`

## Testing Your Migration

### Quick Test Checklist

1. ✅ SaveSystem initializes without errors
2. ✅ Can save to all slots
3. ✅ Can load from all slots
4. ✅ Old saves still load (if you have any)
5. ✅ Checksums are computed (check console logs)
6. ✅ Validation catches invalid data
7. ✅ No performance issues

### Validation Test

```javascript
// Test that validation works
const invalidData = {
  // Missing required fields
  player: { x: 5, y: 5 }
};

const result = await saveSystem.saveGame(1, invalidData);
console.log('Should fail:', result.success === false);
console.log('Error:', result.error);
// Expected: "Invalid save data: Missing version, Missing timestamp, ..."
```

### Checksum Test

```javascript
// Save a game
await saveSystem.saveGame(1, validGameData);

// Check localStorage
const raw = localStorage.getItem('minequest_save_1');
const parsed = JSON.parse(raw);
console.log('Format:', parsed.format); // Should be 'v2'
console.log('Has checksum:', !!parsed.checksum); // Should be true
```

## Rollback Plan

If you need to rollback to Phase 1:

1. Restore old SaveSystem.js from git history:
   ```bash
   git checkout <commit-before-phase2> -- js/systems/SaveSystem.js
   ```

2. Restore old component constructors

3. Remove checksum utility:
   ```bash
   git rm js/utils/Checksum.js
   ```

4. Old saves will still work (they're in v1 format)

**Note**: New saves created in Phase 2 won't load in Phase 1 (they have checksum wrapper)

## Getting Help

If you encounter issues:

1. Check console for error messages
2. Review `SAVE_VALIDATION_GUIDE.md`
3. Run tests from `PHASE2_TESTING_GUIDE.md`
4. Check `PHASE2_IMPLEMENTATION.md` for details

## Example: Complete Migration

**Before (Phase 1)**:
```javascript
// main.js
class MineQuest {
  constructor() {
    this.startPage = new StartPage();
    this.game = null;
  }
  
  init() {
    this.startPage.init();
  }
}

// StartPage.js
class StartPage {
  constructor() {
    this.container = document.getElementById('startPage');
  }
  
  loadGame(slot) {
    const saveSystem = new SaveSystem();
    const result = saveSystem.loadGame(slot);
    if (result.success) {
      // Load game
    }
  }
}
```

**After (Phase 2)**:
```javascript
// main.js
class MineQuest {
  constructor() {
    this.saveSystem = new SaveSystem();
    this.startPage = null;
    this.game = null;
  }
  
  async init() {
    // Initialize save system first
    await this.saveSystem.initialize();
    
    // Pass to components
    this.startPage = new StartPage(this.saveSystem);
    this.startPage.init();
  }
}

// StartPage.js
class StartPage {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.container = document.getElementById('startPage');
  }
  
  async loadGame(slot) {
    const result = this.saveSystem.loadGame(slot);
    if (result.success) {
      // Load game
    }
  }
}
```

## Summary of Changes

| Component | Change Required | Difficulty |
|-----------|----------------|------------|
| SaveSystem initialization | Add `await initialize()` | Easy |
| Component constructors | Add `saveSystem` parameter | Easy |
| Save/load calls | Add `await` | Easy |
| Error handling | Add try/catch | Medium |
| Validation | Review save data structure | Medium |

## Timeline Recommendation

- **Small projects**: 30-60 minutes
- **Medium projects**: 1-2 hours
- **Large projects**: 2-4 hours

Most of the time will be spent testing, not coding changes.
