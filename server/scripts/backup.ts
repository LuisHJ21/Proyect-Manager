// Respaldo propio: volcado de la base y copia de los anexos en una carpeta con fecha.
// Uso: npm run backup            (crea respaldos/AAAA-MM-DD_HHMMSS en la raíz del proyecto)
//      npm run backup -- D:/copias
// Toma DIRECT_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY y SUPABASE_BUCKET del entorno o del .env de la raíz.
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { backupFolderName, dockerReachableUrl, listBucketFiles, makeRestorable } from '../src/backup/backup';

const PG_IMAGE = 'postgres:17';

function dumpDatabase(url: string, file: string): Promise<void> {
  return new Promise((done, fail) => {
    // Solo el esquema public: ahí están las tablas de la aplicación y sus políticas RLS.
    const child = spawn('docker', ['run', '--rm', PG_IMAGE, 'pg_dump', '--schema=public', '--no-owner', '--no-privileges', dockerReachableUrl(url)]);
    // shortcut: el volcado se arma en memoria; si la base crece a cientos de MB, transformarlo en flujo.
    const chunks: Buffer[] = [];
    child.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
    let stderr = '';
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', (error) =>
      fail(new Error(`No se pudo ejecutar Docker (${error.message}). Instala Docker Desktop y ábrelo antes de respaldar.`)),
    );
    child.on('close', (code) => {
      if (code !== 0) return fail(new Error(`pg_dump terminó con código ${code}:\n${stderr.trim()}`));
      writeFile(file, makeRestorable(Buffer.concat(chunks).toString('utf8'))).then(done, fail);
    });
  });
}

async function copyAttachments(dir: string): Promise<{ count: number; bytes: number }> {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_BUCKET } = process.env;
  const client = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const bucket = client.storage.from(SUPABASE_BUCKET || 'anexos');
  const files = await listBucketFiles(bucket);
  let bytes = 0;
  for (const [i, path] of files.entries()) {
    const { data, error } = await bucket.download(path);
    if (error) throw new Error(`No se pudo descargar ${path}: ${error.message}`);
    const target = join(dir, path);
    await mkdir(dirname(target), { recursive: true });
    const content = Buffer.from(await data.arrayBuffer());
    await writeFile(target, content);
    bytes += content.length;
    process.stdout.write(`\r  ${i + 1}/${files.length} archivos`);
  }
  if (files.length) process.stdout.write('\n');
  return { count: files.length, bytes };
}

const url = process.env.DIRECT_URL;
if (!url) {
  console.error('Falta DIRECT_URL. Defínela en el archivo .env de la raíz del proyecto (ver .env.example).');
  process.exit(1);
}

// npm -w ejecuta el script dentro de server/; INIT_CWD es la carpeta desde la que se llamó.
const base = process.argv[2]
  ? resolve(process.env.INIT_CWD ?? process.cwd(), process.argv[2])
  : resolve(import.meta.dirname, '../../respaldos');
const folder = join(base, backupFolderName(new Date()));

let step = 'crear la carpeta';
try {
  await mkdir(base, { recursive: true });
  // Sin recursive: si la carpeta ya existe falla, en vez de sobrescribir un respaldo anterior.
  await mkdir(folder);
  console.log(`Respaldo en ${folder}`);

  step = 'volcar la base de datos';
  console.log('Volcando la base de datos…');
  await dumpDatabase(url, join(folder, 'base.sql'));

  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    step = 'copiar los anexos';
    console.log('Copiando los anexos…');
    const { count, bytes } = await copyAttachments(join(folder, 'anexos'));
    console.log(`Anexos: ${count} archivos, ${(bytes / 1024 / 1024).toFixed(1)} MB.`);
  } else {
    console.warn('Aviso: faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY; los anexos NO se copiaron.');
  }
  console.log('Respaldo terminado. Guárdalo fuera del repositorio: contiene todos los datos.');
} catch (error) {
  console.error(`Falló al ${step}: ${(error as Error).message}`);
  console.error(`La carpeta parcial quedó en ${folder}.`);
  process.exitCode = 1;
}
