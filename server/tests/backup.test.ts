import { describe, expect, it } from 'vitest';
import { backupFolderName, dockerReachableUrl, listBucketFiles, makeRestorable, type ListableBucket } from '../src/backup/backup';

describe('backupFolderName', () => {
  it('usa fecha y hora local hasta los segundos, con ceros a la izquierda', () => {
    expect(backupFolderName(new Date(2026, 0, 5, 9, 7, 3))).toBe('2026-01-05_090703');
  });
});

describe('dockerReachableUrl', () => {
  it('cambia localhost y 127.0.0.1 por host.docker.internal', () => {
    expect(dockerReachableUrl('postgresql://pm:pm@localhost:5433/pm_dev')).toBe('postgresql://pm:pm@host.docker.internal:5433/pm_dev');
    expect(dockerReachableUrl('postgresql://pm:pm@127.0.0.1:5433/pm_dev')).toBe('postgresql://pm:pm@host.docker.internal:5433/pm_dev');
  });

  it('también sin usuario en la dirección y con ::1', () => {
    expect(dockerReachableUrl('postgresql://localhost:5433/pm_dev')).toBe('postgresql://host.docker.internal:5433/pm_dev');
    expect(dockerReachableUrl('postgresql://pm:pm@[::1]:5433/pm_dev?sslmode=disable')).toBe('postgresql://pm:pm@host.docker.internal:5433/pm_dev?sslmode=disable');
  });

  it('no toca una dirección remota', () => {
    const url = 'postgresql://u:p@aws-0-sa-east-1.pooler.supabase.com:5432/postgres';
    expect(dockerReachableUrl(url)).toBe(url);
  });
});

/** Bucket falso: `files` son rutas completas; las carpetas se deducen como en Storage (id null). */
function fakeBucket(files: string[], serverMax = Infinity): ListableBucket & { calls: number } {
  const bucket = {
    calls: 0,
    async list(prefix: string, opts: { limit: number; offset: number }) {
      bucket.calls++;
      const base = prefix ? `${prefix}/` : '';
      const entries = new Map<string, { name: string; id: string | null }>();
      for (const f of files.filter((f) => f.startsWith(base))) {
        const [head, ...rest] = f.slice(base.length).split('/');
        entries.set(head, { name: head, id: rest.length ? null : `id-${f}` });
      }
      const all = [...entries.values()].sort((a, b) => a.name.localeCompare(b.name));
      return { data: all.slice(opts.offset, opts.offset + Math.min(opts.limit, serverMax)), error: null };
    },
  };
  return bucket;
}

describe('listBucketFiles', () => {
  it('recorre subcarpetas y devuelve rutas completas', async () => {
    const files = await listBucketFiles(fakeBucket(['a', 'b', 'carpeta/c', 'carpeta/sub/d']));
    expect(files.sort()).toEqual(['a', 'b', 'carpeta/c', 'carpeta/sub/d']);
  });

  it('pagina hasta traer todos los objetos', async () => {
    const names = Array.from({ length: 2500 }, (_, i) => `f${String(i).padStart(4, '0')}`);
    const bucket = fakeBucket(names);
    const files = await listBucketFiles(bucket, 1000);
    expect(files).toHaveLength(2500);
    expect(bucket.calls).toBe(4); // la última página llega vacía
  });

  it('no se detiene si el servidor entrega páginas más cortas de lo pedido', async () => {
    const names = Array.from({ length: 250 }, (_, i) => `f${String(i).padStart(3, '0')}`);
    expect(await listBucketFiles(fakeBucket(names, 100), 1000)).toHaveLength(250);
  });

  it('propaga el error de Storage', async () => {
    const bucket: ListableBucket = { list: async () => ({ data: null, error: new Error('sin permiso') }) };
    await expect(listBucketFiles(bucket)).rejects.toThrow('sin permiso');
  });
});

describe('makeRestorable', () => {
  it('permite restaurar sobre una base que ya tiene el esquema public', () => {
    const sql = 'SET x = 1;\nCREATE SCHEMA public;\nCREATE TABLE public."Project" ();\n';
    expect(makeRestorable(sql)).toBe('SET x = 1;\nCREATE SCHEMA IF NOT EXISTS public;\nCREATE TABLE public."Project" ();\n');
  });
});

describe('makeRestorable: versiones anteriores', () => {
  it('quita transaction_timeout, que PostgreSQL 16 o anterior no reconoce', () => {
    const sql = 'SET statement_timeout = 0;\nSET transaction_timeout = 0;\nSET lock_timeout = 0;\n';
    expect(makeRestorable(sql)).toBe('SET statement_timeout = 0;\nSET lock_timeout = 0;\n');
  });
});
