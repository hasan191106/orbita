/* Bundel mandiri, cukup node build.cjs. Tidak ada unduhan saat kompilasi. */
const fs=require('node:fs'),path=require('node:path');
const read=(s,encoding='utf8')=>fs.readFileSync(path.join(__dirname,s),encoding);
let textures={},meshes={};
for (let file of fs.readdirSync(path.join(__dirname,'assets'))) {
  if (file.endsWith('.jpg')) textures[file.slice(0,-4)]='data:image/jpeg;base64,'+read('assets/'+file,'base64');
  if (file.endsWith('.png')) textures[file.slice(0,-4)]='data:image/png;base64,'+read('assets/'+file,'base64');
  if (file.endsWith('.webp')) textures[file.slice(0,-5)]='data:image/webp;base64,'+read('assets/'+file,'base64');
  if (file.endsWith('.bin')) meshes[file.slice(0,-4)]=read('assets/'+file,'base64');
}
const css=(read('layout.css')+'\n'+read('observatory.css')).replace(/assets\/(\w+\.woff2)/g,(_,file)=>'data:font/woff2;base64,'+read('assets/'+file,'base64'));
const datasets={};
for(let file of fs.readdirSync(path.join(__dirname,'data')).filter(x=>x.endsWith('.json'))) datasets[file.slice(0,-5)]=JSON.parse(read('data/'+file));
const bundle=['astro.js','worlds.js','render.js','galaxy.js','explore.js','dome.js','space.js','ui.js','observatory.js'].map(x=>read(x)).join('\n');
// Pisahkan data ASCII yang besar dari naskah antarmuka Unicode.
const tables=Object.entries({TEXTURES:textures,MESHES:meshes,JPL:datasets,SKYDATA:JSON.parse(read('vendor/sky.json'))})
  .map(([key,value])=>'const '+key+'='+JSON.stringify(value).replace(/</g,'\\u003c')+';</script>\n<script>').join('');
const html=read('page.html').replace('/*STYLE*/',()=>css)
  .replace('/*LIB*/',()=>read('vendor/astronomy.js'))
  .replace('/*THREE*/',()=>read('vendor/three.min.js'))
  .replace('/*APP*/',()=>tables+"'use strict';\n"+bundle)
  .replace('<!--LICENSE-->',()=>['Manrope','SpaceGrotesk','celestial','three'].map(key=>'<!--\n'+read('vendor/'+key+'-LICENSE.txt')+'\n-->').join('\n'));
const output=process.argv[2]||path.join(__dirname,'index.html');
fs.writeFileSync(output,html);
console.log(output,Buffer.byteLength(html));
