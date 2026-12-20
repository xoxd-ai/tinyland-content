import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { fromPackageRoot, packageRoot } from './package-root';

const startDir = process.cwd();
let scratch: string | undefined;

afterEach(async () => {
  process.chdir(startDir);
  if (scratch) await rm(scratch, { recursive: true, force: true });
  scratch = undefined;
});

describe('package file paths in source-contract tests (TIN-8469)', () => {
  it('reads this package from a cwd outside it, as a Bazel external-repository test does', async () => {
    scratch = await mkdtemp(join(tmpdir(), 'tinyland-content-cwd-'));
    process.chdir(scratch);
    const bare = 'package.json';
    await expect(readFile(bare, 'utf8')).rejects.toMatchObject({ code: 'ENOENT' });

    const manifest = JSON.parse(await readFile(fromPackageRoot('package.json'), 'utf8'));
    expect(manifest.name).toBe('@tummycrypt/tinyland-content');
    expect(await readFile(fromPackageRoot('.github/lanes.json'), 'utf8')).toContain('"unit-tests"');
    expect(await readdir(fromPackageRoot('tests'))).toContain('package-root.test.ts');
  });

  it('keeps every source-contract test off cwd-relative reads', async () => {
    const tests = (await readdir(join(packageRoot, 'tests'), { recursive: true }))
      .filter((name) => name.endsWith('.test.ts'));
    for (const name of tests) {
      const source = await readFile(join(packageRoot, 'tests', name), 'utf8');
      // A bare string literal handed to readFile or readdir resolves against cwd.
      expect(source, name).not.toMatch(/\b(?:readFile|readdir)(?:Sync)?\(\s*['"`]/);
    }
  });
});
