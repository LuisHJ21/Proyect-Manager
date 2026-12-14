// Partes puras del respaldo propio (`npm run backup`); el comando está en scripts/backup.ts.

const pad = (n: number) => String(n).padStart(2, '0');

/** Nombre de la carpeta del respaldo: AAAA-MM-DD_HHMMSS en hora local. */
export const backupFolderName = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;

/** Dentro del contenedor de pg_dump, `localhost` es el propio contenedor: se apunta a la máquina anfitriona. */
export const dockerReachableUrl = (url: string) => url.replace(/@(localhost|127\.0\.0\.1)([:/])/, '@host.docker.internal$2');

/** Lo mínimo de `storage.from(bucket)` que usa el listado. */
export interface ListableBucket {
  list(
    prefix: string,
    opts: { limit: number; offset: number },
  ): Promise<{ data: { name: string; id: string | null }[] | null; error: unknown }>;
}

/** Rutas de todos los objetos del bucket. Storage lista por carpeta y por páginas; las carpetas llegan con id null. */
export async function listBucketFiles(bucket: ListableBucket, pageSize = 1000, prefix = ''): Promise<string[]> {
  const files: string[] = [];
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await bucket.list(prefix, { limit: pageSize, offset });
    if (error) throw error;
    for (const entry of data ?? []) {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.id === null) files.push(...(await listBucketFiles(bucket, pageSize, path)));
      else files.push(path);
    }
    if (!data || data.length < pageSize) return files;
  }
}

/** pg_dump con --schema=public crea el esquema, y toda base nueva ya lo trae: así el volcado se restaura sin errores. */
export const makeRestorable = (sql: string) => sql.replace(/^CREATE SCHEMA public;$/m, 'CREATE SCHEMA IF NOT EXISTS public;');
