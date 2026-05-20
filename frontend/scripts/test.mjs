/*
 * Wrapper de testes do Personal Sound.
 *
 * O runner do Angular 21 (`@angular/build:unit-test`, Vitest) usa a flag
 * `--watch` — não a `--run` do Vitest puro. A CI do monorepo chama
 * `npm test -- --run`, então este wrapper traduz/absorve essa flag e
 * sempre executa os testes uma única vez, de forma headless.
 */
import { spawn } from 'node:child_process';

const passthrough = process.argv.slice(2).filter((arg) => arg !== '--run' && arg !== '--watch');

const args = ['ng', 'test', '--watch=false', ...passthrough];

const child = spawn('npx', args, { stdio: 'inherit', shell: process.platform === 'win32' });

child.on('exit', (code) => process.exit(code ?? 1));
child.on('error', (error) => {
  console.error(error);
  process.exit(1);
});
