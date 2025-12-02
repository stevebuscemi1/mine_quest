# Phase 2 Testing Guide

## Overview
This guide provides step-by-step instructions for testing the save system validation and checksum implementation.

## Prerequisites

1. Start a local development server:
   ```bash
   npx http-server -p 8080
   ```

2. Open browser to `http://localhost:8080`

3. Open browser DevTools (F12) and go to Console tab

## Test Suite

### Test 1: Basic Save/Load Cycle

**Objective**: Verify new save format with checksums works correctly

**Steps**:
1. Start a new game (any mode)
2. Play for a few minutes to generate game state
3. Open the in-game menu (ESC or P)
4. Click "Save Game"
5. Select a save slot (e.g., Slot 1)
6. Confirm save
7. Note the success message
8. Exit to main menu
9. Click "Load Quest"
10. Select the save slot you just saved to
11. Verify game loads correctly with all state preserved

**Expected Results**:
- ✅ Save completes without errors
- ✅ Console shows: `SaveSystem: Save slot X loaded successfully`
- ✅ Console shows: `SaveSystem: Checksum verified for slot X`
- ✅ Game state is identical after load

**Check localStorage**:
```javascript
// In browser console
const save = localStorage.getItem('minequest_save_1');
const parsed = JSON.parse(save);
console.log('Format:', parsed.format); // Should be 'v2'
console.log('Has checksum:', !!parsed.checksum); // Should be true
console.log('Checksum length:', parsed.checksum?.length); // Should be 64 (SHA-256)
```

---

### Test 2: Checksum Verification

**Objective**: Verify checksums detect corruption

**Steps**:
1. Save a game to Slot 1
2. Open DevTools Console
3. Manually corrupt the save:
   ```javascript
   const save = localStorage.getItem('minequest_save_1');
   const parsed = JSON.parse(save);
   // Corrupt the data
   parsed.data = parsed.data.substring(0, parsed.data.length - 10) + 'CORRUPTED';
   localStorage.setItem('minequest_save_1', JSON.stringify(parsed));
   ```
4. Try to load the corrupted save
5. Check console for error

**Expected Results**:
- ✅ Console shows: `SaveSystem: Checksum mismatch for slot 1! Data integrity compromised.`
- ✅ Save fails to load
- ✅ Error message displayed to user
- ✅ No crash or undefined behavior

---

### Test 3: Backward Compatibility (v1 to v2)

**Objective**: Verify old saves still load

**Steps**:
1. Create a v1 format save manually:
   ```javascript
   const oldSave = {
     version: '1.0.0',
     timestamp: Date.now(),
     mode: 'standard',
     player: { x: 5, y: 5, health: 100, level: 1, inventory: [], equipment: {} },
     currentArea: { width: 13, height: 13, grid: [], name: 'Test Area' },
     stats: {}
   };
   
   // Save as v1 format (no checksum wrapper)
   localStorage.setItem('minequest_save_2', JSON.stringify(oldSave));
   ```
2. Refresh the page
3. Try to load from Slot 2
4. Check console logs

**Expected Results**:
- ✅ Console shows: `SaveSystem: Save slot 2 loaded successfully`
- ✅ No checksum verification message (v1 doesn't have checksums)
- ✅ Game loads correctly
- ✅ Next save to Slot 2 will upgrade to v2

---

### Test 4: Validation - Missing Required Fields

**Objective**: Verify validation catches missing fields

**Steps**:
1. Create invalid save data:
   ```javascript
   const invalidSave = {
     // Missing version, timestamp, mode
     player: { x: 5, y: 5, health: 100, level: 1 },
     currentArea: { width: 13, height: 13, grid: [] }
   };
   
   localStorage.setItem('minequest_save_3', JSON.stringify(invalidSave));
   ```
2. Try to load from Slot 3
3. Check console for validation errors

**Expected Results**:
- ✅ Console shows: `Invalid save data in slot 3: ["Missing version", "Missing timestamp", "Missing game mode"]`
- ✅ Save fails to load
- ✅ Slot shows as empty

---

### Test 5: Validation - Invalid Data Types

**Objective**: Verify type validation works

**Steps**:
1. Create save with invalid types:
   ```javascript
   const invalidTypes = {
     version: '1.0.0',
     timestamp: Date.now(),
     mode: 'standard',
     player: {
       x: 'not a number', // Invalid
       y: 5,
       health: -50, // Invalid (negative)
       level: 0, // Invalid (< 1)
       inventory: 'not an array', // Invalid
       equipment: 'not an object' // Invalid
     },
     currentArea: {
       width: 0, // Invalid (<= 0)
       height: -5, // Invalid (<= 0)
       grid: 'not an array' // Invalid
     }
   };
   
   localStorage.setItem('minequest_save_3', JSON.stringify(invalidTypes));
   ```
2. Try to load from Slot 3
3. Check console for all validation errors

**Expected Results**:
- ✅ Multiple validation errors logged
- ✅ Errors include: "Invalid player position", "Invalid player health", "Invalid player level", etc.
- ✅ Save fails to load

---

### Test 6: Validation - Size Limit

**Objective**: Verify 5MB size limit is enforced

**Steps**:
1. Create a very large save:
   ```javascript
   const hugeSave = {
     version: '1.0.0',
     timestamp: Date.now(),
     mode: 'standard',
     player: { 
       x: 5, y: 5, health: 100, level: 1,
       inventory: new Array(1000000).fill({ id: 'item', count: 1 }), // Huge array
       equipment: {}
     },
     currentArea: { width: 13, height: 13, grid: [], name: 'Test' },
     stats: {}
   };
   
   // Try to save via SaveSystem
   const saveSystem = window.MineQuest?.saveSystem;
   if (saveSystem) {
     const result = await saveSystem.saveGame(3, hugeSave);
     console.log('Save result:', result);
   }
   ```
2. Check the result

**Expected Results**:
- ✅ Validation error: "Save data too large"
- ✅ Save fails
- ✅ Error message shown to user

---

### Test 7: Migration from v1 to v2

**Objective**: Verify automatic upgrade on save

**Steps**:
1. Load a v1 save (from Test 3)
2. Make a small change in game
3. Save to the same slot
4. Check localStorage:
   ```javascript
   const save = localStorage.getItem('minequest_save_2');
   const parsed = JSON.parse(save);
   console.log('Format after save:', parsed.format); // Should be 'v2'
   console.log('Has checksum:', !!parsed.checksum); // Should be true
   ```

**Expected Results**:
- ✅ Save format upgraded to v2
- ✅ Checksum added
- ✅ All data preserved
- ✅ Future loads verify checksum

---

### Test 8: Multiple Save Slots

**Objective**: Verify independent slot management

**Steps**:
1. Save different games to Slots 1, 2, and 3
2. Verify each has unique data
3. Load each slot and verify correct game loads
4. Delete Slot 2
5. Verify Slots 1 and 3 unaffected

**Expected Results**:
- ✅ Each slot stores independent data
- ✅ Correct game loads from each slot
- ✅ Deleting one slot doesn't affect others
- ✅ All slots have v2 format with checksums

---

### Test 9: Performance Testing

**Objective**: Measure checksum computation time

**Steps**:
1. Open DevTools Console
2. Run performance test:
   ```javascript
   const saveSystem = window.MineQuest?.saveSystem;
   if (saveSystem) {
     // Create test data
     const testData = {
       version: '1.0.0',
       timestamp: Date.now(),
       mode: 'standard',
       player: { x: 5, y: 5, health: 100, level: 1, inventory: [], equipment: {} },
       currentArea: { width: 13, height: 13, grid: new Array(169).fill(0), name: 'Test' },
       stats: {}
     };
     
     // Measure save time
     console.time('Save with checksum');
     await saveSystem.saveGame(3, testData);
     console.timeEnd('Save with checksum');
     
     // Measure load time
     console.time('Load with checksum verification');
     await saveSystem.loadGame(3);
     console.timeEnd('Load with checksum verification');
   }
   ```

**Expected Results**:
- ✅ Save time: < 50ms
- ✅ Load time: < 50ms
- ✅ No noticeable lag in UI
- ✅ Checksum computation is negligible

---

### Test 10: Error Recovery

**Objective**: Verify graceful error handling

**Steps**:
1. Fill localStorage to capacity
2. Try to save
3. Verify error handling
4. Clear some space
5. Retry save

**Expected Results**:
- ✅ Error caught and logged
- ✅ User-friendly error message
- ✅ No crash
- ✅ Retry succeeds after clearing space

---

## Automated Test Script

Run all tests automatically:

```javascript
// Copy this to browser console
async function runAllTests() {
  console.log('🧪 Starting Phase 2 Test Suite...\n');
  
  const tests = [
    { name: 'Basic Save/Load', fn: testBasicSaveLoad },
    { name: 'Checksum Verification', fn: testChecksumVerification },
    { name: 'Backward Compatibility', fn: testBackwardCompatibility },
    { name: 'Validation - Missing Fields', fn: testMissingFields },
    { name: 'Validation - Invalid Types', fn: testInvalidTypes }
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const test of tests) {
    try {
      console.log(`\n▶️  Running: ${test.name}`);
      await test.fn();
      console.log(`✅ PASSED: ${test.name}`);
      passed++;
    } catch (error) {
      console.error(`❌ FAILED: ${test.name}`, error);
      failed++;
    }
  }
  
  console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed`);
}

// Run tests
runAllTests();
```

## Reporting Issues

If any test fails, please report with:
1. Test number and name
2. Browser and version
3. Console error messages
4. Steps to reproduce
5. Expected vs actual behavior

## Success Criteria

All tests should pass with:
- ✅ No console errors
- ✅ No crashes or freezes
- ✅ Correct validation messages
- ✅ Data integrity maintained
- ✅ Performance within acceptable limits
