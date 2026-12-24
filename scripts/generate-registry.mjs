#!/usr/bin/env node
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ICONS_DIR = join(ROOT, 'src/icons');
const CHECK_ONLY = process.argv.includes('--check');

const GROUPS = [
  { dir: 'enterprise', label: 'ENTERPRISE', title: 'Enterprise' },
  { dir: 'so', label: 'SO', title: 'SO' },
  { dir: 'common', label: 'COMMON', title: 'Common' },
];

function extractDescription(source) {
  const match = source.match(/\/\*\*([\s\S]*?)\*\//);
  if (!match) return null;

  const description = match[1]
    .split('\n')
    .map((line) => line.replace(/^\s*\*\s?/, '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  return description.length > 0 ? description : null;
}

async function collectIcons() {
  const groups = [];
  const seenComponents = new Map();

  for (const group of GROUPS) {
    let files;
    try {
      files = await readdir(join(ICONS_DIR, group.dir));
    } catch (error) {
      if (error?.code === 'ENOENT') {
        throw new Error(
          `Icon group directory not found: ${group.dir} (${join(ICONS_DIR, group.dir)})`
        );
      }
      throw error;
    }

    const icons = [];

    for (const file of files.sort()) {
      if (!file.endsWith('.tsx') || file.endsWith('.test.tsx')) continue;

      const source = await readFile(join(ICONS_DIR, group.dir, file), 'utf8');
      const baseName = file.replace(/\.tsx$/, '');
      const component = source.match(/^export\s+function\s+(\w+)\s*\(/m)?.[1];

      if (!component) {
        throw new Error(`No exported component found in ${group.dir}/${file}`);
      }

      if (component !== baseName) {
        throw new Error(
          `${group.dir}/${file} must export a component named ${baseName}`
        );
      }

      const previous = seenComponents.get(component);
      if (previous) {
        throw new Error(
          `Duplicate icon component "${component}" found in ${previous} and ${group.dir}/${file}`
        );
      }
      seenComponents.set(component, `${group.dir}/${file}`);

      icons.push({
        component,
        file: baseName,
        path: `./icons/${group.dir}/${baseName}.js`,
        description: extractDescription(source),
      });
    }

    groups.push({ ...group, icons });
  }

  return groups;
}

function buildIndex(groups) {
  return `export type { IconProps } from './types.js';

${groups
  .map(
    (group) =>
      `//${group.label}\n${group.icons.map((icon) => `export { ${icon.component} } from '${icon.path}';`).join('\n')}`
  )
  .join('\n\n')}\n`;
}

function buildPackageExports(groups) {
  const entries = groups.flatMap((group) =>
    group.icons.map((icon) => [
      `./${icon.file}`,
      {
        types: `./dist/icons/${group.dir}/${icon.file}.d.ts`,
        import: `./dist/icons/${group.dir}/${icon.file}.js`,
      },
    ])
  );

  return Object.fromEntries(entries);
}

function buildUsage(groups) {
  const imports = groups
    .map(
      (group) =>
        `import { ${group.icons.map((icon) => icon.component).join(', ')} } from "@raulmoracode/icons";`
    )
    .join('\n');
  const usages = groups
    .map((group) =>
      group.icons
        .map((icon) => `      <${icon.component} size={24} />`)
        .join('\n')
    )
    .join('\n');

  return `\`\`\`tsx\n${imports}\n\nfunction App() {\n  return (\n    <div>\n${usages}\n    </div>\n  );\n}\n\`\`\``;
}

function buildIconList(group) {
  return group.icons
    .map((icon) =>
      icon.description && icon.description !== icon.component
        ? `- \`${icon.component}\` - ${icon.description}`
        : `- \`${icon.component}\``
    )
    .join('\n');
}

function replaceBlock(content, id, body) {
  const start = `<!-- ${id}:start -->`;
  const end = `<!-- ${id}:end -->`;

  for (const marker of [start, end]) {
    const count = content.split(marker).length - 1;
    if (count === 0) {
      throw new Error(`README.md is missing the ${start} ... ${end} block`);
    }
    if (count > 1) {
      throw new Error(`README.md has duplicate ${marker} markers`);
    }
  }

  const startIndex = content.indexOf(start);
  const endIndex = content.indexOf(end);

  if (endIndex < startIndex) {
    throw new Error(`README.md is missing the ${start} ... ${end} block`);
  }

  return `${content.slice(0, startIndex + start.length)}\n${body}\n${content.slice(endIndex)}`;
}

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

async function buildOutputs() {
  const groups = await collectIcons();
  const packageJson = await readJson(join(ROOT, 'package.json'));
  const readme = await readFile(join(ROOT, 'README.md'), 'utf8');

  const nextPackageJson = {
    ...packageJson,
    exports: {
      '.': packageJson.exports['.'],
      ...buildPackageExports(groups),
      './package.json': './package.json',
    },
  };

  let nextReadme = replaceBlock(readme, 'usage', buildUsage(groups));

  for (const group of groups) {
    nextReadme = replaceBlock(
      nextReadme,
      `icons-${group.dir}`,
      buildIconList(group)
    );
  }

  return [
    { path: 'src/index.ts', content: buildIndex(groups) },
    {
      path: 'package.json',
      content: `${JSON.stringify(nextPackageJson, null, 2)}\n`,
    },
    { path: 'README.md', content: nextReadme },
  ];
}

async function main() {
  const outputs = await buildOutputs();
  const stale = [];

  for (const output of outputs) {
    const current = await readFile(join(ROOT, output.path), 'utf8');

    if (current === output.content) continue;

    stale.push(output.path);

    if (!CHECK_ONLY) {
      await writeFile(join(ROOT, output.path), output.content);
    }
  }

  if (stale.length === 0) {
    console.log('Registry is up to date.');
    return;
  }

  if (CHECK_ONLY) {
    console.error(
      `Registry is out of date, run \`pnpm run generate\`: ${stale.join(', ')}`
    );
    process.exitCode = 1;
    return;
  }

  console.log(`Generated: ${stale.join(', ')}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
