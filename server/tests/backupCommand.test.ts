import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { backupFolderName } from '../src/backup/backup';

let base = '';
afterEach(() => rmSync(base, { recursive: true, force: true }));

it('npm run backup nunca sobrescribe un respaldo anterior', () => {
  base = mkdtempSync(join(tmpdir(), 'respaldo-'));
  // Ocupa las carpetas de los próximos segundos: el comando tiene que dar con una que ya existe.
  const start = Date.now();
  const folders = Array.from({ length: 30 }, (_, s) => join(base, backupFolderName(new Date(start + s * 1000))));
  for (const folder of folders) {
    mkdirSync(folder);
    writeFileSync(join(folder, 'base.sql'), 'respaldo bueno');
  }

  const result = spawnSync(process.execPath, ['--import', 'tsx', resolve(import.meta.dirname, '../scripts/backup.ts'), base], {
    env: { ...process.env, DIRECT_URL: 'postgresql://x:y@localhost:1/x', SUPABASE_URL: '', SUPABASE_SERVICE_ROLE_KEY: '' },
    encoding: 'utf8',
    timeout: 20_000,
  });

  expect(result.status).toBe(1);
  expect(result.stderr).toContain('Falló al crear la carpeta');
  for (const folder of folders) expect(readFileSync(join(folder, 'base.sql'), 'utf8')).toBe('respaldo bueno');
});
