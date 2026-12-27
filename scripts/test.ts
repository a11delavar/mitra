import esbuild from 'esbuild'
import { spawnSync } from 'node:child_process'
import { glob, rm } from 'node:fs/promises'
import { backendOptions, define, inject, tsconfig } from './esbuild.ts'

const entryPoints = new Array<string>()
for await (const file of glob('src/**/*.test.ts')) {
	entryPoints.push(file)
}

// Built from scratch: a removed or renamed test would otherwise leave its old bundle behind, still run by `node --test`.
await rm('out_test', { recursive: true, force: true })

// Split, so the backend every server test imports is one chunk rather than a copy in each of their bundles, and with
// the source maps beside the files: inline, each bundle was 27 MB, 2.6 GB written and read back on every run.
await esbuild.build({
	entryPoints,
	outdir: 'out_test',
	bundle: true,
	splitting: true,
	chunkNames: 'chunks/[name]-[hash]',
	platform: 'node',
	format: 'esm',
	mainFields: ['module', 'main'],
	// createRequire shim for CJS dependencies with dynamic requires in ESM test bundle.
	banner: backendOptions.banner,
	external: ['tsdav', 'better-sqlite3', 'esbuild', 'typescript'],
	sourcemap: 'linked',
	inject,
	define,
	tsconfig,
})

// The tests expect American English ("Jun 25", a comma before "and"), whatever the machine speaks: Node takes its locale
// from the environment as it starts, so it is set for the run. What follows `npm test --` goes to the runner.
const run = spawnSync(process.execPath, ['--test', ...process.argv.slice(2), 'out_test/**/*.test.js'], {
	stdio: 'inherit',
	env: { ...process.env, LC_ALL: 'en_US.UTF-8' },
})
process.exit(run.status ?? 1)
