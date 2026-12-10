// Assemble the exact public website payload in `publish/` for GitHub Pages.
// The explicit file list makes the published artifact fail closed: repository
// files cannot enter the Pages upload unless deliberately added here.
import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = resolve(process.argv[2] || join(root, 'publish'));
const PUBLIC_FILES = [
  '.nojekyll',
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'css/style.css',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon.svg',
  'icons/maskable-512.png',
  'js/bridges.js',
  'js/compute.js',
  'js/contours.js',
  'js/depthai.js',
  'js/draw.js',
  'js/engine.js',
  'js/gldraw.js',
  'js/heic.js',
  'js/main.js',
  'js/models.js',
  'js/palettes.js',
  'js/patterns.js',
  'js/rng.js',
  'js/scene.js',
  'js/stereo.js',
  'js/worker.js',
  'samples/gear.stl',
  'samples/star.obj',
  'vendor/three/LICENSE',
  'vendor/three/addons/geometries/RoundedBoxGeometry.js',
  'vendor/three/addons/geometries/TeapotGeometry.js',
  'vendor/three/addons/geometries/TextGeometry.js',
  'vendor/three/addons/loaders/FontLoader.js',
  'vendor/three/addons/loaders/OBJLoader.js',
  'vendor/three/addons/loaders/PLYLoader.js',
  'vendor/three/addons/loaders/STLLoader.js',
  'vendor/three/fonts/helvetiker_bold.typeface.json',
  'vendor/three/three.module.js',
];

if (out === resolve(root)) {
  throw new Error('Refusing to build into the repository root');
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const file of PUBLIC_FILES) {
  const source = join(root, file);
  await stat(source); // Fail if an intended public file goes missing.
  const destination = join(out, file);
  await mkdir(dirname(destination), { recursive: true });
  await cp(source, destination);
}

async function listFiles(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...await listFiles(join(directory, entry.name), path));
    else if (entry.isFile()) files.push(path);
    else throw new Error(`Unexpected non-file in publish artifact: ${path}`);
  }
  return files;
}

const expected = [...PUBLIC_FILES].sort();
const actual = (await listFiles(out)).sort();
if (JSON.stringify(actual) !== JSON.stringify(expected)) {
  throw new Error(`Publish artifact contents differ from the public allowlist. Expected ${expected.join(', ')}; got ${actual.join(', ')}`);
}

console.log(`Verified ${actual.length} public files in ${out}`);
