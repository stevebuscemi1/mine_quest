# Phase 2 Testing Checklist

Use this checklist to verify the Phase 2 implementation is working correctly.

## Pre-Testing Setup

- [ ] Local development server running (`npx http-server -p 8080`)
- [ ] Browser DevTools open (F12)
- [ ] Console tab visible
- [ ] No existing errors in console

## Basic Functionality Tests

### Test 1: Game Loads
- [ ] Navigate to `http://localhost:8080`
- [ ] Start page displays without errors
- [ ] No console errors on page load
- [ ] SaveSystem initialization message appears in console

### Test 2: New Game Save
- [ ] Start a new game (any mode)
- [ ] Play for 2-3 minutes
- [ ] Open in-game menu (ESC or P)
- [ ] Click "Save Game"
- [ ] Select Slot 1
- [ ] Confirm save
- [ ] Success message appears
- [ ] Console shows: "SaveSystem: Save slot 1 loaded successfully"

### Test 3: Save Format Verification
Open browser console and run:
```javascript
const save = localStorage.getItem('minequest_save_1');
const parsed = JSON.parse(save);
console.log('✓ Format:', parsed.format); // Should be 'v2'
console.log('✓ Has checksum:', !!parsed.checksum); // Should be true
console.log('✓ Checksum length:', parsed.checksum?.length); // Should be 64
```
- [ ] Format is 'v2'
- [ ] Checksum exists
- [ ] Checksum is 64 characters (SHA-256)

### Test 4: Load Game
- [ ] Exit to main menu
- [ ] Click "Load Quest"
- [ ] Select Slot 1
- [ ] Game loads successfully
- [ ] Console shows: "SaveSystem: Checksum verified for slot 1"
- [ ] All game state preserved (player position, inventory, etc.)

## Validation Tests

### Test 5: Checksum Verification
Open console and run:
```javascript
// Corrupt a save
const save = localStorage.getItem('minequest_save_1');
const parsed = JSON.parse(save);
parsed.data = parsed.data.substring(0, parsed.data.length - 10) + 'CORRUPTED';
localStorage.setItem('minequest_save_1', JSON.stringify(parsed));
```
Then try to load Slot 1:
- [ ] Load fails
- [ ] Console shows: "Checksum mismatch for slot 1!"
- [ ] Error message displayed to user
- [ ] No crash

### Test 6: Missing Field Validation
Open console and run:
```javascript
const invalidSave = {
  player: { x: 5, y: 5, health: 100, level: 1 },
  currentArea: { width: 13, height: 13, grid: [] }
};
localStorage.setItem('minequest_save_2', JSON.stringify(invalidSave));
```
Then try to load Slot 2:
- [ ] Load fails
- [ ] Console shows validation errors
- [ ] Errors include: "Missing version", "Missing timestamp", "Missing game mode"

### Test 7: Invalid Type Validation
Open console and run:
```javascript
const invalidTypes = {
  version: '1.0.0',
  timestamp: Date.now(),
  mode: 'standard',
  player: {
    x: 'not a number',
    y: 5,
    health: -50,
    level: 0,
    inventory: 'not an array',
    equipment: 'not an object'
  },
  currentArea: {
    width: 0,
    height: -5,
    grid: 'not an array'
  }
};
localStorage.setItem('minequest_save_3', JSON.stringify(invalidTypes));
```
Then try to load Slot 3:
- [ ] Load fails
- [ ] Console shows multiple validation errors
- [ ] Errors include position, health, level, inventory, equipment, width, height, grid

## Backward Compatibility Tests

### Test 8: Load Old Save (v1)
Open console and run:
```javascript
const oldSave = {
  version: '1.0.0',
  timestamp: Date.now(),
  mode: 'standard',
  player: { x: 5, y: 5, health: 100, level: 1, inventory: [], equipment: {} },
  currentArea: { width: 13, height: 13, grid: new Array(169).fill(0), name: 'Test Area' },
  stats: {}
};
localStorage.setItem('minequest_save_2', JSON.stringify(oldSave));
```
Then try to load Slot 2:
- [ ] Load succeeds
- [ ] Console shows: "Save slot 2 loaded successfully"
- [ ] No checksum verification message (v1 doesn't have checksums)
- [ ] Game loads correctly

### Test 9: Upgrade v1 to v2
After loading the v1 save from Test 8:
- [ ] Make a small change in game
- [ ] Save to Slot 2 again
- [ ] Check format in console:
```javascript
const save = localStorage.getItem('minequest_save_2');
const parsed = JSON.parse(save);
console.log('✓ Format upgraded:', parsed.format); // Should be 'v2'
console.log('✓ Checksum added:', !!parsed.checksum); // Should be true
```
- [ ] Format is now 'v2'
- [ ] Checksum is present

## Performance Tests

### Test 10: Save Performance
Open console and run:
```javascript
console.time('Save operation');
// Save a game through UI
console.timeEnd('Save operation');
```
- [ ] Save completes in < 100ms
- [ ] No noticeable UI lag

### Test 11: Load Performance
Open console and run:
```javascript
console.time('Load operation');
// Load a game through UI
console.timeEnd('Load operation');
```
- [ ] Load completes in < 100ms
- [ ] No noticeable UI lag

## Edge Cases

### Test 12: Multiple Slots
- [ ] Save different games to Slots 1, 2, and 3
- [ ] Each slot has unique data
- [ ] Load each slot - correct game loads
- [ ] Delete Slot 2
- [ ] Slots 1 and 3 unaffected
- [ ] All slots use v2 format

### Test 13: Overwrite Save
- [ ] Save to Slot 1
- [ ] Make changes in game
- [ ] Save to Slot 1 again (overwrite)
- [ ] Confirm overwrite
- [ ] New save replaces old save
- [ ] Load works correctly

### Test 14: Cancel Save
- [ ] Open save dialog
- [ ] Select a slot
- [ ] Cancel the save
- [ ] Slot remains unchanged
- [ ] No errors in console

## Error Handling

### Test 15: Full localStorage
This test is optional and may affect other sites:
```javascript
// Fill localStorage (be careful!)
try {
  for (let i = 0; i < 1000; i++) {
    localStorage.setItem('test_' + i, 'x'.repeat(100000));
  }
} catch (e) {
  console.log('localStorage full');
}
```
Then try to save:
- [ ] Error caught gracefully
- [ ] User-friendly error message
- [ ] No crash
- [ ] Can retry after clearing space

Clean up:
```javascript
// Remove test data
for (let i = 0; i < 1000; i++) {
  localStorage.removeItem('test_' + i);
}
```

## Console Checks

Throughout all tests, verify:
- [ ] No uncaught errors
- [ ] No warnings (except expected validation warnings)
- [ ] SaveSystem logs are clear and informative
- [ ] Checksum verification messages appear when expected

## Final Verification

- [ ] All basic functionality tests pass
- [ ] All validation tests pass
- [ ] All backward compatibility tests pass
- [ ] All performance tests pass
- [ ] All edge case tests pass
- [ ] All error handling tests pass
- [ ] No console errors during any test
- [ ] Game is playable and stable

## Test Results

**Date**: _______________

**Browser**: _______________

**Version**: _______________

**Tests Passed**: _____ / 15

**Tests Failed**: _____

**Notes**:
_______________________________________
_______________________________________
_______________________________________

## Issues Found

If any tests fail, document:

1. **Test Number**: _____
2. **Test Name**: _____________________
3. **Expected Result**: _____________________
4. **Actual Result**: _____________________
5. **Console Errors**: _____________________
6. **Steps to Reproduce**: _____________________

## Sign-off

- [ ] All critical tests pass
- [ ] No blocking issues found
- [ ] Performance is acceptable
- [ ] Ready for production testing

**Tester**: _______________

**Date**: _______________

**Status**: ⬜ Pass / ⬜ Fail / ⬜ Needs Review
