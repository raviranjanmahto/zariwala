import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SCAN_DIRS = ['src/components', 'src/app'];

// Files intentionally allowed to contain ImageResponse inline styles (OG image generator)
const IGNORED_FILES = new Set(['src/app/opengraph-image.tsx']);

const ARBITRARY_SPACING_REGEX =
  /\b(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y|max-h|min-h|max-w|min-w|w|h|top|right|bottom|left|text|rounded)-\[[^\]]+\]/g;

const INLINE_SPACING_REGEX =
  /style=\{\{[^}]*\b(?:padding|paddingTop|paddingRight|paddingBottom|paddingLeft|margin|marginTop|marginRight|marginBottom|marginLeft|gap)\s*:/g;

const HARDCODED_COLOR_REGEX =
  /\b(?:bg|text|border|ring|fill|stroke)-(?:white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-\d{2,3})?\b/g;

const ARBITRARY_COLOR_REGEX =
  /\b(?:bg|text|border|ring|fill|stroke)-\[(?:#|rgb|hsl|oklch)[^\]]+\]/g;

const INLINE_HEX_COLOR_REGEX =
  /style=\{\{[^}]*(?:color|backgroundColor|borderColor)\s*:\s*['"](?:#[0-9a-fA-F]{3,8}|rgb|hsl)/g;

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, acc);
    } else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) {
      acc.push(full);
    }
  }
  return acc;
}

const violations = [];

for (const relDir of SCAN_DIRS) {
  const files = walk(path.join(ROOT, relDir));
  for (const file of files) {
    const relPath = path.relative(ROOT, file).replace(/\\/g, '/');
    if (IGNORED_FILES.has(relPath)) continue;

    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');

    lines.forEach((line, idx) => {
      const lineNum = idx + 1;

      const spacingMatches = line.match(ARBITRARY_SPACING_REGEX);
      if (spacingMatches) {
        violations.push(
          `${relPath}:${lineNum} — Forbidden arbitrary Tailwind spacing/sizing: ${spacingMatches.join(', ')}`
        );
      }

      if (INLINE_SPACING_REGEX.test(line)) {
        violations.push(
          `${relPath}:${lineNum} — Forbidden inline style spacing (use 4px/8px layout primitives)`
        );
      }
      INLINE_SPACING_REGEX.lastIndex = 0;

      const colorMatches = line.match(HARDCODED_COLOR_REGEX);
      if (colorMatches) {
        violations.push(
          `${relPath}:${lineNum} — Forbidden hardcoded color utility (use semantic tokens): ${colorMatches.join(', ')}`
        );
      }

      const arbitraryColors = line.match(ARBITRARY_COLOR_REGEX);
      if (arbitraryColors) {
        violations.push(
          `${relPath}:${lineNum} — Forbidden arbitrary color class (use semantic tokens): ${arbitraryColors.join(', ')}`
        );
      }

      if (INLINE_HEX_COLOR_REGEX.test(line)) {
        violations.push(
          `${relPath}:${lineNum} — Forbidden hardcoded inline color value (use semantic tokens)`
        );
      }
      INLINE_HEX_COLOR_REGEX.lastIndex = 0;
    });
  }
}

if (violations.length > 0) {
  console.error('\nDesign System Spacing & Token Check FAILED:\n');
  for (const v of violations) {
    console.error(`  • ${v}`);
  }
  console.error(`\nTotal violations: ${violations.length}\n`);
  process.exit(1);
}

console.log('Design System Spacing & Semantic Token Check PASSED (0 violations).');
