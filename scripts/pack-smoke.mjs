import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tscBin = join(root, 'node_modules', 'typescript', 'bin', 'tsc');

const run = (command, args, cwd) =>
  execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const packDir = mkdtempSync(join(tmpdir(), 'tool-shack-pack-'));
const consumerDir = mkdtempSync(join(tmpdir(), 'tool-shack-consumer-'));

try {
  if (!existsSync(join(root, 'dist', 'esm', 'index.js'))) {
    run('pnpm', ['build'], root);
  }

  run('pnpm', ['pack', '--pack-destination', packDir], root);
  const tarballName = readdirSync(packDir).find((name) => name.endsWith('.tgz'));
  if (!tarballName) {
    throw new Error('pnpm pack did not produce a tarball');
  }
  const tarball = join(packDir, tarballName);

  writeFileSync(
    join(consumerDir, 'package.json'),
    `${JSON.stringify({ name: 'tool-shack-pack-consumer', private: true, type: 'module' }, null, 2)}\n`,
  );
  run('npm', ['install', '--ignore-scripts', tarball], consumerDir);

  writeFileSync(
    join(consumerDir, 'esm-import.mjs'),
    `import { clamp, escapeHTML } from 'tool-shack';

if (escapeHTML('<') !== '&lt;') {
  throw new Error('ESM escapeHTML returned ' + JSON.stringify(escapeHTML('<')));
}
if (clamp(5, 0, 3) !== 3) {
  throw new Error('ESM clamp returned ' + String(clamp(5, 0, 3)));
}
`,
  );
  run('node', ['esm-import.mjs'], consumerDir);

  writeFileSync(
    join(consumerDir, 'cjs-require.cjs'),
    `const { clamp, escapeHTML } = require('tool-shack');

if (escapeHTML('<') !== '&lt;') {
  throw new Error('CJS escapeHTML returned ' + JSON.stringify(escapeHTML('<')));
}
if (clamp(5, 0, 3) !== 3) {
  throw new Error('CJS clamp returned ' + String(clamp(5, 0, 3)));
}
`,
  );
  run('node', ['cjs-require.cjs'], consumerDir);

  writeFileSync(
    join(consumerDir, 'esm-subpath.mjs'),
    `import { slugify } from 'tool-shack/string';
import { retry } from 'tool-shack/schedule';

if (slugify('Hello World!') !== 'hello-world') {
  throw new Error('ESM subpath slugify returned ' + JSON.stringify(slugify('Hello World!')));
}
const retried = await retry(async () => 'ok', { retries: 0, delay: 0 });
if (retried !== 'ok') {
  throw new Error('ESM subpath retry returned ' + JSON.stringify(retried));
}
`,
  );
  run('node', ['esm-subpath.mjs'], consumerDir);

  writeFileSync(
    join(consumerDir, 'cjs-subpath.cjs'),
    `const { slugify } = require('tool-shack/string');
const { retry } = require('tool-shack/schedule');

async function main() {
  if (slugify('Hello World!') !== 'hello-world') {
    throw new Error('CJS subpath slugify returned ' + JSON.stringify(slugify('Hello World!')));
  }
  const retried = await retry(async () => 'ok', { retries: 0, delay: 0 });
  if (retried !== 'ok') {
    throw new Error('CJS subpath retry returned ' + JSON.stringify(retried));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
`,
  );
  run('node', ['cjs-subpath.cjs'], consumerDir);

  if (!existsSync(tscBin)) {
    throw new Error('TypeScript binary not found; cannot check packed type resolution');
  }
  writeFileSync(
    join(consumerDir, 'check-types.ts'),
    `import { clamp, escapeHTML } from 'tool-shack';
import { createElement } from 'tool-shack/dom';
import { slugify } from 'tool-shack/string';

const clamped: number = clamp(1, 0, 2);
const escaped: string = escapeHTML('<');
const element: HTMLDivElement = createElement('div');
const slug: string = slugify('Hello World!');
void clamped;
void escaped;
void element;
void slug;
`,
  );
  writeFileSync(
    join(consumerDir, 'check-types.cts'),
    `import { clamp, escapeHTML } from 'tool-shack';
import { createElement } from 'tool-shack/dom';
import { slugify } from 'tool-shack/string';

const clamped: number = clamp(1, 0, 2);
const escaped: string = escapeHTML('<');
const element: HTMLDivElement = createElement('div');
const slug: string = slugify('Hello World!');
void clamped;
void escaped;
void element;
void slug;
`,
  );
  writeFileSync(
    join(consumerDir, 'tsconfig.json'),
    `${JSON.stringify(
      {
        compilerOptions: {
          strict: true,
          module: 'NodeNext',
          moduleResolution: 'NodeNext',
          noEmit: true,
          types: [],
        },
        files: ['check-types.ts', 'check-types.cts'],
      },
      null,
      2,
    )}\n`,
  );
  run(tscBin, ['-p', 'tsconfig.json'], consumerDir);
} finally {
  rmSync(packDir, { recursive: true, force: true });
  rmSync(consumerDir, { recursive: true, force: true });
}
