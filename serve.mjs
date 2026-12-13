import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';

const root = resolve(import.meta.dirname, 'game');
const mime = { '.js':'text/javascript', '.html':'text/html', '.css':'text/css', '.jpg':'image/jpeg' };
const port = Number(process.argv[2] || 8173);
const server = createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = resolve(root, '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
    if (!path.startsWith(root + sep) || !mime[extname(path)]) throw Error();
    const bytes = await readFile(path);
    res.writeHead(200, { 'Content-Type':mime[extname(path)],'Cache-Control':'no-store' });
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(port,'127.0.0.1',() => console.log('SNIPTAIL  http://127.0.0.1:'+port));
