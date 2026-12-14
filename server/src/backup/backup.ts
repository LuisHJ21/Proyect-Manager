// Partes puras del respaldo propio (`npm run backup`); el comando está en scripts/backup.ts.

const pad = (n: number) => String(n).padStart(2, '0');

/** Nombre de la carpeta del respaldo: AAAA-MM-DD_HHMMSS en hora local. */
export const backupFolderName = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Dentro del contenedor de pg_dump, `localhost` es el propio contenedor: se apunta a la máquina anfitriona. */
export function dockerReachableUrl(url: string) {
  const parsed = new URL(url);
  if (!LOCAL_HOSTS.has(parsed.hostname)) return url;
  parsed.hostname = 'host.docker.internal';
  return parsed.toString();
}

/** Lo mínimo de `storage.from(bucket)` que usa el listado. */
export interface ListableBucket {
  list(
    prefix: string,
    opts: { limit: number; offset: number },
  ): Promise<{ data: { name: string; id: string | null }[] | null; error: unknown }>;
}

/**
 * Rutas de todos los objetos del bucket. Storage lista por carpeta y por páginas; las carpetas llegan con id null.
 * Solo una página vacía marca el final: el servidor puede entregar menos de lo pedido sin que sea la última.
 */
export async function listBucketFiles(bucket: ListableBucket, pageSize = 1000, prefix = ''): Promise<string[]> {
  const files: string[] = [];
  for (let offset = 0; ; ) {
    const { data, error } = await bucket.list(prefix, { limit: pageSize, offset });
    if (error) throw error;
    if (!data?.length) return files;
    for (const entry of data) {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.id === null) files.push(...(await listBucketFiles(bucket, pageSize, path)));
      else files.push(path);
    }
    offset += data.length;
  }
}

/**
 * Deja el volcado listo para cualquier base nueva: el esquema public ya existe en ella, y
 * transaction_timeout (que escribe pg_dump 17) no existe antes de PostgreSQL 17.
 */
export const makeRestorable = (sql: string) =>
  sql.replace(/^CREATE SCHEMA public;$/m, 'CREATE SCHEMA IF NOT EXISTS public;').replace(/^SET transaction_timeout = 0;\n/m, '');
