# Save Data Validation Rules

## Quick Reference for Developers

### Required Fields
All save data must include:
- `version` (string) - Save format version
- `timestamp` (number) - Save creation time
- `mode` (string) - Must be valid GAME_MODE
- `player` (object) - Player state
- `currentArea` (object) - Current area state

### Player Object Validation
```javascript
player: {
  x: number,              // Any number
  y: number,              // Any number
  health: number,         // >= 0
  level: number,          // >= 1
  inventory: array | {    // Array OR object with items array
    items: array
  },
  equipment: object       // Any object structure
}
```

### Area Object Validation
```javascript
currentArea: {
  width: number,          // > 0
  height: number,         // > 0
  grid: array,            // Any array
  name: string            // Optional, for metadata
}
```

### Stats Object (Optional)
```javascript
stats: object             // Any object structure if present
```

### Size Limits
- Maximum save file size: **5MB**
- Compressed data is measured before decompression

### Game Mode Validation
Must be one of:
- `GAME_MODES.STANDARD`
- `GAME_MODES.CUSTOM`
- `GAME_MODES.GAUNTLET`
- `GAME_MODES.DEBUG`

## Common Validation Errors

### "Missing version"
Save data doesn't include version field. Add:
```javascript
saveData.version = SAVE_CONSTANTS.VERSION;
```

### "Invalid player position"
Player x or y is not a number. Ensure:
```javascript
player.x = Number(player.x);
player.y = Number(player.y);
```

### "Invalid player health"
Health is negative or not a number. Fix:
```javascript
player.health = Math.max(0, Number(player.health));
```

### "Invalid inventory structure"
Inventory is neither an array nor an object with items array. Use:
```javascript
// Option 1: Direct array
player.inventory = [];

// Option 2: Object with items
player.inventory = { items: [] };
```

### "Save data too large"
Save exceeds 5MB limit. Solutions:
1. Remove unnecessary data
2. Compress more aggressively
3. Split into multiple saves

## Checksum Verification

### How It Works
1. Save data is serialized and compressed
2. SHA-256 hash is computed
3. Hash is stored alongside data
4. On load, hash is recomputed and compared

### Format
```javascript
{
  data: "compressed_save_data",
  checksum: "sha256_hex_string",
  format: "v2",
  timestamp: 1234567890
}
```

### Backward Compatibility
- Old saves (without checksum wrapper) are detected automatically
- They load normally but won't have integrity verification
- Next save will upgrade to v2 format

## Testing Your Save Data

### Manual Validation
```javascript
import { SaveSystem } from './systems/SaveSystem.js';

const saveSystem = new SaveSystem();
await saveSystem.initialize();

const validation = saveSystem.validateSaveData(yourSaveData);
if (!validation.isValid) {
  console.error('Validation errors:', validation.errors);
}
```

### Expected Output
```javascript
{
  isValid: true,
  errors: []
}
```

Or if invalid:
```javascript
{
  isValid: false,
  errors: [
    'Missing version',
    'Invalid player health',
    'Invalid area width'
  ]
}
```

## Migration Guide

### Updating Old Save Format
If you have saves from before Phase 2:

1. **They will load automatically** - No action needed
2. **Next save will upgrade** - Automatically converts to v2
3. **Checksum added** - Future saves include integrity checks

### Creating New Save Data
```javascript
const saveData = {
  version: SAVE_CONSTANTS.VERSION,
  timestamp: Date.now(),
  slot: slotNumber,
  mode: gameMode,
  player: {
    x: player.x,
    y: player.y,
    health: player.health,
    level: player.level,
    inventory: player.inventory,
    equipment: player.equipment
  },
  currentArea: {
    width: area.width,
    height: area.height,
    grid: area.grid,
    name: area.name
  },
  stats: gameStats,
  settings: gameSettings,
  metadata: {
    playTime: stats.playTime,
    playerLevel: player.level,
    currentAreaName: area.name,
    gameMode: gameMode
  }
};

// Validate before saving
const validation = saveSystem.validateSaveData(saveData);
if (validation.isValid) {
  await saveSystem.saveGame(slot, saveData);
}
```

## Debugging Tips

### Enable Validation Logging
The SaveSystem logs validation errors to console:
```
SaveSystem: Invalid save data in slot 1: ["Missing version", "Invalid player health"]
```

### Check Save File Directly
```javascript
// Load raw save from localStorage
const raw = localStorage.getItem('minequest_save_1');
const parsed = JSON.parse(raw);
console.log('Format:', parsed.format);
console.log('Has checksum:', !!parsed.checksum);
```

### Verify Checksum Manually
```javascript
import { computeChecksum } from './utils/Checksum.js';

const checksum = await computeChecksum(parsed.data);
console.log('Computed:', checksum);
console.log('Stored:', parsed.checksum);
console.log('Match:', checksum === parsed.checksum);
```
