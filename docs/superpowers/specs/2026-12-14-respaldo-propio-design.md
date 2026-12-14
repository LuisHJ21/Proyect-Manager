# Respaldo propio: base de datos y anexos

## Objetivo

Que el responsable pueda sacar, con un solo comando y desde su PC, una copia completa de producción: la base de datos y los archivos del bucket de anexos. Hoy el README explica cómo hacerlo a mano, en dos pasos y sin copia de los anexos más allá de descargarlos uno a uno desde el panel de Supabase.

## Decisiones

- **Se ejecuta en local**, a mano: `npm run backup`. No hay respaldo programado ni secretos nuevos en GitHub.
- **Solo crea el respaldo.** Restaurar se documenta en el README como pasos manuales; no hay comando de restauración.
- `pg_dump` corre en Docker (`postgres:17`, misma imagen que ya indica el README), para no exigir instalar PostgreSQL. Si Docker no está disponible, el comando falla con un mensaje claro.
- Los anexos se descargan con la clave de servicio, la misma que ya usa el servidor. La clave solo se lee de `.env`; nunca se escribe en el respaldo ni en la salida.

## Uso

```bash
npm run backup                 # crea respaldos/AAAA-MM-DD_HHMMSS/
npm run backup -- D:/copias    # crea D:/copias/AAAA-MM-DD_HHMMSS/
```

Toma `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `SUPABASE_BUCKET` (por defecto `anexos`) del entorno o del `.env` de la raíz. Para respaldar producción, el `.env` debe tener los valores de producción (o se pasan como variables al ejecutar).

## Resultado

```
respaldos/2026-12-14_093012/
  base.sql          volcado del esquema public (pg_dump en texto plano, sin dueños ni permisos)
  anexos/<nombre>   un archivo por objeto del bucket, con su nombre guardado (UUID)
```

La carpeta `respaldos/` queda en `.gitignore`. Al terminar se imprime cuántos archivos y bytes se copiaron. Si falla un paso, el comando termina con código distinto de 0 y dice qué paso falló; la carpeta parcial queda para inspeccionarla.

Los nombres originales de los anexos están en la tabla `Attachment` del volcado; para restaurar basta con subir cada archivo con su mismo nombre guardado.

## Detalles

- Se vuelca solo el esquema `public`, donde están las tablas de la aplicación, sus políticas RLS y `_prisma_migrations`. Los esquemas propios de Supabase (`auth`, `storage`…) no se copian: la aplicación no los usa y un proyecto nuevo ya los trae.
- Si `DIRECT_URL` apunta a `localhost` o `127.0.0.1` (la base de Docker local), se cambia por `host.docker.internal` para que el contenedor la alcance.
- El listado del bucket se pagina y recorre subcarpetas, aunque hoy todos los objetos están en la raíz.
- Sin `SUPABASE_URL` o la clave de servicio, se respalda solo la base y se avisa de que los anexos no se copiaron.

## Fuera de alcance

Respaldo programado, cifrado del respaldo, comando de restauración, borrado de respaldos antiguos.

## Pruebas

Pruebas unitarias en `server/tests/backup.test.ts` para las partes puras: nombre de la carpeta, ajuste de la dirección para Docker y listado recursivo y paginado del bucket (con un bucket falso). El volcado real con Docker y la descarga se comprueban a mano contra la base local.
