#!/usr/bin/env node
// PostToolUse hook (Edit|Write): runs the DS gate only on the edited file and tells Claude about hex, px or custom props.
// Same rules as `pnpm ds:gate`: one source of truth, scripts/ds-audit.mjs. Never blocks files outside its scope.
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isExcepted, parseExceptions, scanText } from '../../scripts/ds-audit.mjs';

const root = resolve(fileURLToPath(import.meta.url), '../../..');
let file;
try { file = JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path; } catch { process.exit(0); }
if (!file || !existsSync(file)) process.exit(0);

const rel = relative(root, resolve(file)).split('\\').join('/');
const inScope = /^(apps|packages\/ui)\//.test(rel) && !/(^|\/)(\.|node_modules|dist|build|coverage)/.test(rel) && !rel.startsWith('apps/web/public/apresentacao/');
if (!inScope || !['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.html', '.mdx'].includes(extname(rel))) process.exit(0);

const exceptions = join(root, 'packages/design-system/EXCEPTIONS.md');
if (existsSync(exceptions) && isExcepted(rel, parseExceptions(readFileSync(exceptions, 'utf8')))) process.exit(0);
const hits = scanText(readFileSync(file, 'utf8'), extname(rel)).filter((h) => h.rule !== 'cleansea');
if (!hits.length) process.exit(0);
console.error(`ds-gate: valor visual fora de token em ${rel}. Use um token de @organon/design-system.\n${hits.slice(0, 10).map((h) => `  linha ${h.line} [${h.rule}] ${h.text}`).join('\n')}`);
process.exit(2);
