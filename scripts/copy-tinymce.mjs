import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'node_modules', 'tinymce');
const DEST = path.join(ROOT, 'client', 'public', 'tinymce');

if (!fs.existsSync(SRC)) {
  console.warn('[copy-tinymce] node_modules/tinymce not found, skipping');
  process.exit(0);
}

const PLUGINS = [
  'advlist',
  'autolink',
  'lists',
  'link',
  'image',
  'charmap',
  'preview',
  'anchor',
  'searchreplace',
  'visualblocks',
  'code',
  'fullscreen',
  'insertdatetime',
  'media',
  'table',
  'wordcount',
];

fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(DEST, { recursive: true });

fs.copyFileSync(path.join(SRC, 'tinymce.min.js'), path.join(DEST, 'tinymce.min.js'));
fs.cpSync(path.join(SRC, 'icons', 'default'), path.join(DEST, 'icons', 'default'), { recursive: true });
fs.cpSync(path.join(SRC, 'themes', 'silver'), path.join(DEST, 'themes', 'silver'), { recursive: true });
fs.cpSync(path.join(SRC, 'models', 'dom'), path.join(DEST, 'models', 'dom'), { recursive: true });
fs.cpSync(path.join(SRC, 'skins', 'ui', 'oxide'), path.join(DEST, 'skins', 'ui', 'oxide'), { recursive: true });
fs.cpSync(path.join(SRC, 'skins', 'ui', 'oxide-dark'), path.join(DEST, 'skins', 'ui', 'oxide-dark'), { recursive: true });
fs.cpSync(path.join(SRC, 'skins', 'content', 'default'), path.join(DEST, 'skins', 'content', 'default'), { recursive: true });
fs.cpSync(path.join(SRC, 'skins', 'content', 'dark'), path.join(DEST, 'skins', 'content', 'dark'), { recursive: true });

for (const plug of PLUGINS) {
  const plugDir = path.join(SRC, 'plugins', plug);
  if (fs.existsSync(plugDir)) {
    fs.cpSync(plugDir, path.join(DEST, 'plugins', plug), { recursive: true });
  }
}

console.log('[copy-tinymce] Self-hosted TinyMCE copied to client/public/tinymce');
