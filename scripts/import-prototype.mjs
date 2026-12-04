import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destination = path.join(root, 'prototype', 'index.html');
const expected = 'e40f1de519fb2c9a7ed9a1ada8792ffe1563a9bc81f7c6cff23b582e4f4b77a7';
const urls = ['https://repartiu-prototipo-ol0huwr1i-fabianoschmits-9996s-projects.vercel.app/', 'https://repartiu-prototipo.vercel.app/?v=eventos17'];
function normalize(raw) { const end=raw.lastIndexOf('</html>'); if(end<0) throw Error('HTML incompleto'); return raw.slice(0,end+7); }
function verify(html) { return createHash('sha256').update(html,'utf8').digest('hex')===expected && Buffer.byteLength(html,'utf8')===237083 && html.includes('repartiu-tour-ready') && html.includes('repartiuAuthSubmit') && html.includes('function planView(') && html.includes('function groupRateView('); }
async function save(raw) { const html=normalize(raw); if(!verify(html)) throw Error('Versão divergente: não substitua a referência sem revisão.'); await mkdir(path.dirname(destination),{recursive:true});await writeFile(destination,html,'utf8'); console.log('Protótipo original verificado: '+destination); }
try { if(verify(await readFile(destination,'utf8'))) {console.log('Protótipo original já presente e verificado.');process.exit(0);} } catch {}
if(process.argv[2]) {await save(await readFile(process.argv[2],'utf8'));process.exit(0);}
for(const url of urls) {try{const res=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'follow'});if(!res.ok)throw Error('HTTP '+res.status);await save(await res.text());process.exit(0);}catch(e){console.error(url+': '+e.message);}}
console.error('Não foi possível baixar a versão exata. Abra a implantação autenticada na Vercel e salve o HTML original; rode node scripts/import-prototype.mjs <arquivo.html>. Não recrie a referência de memória.');process.exitCode=1;
