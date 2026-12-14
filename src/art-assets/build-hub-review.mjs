import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
export async function buildHubReview(output='art-review/hub-review.html'){
 const path=resolve(output);
 const {outputFiles}=await build({entryPoints:[fileURLToPath(new URL('./hub-review-browser.js',import.meta.url))],
  bundle:true,format:'iife',write:false,target:'es2021',minify:true,legalComments:'inline'});
 const code=outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script');
 const html=`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aetheria – Hub Art Review</title>
 <style>*{box-sizing:border-box}body{margin:0;color:#e8f0e9;background:#172a32;font:15px system-ui}header{padding:12px 18px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}h1{font-size:20px;margin:0 10px 0 0}label{display:flex;align-items:center;gap:5px}select,button{font:inherit;background:#27434a;color:inherit;padding:5px;border:1px solid #769291;border-radius:4px}select:focus-visible,input:focus-visible,button:focus-visible{outline:2px solid #ffd497}main{height:calc(100dvh - 135px);min-height:320px}canvas{display:block;width:100%;height:100%;touch-action:none}footer{padding:8px 18px}p{margin:4px 0}@media(max-width:600px){main{height:calc(100dvh - 205px)}header{gap:8px}}</style></head>
 <body><header><h1>AETHERIA / Hub Art Review</h1>
 <label>Region <select id="region"><option value="coast">Silver Coast</option><option value="peak">Stormpeak</option><option value="eldoria">Eldoria</option></select></label>
 <label>Details <select id="detail"><option value="high">Hoch</option><option value="low">Reduziert</option></select></label>
 <label>Vergleich <select id="version"><option value="new">Neu</option><option value="legacy">Bisher</option></select></label>
 <label><input id="collider" type="checkbox">Kollisionsgrenzen</label><label><input id="planting" type="checkbox">Neue Bepflanzung</label><button id="reset" type="button">Ansicht zurücksetzen</button><button id="snapshot" type="button">PNG speichern</button></header>
 <main id="view" aria-label="Dreidimensionale Vergleichsansicht"></main>
 <footer><p id="stats" aria-live="polite"></p><p id="status" role="status">WebGL wird initialisiert.</p></footer>
 <script>${code}</script></body></html>`;
 await mkdir(dirname(path),{recursive:true});await writeFile(path,html);return path;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)console.log(await buildHubReview(process.argv[2]));
