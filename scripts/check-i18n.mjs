import fs from 'node:fs';
import path from 'node:path';

const MESSAGES_DIR = path.join(process.cwd(), 'messages');
const LOCALES = ['en', 'hi', 'gu'];

function flattenKeys(obj, prefix = '', acc = new Map()) {
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      flattenKeys(value, fullKey, acc);
    } else {
      acc.set(fullKey, value);
    }
  }
  return acc;
}

const maps = new Map();
for (const locale of LOCALES) {
  const filePath = path.join(MESSAGES_DIR, `${locale}.json`);
  if (!fs.existsSync(filePath)) {
    console.error(`Missing message file: messages/${locale}.json`);
    process.exit(1);
  }
  const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  maps.set(locale, flattenKeys(parsed));
}

const allKeys = new Set();
for (const keyMap of maps.values()) {
  for (const k of keyMap.keys()) {
    allKeys.add(k);
  }
}

const errors = [];
for (const key of Array.from(allKeys).sort()) {
  for (const locale of LOCALES) {
    const map = maps.get(locale);
    if (!map.has(key)) {
      errors.push(`Missing key "${key}" in messages/${locale}.json`);
    } else {
      const val = map.get(key);
      if (typeof val !== 'string' || val.trim().length === 0) {
        errors.push(`Empty or non-string value for "${key}" in messages/${locale}.json`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error('\ni18n Key Parity Check FAILED:\n');
  for (const err of errors) {
    console.error(`  • ${err}`);
  }
  console.error(`\nTotal i18n issues: ${errors.length}\n`);
  process.exit(1);
}

console.log(
  `i18n Key Parity Check PASSED (${allKeys.size} keys verified across ${LOCALES.join(', ')}).`
);
