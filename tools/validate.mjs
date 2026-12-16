import { validateAtlas } from '../game/src/validator.js';

const result = validateAtlas();
console.log(JSON.stringify(result, null, 2));
process.exit(result.ok ? 0 : 1);
