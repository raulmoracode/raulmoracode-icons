#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SPECIFIER =
  /\bfrom\s+['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

function collectDeclarations(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectDeclarations(path));
    } else if (entry.name.endsWith('.d.ts')) {
      files.push(path);
    }
  }
  return files;
}

function checkDeclaration(file) {
  const source = readFileSync(file, 'utf8');
  const errors = [];
  for (const match of source.matchAll(SPECIFIER)) {
    const specifier = match[1] ?? match[2];
    if (!specifier.startsWith('.')) continue;
    if (!specifier.endsWith('.js')) {
      errors.push(
        `${file}: relative specifier lacks .js extension: ${specifier}`
      );
      continue;
    }
    const target = resolve(dirname(file), specifier);
    if (!existsSync(target)) {
      errors.push(
        `${file}: unresolved specifier ${specifier} (expected ${target})`
      );
    }
  }
  return errors;
}

if (!existsSync(DIST)) {
  console.error('dist/ does not exist; run tsc before checking declarations.');
  process.exit(1);
}

const declarations = collectDeclarations(DIST);
const errors = declarations.flatMap(checkDeclaration);
if (errors.length > 0) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
console.log(`Checked ${declarations.length} declaration files.`);
