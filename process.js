const fs = require('fs');

let code = fs.readFileSync('src/app/index.tsx', 'utf8');

// Add import
code = code.replace(/import \{ useRouter \} from 'expo-router';/, "import { useRouter } from 'expo-router';\nimport HeroCardStack from '../components/hero-card-stack';");

// Remove heroCards array
code = code.replace(/type HeroCard = \{[\s\S]*?const heroCards: HeroCard\[\] = \[[\s\S]*?\];/g, '');

// Remove HeroCardStack function
code = code.replace(/function HeroCardStack\(\) \{[\s\S]*?return \([\s\S]*?\}\)\n    <\/View>\n  \);\n\}/g, '');

// Remove related styles
code = code.replace(/  heroWrapper: \{[\s\S]*?star: \{[\s\S]*?\},/g, '');

// Remove JSX comments
code = code.replace(/^\s*\{\/\*.*?\*\/\}\s*\n/gm, '');

// Remove block comments like /* ======== */
code = code.replace(/^\s*\/\*.*?\*\/\s*\n/gm, '');

// Remove specific line comments
code = code.replace(/^\s*\/\/.*?\n/gm, '');

fs.writeFileSync('src/app/index.tsx', code);
