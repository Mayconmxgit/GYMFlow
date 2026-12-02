
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const pastas = ['src', 'scripts', 'test'];
for (const pasta of pastas) {
  const arquivos = readdirSync(pasta, { recursive: true, withFileTypes: true });
  for (const arquivo of arquivos) {
    if (!arquivo.isFile() || !arquivo.name.endsWith('.js')) continue;
    const resultado = spawnSync(process.execPath, ['--check', join(arquivo.parentPath, arquivo.name)], { stdio: 'inherit' });
    if (resultado.status !== 0) process.exit(resultado.status ?? 1);
  }
}
console.info('Sintaxe do backend validada.');
