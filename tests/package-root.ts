import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Source-contract tests read package files by their path in this repository.
// Resolve those paths from this file, not from process.cwd(): Bazel starts a
// test with the main repository's runfiles as cwd, so when a consumer runs
// @tummycrypt_tinyland_content//:test as an external repository a bare
// 'package.json' would name the consumer's file or none at all (TIN-8469).
export const packageRoot = fileURLToPath(new URL('..', import.meta.url));

export const fromPackageRoot = (path: string): string => join(packageRoot, path);
