const icons={
  stars:'<path d="m5 7 7 4 7-7m-7 7 5 8M5 7 3 17"/><circle cx="5" cy="7" r="2"/><circle cx="12" cy="11" r="2"/><circle cx="19" cy="4" r="2"/><circle cx="17" cy="19" r="2"/><circle cx="3" cy="17" r="1"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 6q7 3 14 0M5 18q7-3 14 0"/>',
  pin:'<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2.5"/>',
  mountain:'<path d="m2 20 8-16 5 10 3-5 5 11ZM7 10l3 2 3-2"/>',
  meteor:'<path d="m3 14 10-10m-2 12L21 6m-8 14 8-8M4 9l5-5"/><circle cx="6" cy="17" r="3.5"/><path d="m9 18 8-8"/>',
  sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M19 19l-1.5-1.5M5 19l1.5-1.5M19 5l-1.5 1.5"/>',
  orbit:'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><path d="M4 10a8.3 8.3 0 0 1 12-5.5M20 14a8.3 8.3 0 0 1-12 5.5"/>',
  spiral:'<path d="M3 16C-1 5 17-1 17 10a5 5 0 0 1-6 5c-4-1-3-6 1-6M21 8c4 11-14 17-14 6a5 5 0 0 1 6-5c4 1 3 6-1 6"/><circle cx="12" cy="12" r=".8"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  expand:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4"/>',
  shrink:'<path d="M4 8h4V4m8 0v4h4m-4 12v-4h4M4 16h4v4"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-5m0-3h.01"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  target:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1"/>',
  grid:'<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.6"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.6"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.6"/><rect x="14" y="14" width="6.5" height="6.5" rx="1.6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4m-9 7h.1m5 0h.1m5 0h.1M7 17h.1m5 0h.1"/>',
  pause:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  play:'<path d="M7 4v16l13-8z"/>',fast:'<path d="M3.5 5.5v13l8.5-6.5zM13 5.5v13l8.5-6.5z"/>',
  slow:'<path d="M20.5 5.5v13L12 12zm-9.5 0v13L2.5 12z"/>',
  down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m6 15 6-6 6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
  sync:'<path d="M3 5v5h5M3.5 10A8.5 8.5 0 1 1 5 17"/><path d="M12 7v5l3 2"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',close:'<path d="M6 6l12 12M6 18 18 6"/>',
  wind:'<path d="M2 9h8a3 3 0 1 0-3-3M2 13h17a3 3 0 1 0-3-3M4 17h8a2.5 2.5 0 1 1-2.5 2.5"/>',
  pulse:'<path d="M2 12h5l3-9 5 18 3-9h4"/>',
  tag:'<path d="M4 4h10l8 8-10 10-8-8z"/><circle cx="9" cy="9" r="1.6"/>',
  dust:'<circle cx="6" cy="8" r="2"/><circle cx="17" cy="5" r="1.3"/><circle cx="11" cy="17" r="3"/><path d="M20 15h.1M3 19h.1M12 10h.1"/>',
  spark:'<path d="m11 5 2 6 6 2-6 2-2 6-2-6-6-2 6-2zM18 2v5m-2.5-2.5h5"/>',
  scale:'<path d="M3 6v12M21 6v12M4 12h16m-4-4 4 4-4 4M8 8l-4 4 4 4"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
document.querySelectorAll('dialog a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
  const r=d.getBoundingClientRect();
  if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
}));
let notice;
function note(s){
  $('note').textContent=s;$('note').hidden=false;clearTimeout(notice);notice=setTimeout(()=>$('note').hidden=true,2600);
}
function closeMenus(){
  $('rateMenu').hidden=$('layerMenu').hidden=true;$('layers').classList.remove('active');
}
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.popup,#layers,#rate'))closeMenus();
});
const dateFormat=new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const stamp=new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const zoneName=d=>{
  const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;
  return ({'Asia/Jakarta':'WIB','Asia/Pontianak':'WIB','Asia/Makassar':'WITA','Asia/Jayapura':'WIT'})[tz]||('UTC'+(d.getTimezoneOffset()<=0?'+':'')+(-d.getTimezoneOffset()/60));
};
const pad=x=>String(x).padStart(2,'0');
let lastSecond=NaN,lastFacts=0;
function clock(){
  const d=new Date(sim);
  $('hours').textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(pad).join(':');
  $('zone').textContent=zoneName(d);$('today').textContent=dateFormat.format(d);
}
const rates=[-31557600,-2592000,-604800,-86400,-3600,-60,-1,1,60,3600,86400,604800,2592000,31557600];
const rateName=n=>({1:'1×',60:'1 menit/dtk',3600:'1 jam/dtk',86400:'1 hari/dtk',604800:'7 hari/dtk',2592000:'30 hari/dtk',31557600:'1 tahun/dtk'})[Math.abs(n)];
const compactRate=n=>(n<0?'−':'')+(Math.abs(n)===60?'60×':rateName(n));
function syncPlayback(){
  $('modeText').textContent=live?'WAKTU NYATA':paused?'DIJEDA':speed<0?'SIMULASI MUNDUR':'SIMULASI';
  $('mode').classList.toggle('sim',!live);
  $('play').innerHTML='<i>'+icon(paused?'play':'pause')+'</i>';
  $('play').title=(paused?'Putar':'Jeda')+' (Spasi)';$('play').setAttribute('aria-label',paused?'Putar':'Jeda');
  $('rate').firstElementChild.textContent=compactRate(speed);
  $('rate').title=(speed<0?'Mundur ':'')+rateName(speed);
  $('slower').disabled=speed===rates[0];$('faster').disabled=speed===rates[rates.length-1];
  Array.from($('speeds').children).forEach((b,i)=>b.classList.toggle('active',rates[i]===speed));
  clock();lastSecond=NaN;dirty=true;
}
let lastTick=performance.now();
function setRate(n){
  lastTick=performance.now();speed=n;paused=live=false;syncPlayback();closeMenus();
}
for(const n of rates){
  const b=document.createElement('button');b.innerText=(n<0?'−':'+')+rateName(n);
  b.onclick=()=>setRate(n);$('speeds').appendChild(b);
}
function setTime(ms,isLive=false){
  sim=clamp(ms,START,END);live=isLive&&sim===ms;paused=!live;speed=1;lastTick=performance.now();
  syncPlayback();closeMenus();
}
function backNow(){
  tracked='';if(mode==='galaxy'){galaxyRunning=false;galaxyProgress=0;syncTrip()}
  setTime(Date.now(),true);
}
$('play').onclick=()=>{lastTick=performance.now();paused=!paused;live=false;syncPlayback()};
$('slower').onclick=()=>setRate(rates[Math.max(0,rates.indexOf(speed)-1)]);
$('faster').onclick=()=>setRate(rates[Math.min(rates.length-1,rates.indexOf(speed)+1)]);
$('rate').onclick=()=>{const open=$('rateMenu').hidden;closeMenus();$('rateMenu').hidden=!open};
$('now').onclick=backNow;
function localISO(ms){return new Date(ms-new Date(ms).getTimezoneOffset()*60000).toISOString().slice(0,19)}
$('clock').onclick=$('calendar').onclick=()=>{
  const input=$('dateInput');input.value=localISO(sim);input.min=localISO(START);input.max=localISO(END);
  $('timeLabel').textContent='Tanggal dan waktu lokal ('+zoneName(new Date(sim))+')';
  $('dateBox').showModal();
};
$('chooseTime').onsubmit=e=>{
  e.preventDefault();const ms=new Date($('dateInput').value).getTime();if(!Number.isFinite(ms))return;
  setTime(ms);$('dateBox').close();
};
$('toLive').onclick=()=>{backNow();$('dateBox').close()};
$('info').onclick=()=>$('about').showModal();
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{note('Layar penuh tidak tersedia di peramban ini.')}
};
document.addEventListener('fullscreenchange',()=>{
  const big=!!document.fullscreenElement;
  $('full').firstChild.innerHTML=icon(big?'shrink':'expand');$('full').title=big?'Keluar layar penuh':'Layar penuh';
});
if(!document.fullscreenEnabled)$('full').hidden=true;
function resetCamera(){
  if(mode==='dome')chooseSky(null);
  goal=mode==='dome'?domeCam():mode==='solar'?solarCam():galaxyCam();spin=latitude=0;detailZoom=1;moonPitch=.57;moonAzimuth=-.25;dirty=true;
}
function updateLayers(){
  document.querySelectorAll('.solarOnly').forEach(el=>el.hidden=mode!=='solar');
  if(mode==='dome'){
    $('scaleNote').textContent='Mode planetarium memperlihatkan bintang sepanjang hari. Aktifkan ikon Matahari untuk melihat efek cahaya siang.';
    return;
  }
  $('scaleNote').textContent=mode==='galaxy'?'Sebaran bintang dan debu adalah ilustrasi Bima Sakti.':opts.scale?'Jarak proporsional. Ukuran benda diperbesar. Gunakan daftar objek untuk mencari planet yang bertumpuk.':'Jarak dipadatkan dan ukuran objek diperbesar agar mudah dilihat.';
}
$('layers').onclick=()=>{
  const open=$('layerMenu').hidden;closeMenus();$('layerMenu').hidden=!open;$('layers').classList.toggle('active',open);
};
for(const k of Object.keys(opts)){
  $(k).checked=opts[k];
  $(k).onchange=()=>{
    opts[k]=$(k).checked;dirty=true;
    if(k==='dust')background();
    if(k==='scale'){resetCamera();updateLayers()}
  };
}
function zoomBy(f){
  if(mode==='meteor')return;
  if(mode==='dome')goal.zoom=clamp(goal.zoom*f,.60,22);
  else if(focus)detailZoom=clamp(detailZoom*f,.4,2.6);
  else goal.zoom=clamp(goal.zoom*f,.32,mode==='galaxy'?3.2:opts.scale?70:5.2);
  dirty=true;
}
$('zoomIn').onclick=()=>zoomBy(1.25);$('zoomOut').onclick=()=>zoomBy(.8);$('home').onclick=resetCamera;
function toMode(next){
  $('dome').setAttribute('aria-pressed',next==='dome');
  $('search').title=next==='dome'?'Cari bintang, rasi, atau planet (/)':'Cari objek (/)';
  exitDetail();closeMenus();hover=null;galaxyRunning=false;galaxyProgress=0;
  if(mode!==next){mode=next;resetCamera();cam={...goal}}
  else resetCamera();
  $('viewer').dataset.mode=mode;$('meteor').setAttribute('aria-pressed',mode==='meteor');
  $('meteorPanel').hidden=mode!=='meteor';
  if(mode==='meteor'){
    if(paused)backNow();radiant=narrow?[.39,.32]:[.38,.37];
    $('meteorPanel').classList.toggle('folded',narrow);chooseShower(showerIndex);
    $('sceneHint').hidden=false;$('sceneHint').textContent='Klik langit untuk menambah meteor · Seret untuk memindahkan titik radian';
  }
  if(mode==='galaxy')syncTrip();
  $('solar').setAttribute('aria-pressed',mode==='solar');$('galaxy').setAttribute('aria-pressed',mode==='galaxy');
  $('galaxyCaption').hidden=mode!=='galaxy';updateLayers();dirty=true;
}
$('solar').onclick=()=>toMode('solar');$('galaxy').onclick=()=>toMode('galaxy');
$('meteor').onclick=()=>toMode('meteor');
$('sunMotion').onclick=()=>showObject('Sun','motion');
$('galacticTrip').onclick=()=>{
  if(galaxyRunning){galaxyRunning=false;syncTrip();dirty=true}else startTrip();
};
for(const [i,s] of showers.entries())element($('showers'),'button',s[0]).onclick=()=>chooseShower(i);
$('collapseSky').onclick=()=>$('meteorPanel').classList.toggle('folded');
$('density').oninput=()=>$('amount').textContent=$('density').value+' / 10';$('density').oninput();
$('burst').onclick=()=>{if(paused)$('play').click();burst(36)};
let catalogReady=false;
let category='Semua';
function filterCategory(name){
  category=name;
  for(const b of $('categories').children)b.setAttribute('aria-pressed',b.innerText===name);
  $('query').oninput();$('results').scrollTop=0;
}
for(const cat of ['Semua','Planet','Bulan','Komet','Lainnya'])element($('categories'),'button',cat).onclick=()=>filterCategory(cat);
function makeCatalog(){
  if(!mapsReady||catalogReady)return;
  for(const o of catalog){
    const b=document.createElement('button'),c=surface(224,144),g=c.getContext('2d');
    drawBody(g,o,112,73,o.id==='Saturn'?42:o.id==='Sun'?38:51,-2.57,0,false,true);
    b.append(c,document.createTextNode(o.name));
    const hint=o.parent?bodies[o.parent].name:o.code||o.kind;
    element(b,'span',hint);
    b.dataset.group=o.parent?'Bulan':o.comet?'Komet':o.profile?'Planet':'Lainnya';
    b.dataset.search=[o.id,o.name,o.kind,hint,o.id==='Rosetta'?'churyumov gerasimenko':'',b.dataset.group].join(' ').toLowerCase();
    b.onclick=()=>{$('catalog').close();showObject(o.id)};
    $('results').append(b);
  }
  catalogReady=true;
  $('query').oninput();
}
$('query').oninput=()=>{
  const text=$('query').value.trim().toLowerCase();
  let n=0;
  for(const b of $('results').children){b.hidden=(category!=='Semua'&&b.dataset.group!==category)||!b.dataset.search.includes(text);if(!b.hidden)n++}
  $('empty').hidden=n>0;
};
$('query').onkeydown=e=>{
  if(e.key==='Enter'){
    e.preventDefault();e.stopPropagation();
    $('results').querySelector('button:not([hidden])')?.click();
  }
};
function openCatalog(find){
  if(mode==='dome'&&find)return openSkyFinder();
  makeCatalog();$('query').value='';$('catalog').showModal();filterCategory('Semua');
  if(find)$('query').focus();
}
$('search').onclick=()=>openCatalog(true);$('objects').onclick=()=>openCatalog(false);
function exitDetail(){
  focus=null;detailTab='main';$('sceneHint').hidden=true;$('details').hidden=true;$('layers').hidden=false;$('viewer').classList.remove('focused');
  dirty=true;
}
$('closeDetail').onclick=exitDetail;
function hit(x,y){
  let id=null,d=Infinity;
  for(const t of targets){
    const dx=x-t.x,dy=y-t.y,l=Math.hypot(dx,dy);
    if(t.r?l<=t.r:Math.abs(dx)<t.w/2&&Math.abs(dy)<t.h/2){
      if(l<d){id=t.id;d=l}
    }
  }
  return id;
}
function drag(dx,dy){
  if(mode==='dome'){
    following=false;
    const f=Math.max(H*.76,W*.405)*cam.zoom;
    cam.yaw=goal.yaw=cam.yaw-dx/(f*Math.max(.19,Math.cos(cam.pitch)));
    const minPitch=skyOpts.ground&&!(picked&&toLocal(picked.vec)[2]<.13)?-.1/cam.zoom:-PI/2+.001;
    cam.pitch=goal.pitch=clamp(cam.pitch+dy/f,minPitch,PI/2-.001);
  }
  else if(mode==='meteor'){radiant=[clamp(radiant[0]+dx/W,.1,.87),clamp(radiant[1]+dy/H,.14,.65)]}
  else if(focus&&detailTab==='moons'){moonAzimuth+=dx*.006;moonPitch=clamp(moonPitch+dy*.006,.1,1.52)}
  else if(focus){spin-=dx/Math.min(W,760)*.82;latitude=clamp(latitude+dy*.005,-1.38,1.38)}
  else{
    goal.yaw+=dx*.006;goal.pitch=clamp(goal.pitch+dy*.004,mode==='solar'&&gpu?-1.56:.08,1.56);
    cam.yaw=goal.yaw;cam.pitch=goal.pitch;
  }
  dirty=true;
}
const touches=new Map();
let moved=false,downX,downY;
scene.onpointerdown=e=>{
  if(e.button!==0)return;
  scene.setPointerCapture(e.pointerId);downX=e.clientX;downY=e.clientY;
  touches.set(e.pointerId,[downX,downY]);moved=touches.size>1;scene.style.cursor='grabbing';
};
scene.onpointermove=e=>{
  const x=e.clientX,y=e.clientY,last=touches.get(e.pointerId);
  if(!last){
    const id=hit(x,y);if(hover!==id){hover=id;dirty=true}
    scene.style.cursor=mode==='meteor'?'crosshair':id?'pointer':'grab';return;
  }
  if(touches.size===2){
    const [u,v]=[...touches].find(([k])=>k!==e.pointerId)[1];
    zoomBy(Math.hypot(x-u,y-v)/Math.max(1,Math.hypot(last[0]-u,last[1]-v)));moved=true;
  }else if(moved||Math.hypot(x-downX,y-downY)>4){moved=true;hover=null;drag(x-last[0],y-last[1])}
  touches.set(e.pointerId,[x,y]);
};
scene.onpointerup=e=>{
  if(!moved&&touches.has(e.pointerId)){
    interact(e.clientX,e.clientY);
  }
  touches.delete(e.pointerId);scene.style.cursor='grab';
};
scene.onpointercancel=e=>touches.delete(e.pointerId);
scene.onpointerleave=()=>{hover=null;dirty=true};
scene.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY,-350,350)*.00145))},{passive:false});
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.target.matches('input')||e.metaKey||e.altKey||e.ctrlKey)return;
  switch(e.key){
    case 'Escape':if(!$('rateMenu').hidden||!$('layerMenu').hidden)closeMenus();else if(mode==='dome')chooseSky(null);else if(focus?.parent)showObject(focus.parent,'moons');else if(mode!=='solar')toMode('solar');else exitDetail();break;
    case 'g':case 'G':if(mode==='dome')$('skyGrid').click();break;
    case 'c':case 'C':if(mode==='dome')$('figures').click();break;
    case 'a':case 'A':if(mode==='dome')$('daylight').click();break;
    case '/':e.preventDefault();openCatalog(true);break;
    case 'r': case 'R':resetCamera();break;
    case ' ':if(e.target.matches('button:focus-visible,input'))return;e.preventDefault();$('play').click();break;
    case 'ArrowLeft':drag(-26,0);break;
    case 'ArrowRight':drag(26,0);break;
    case 'ArrowUp':drag(0,28);break;
    case 'ArrowDown':drag(0,-28);break;
    case '+':case '=':zoomBy(1.2);break;
    case '-':zoomBy(1/1.2);break;
  }
});
// Pengamatan terbaru selalu memakai waktu dari NOAA, terpisah dari jam simulasi.
const NOAA='https://services.swpc.noaa.gov/';
let windRows=[],kpRows=[],busy=false,failed=false;
function parseRows(json,field,max){
  if(!Array.isArray(json))return [];
  return json.map(row=>({ms:Date.parse(/Z$|[+-]\d\d:\d\d$/.test(row.time_tag)?row.time_tag:row.time_tag+'Z'),v:row[field]}))
    .filter(p=>Number.isFinite(p.ms)&&Number.isFinite(p.v)&&p.v>=0&&p.v<=max&&p.ms<Date.now()+600000)
    .sort((a,b)=>a.ms-b.ms);
}
function showWeather(){
  const wind=windRows.at(-1),kp=kpRows.at(-1);
  const stale=p=>p&&Date.now()-p.ms>15*60000;
  const tag=p=>p?stamp.format(new Date(p.ms))+' '+zoneName(new Date(p.ms))+(stale(p)?' · Data lama':''):'Belum ada pengamatan';
  $('wind').textContent=wind?number(wind.v)+' km/s'+(stale(wind)?' · lama':''):busy?'Memuat…':'Tidak tersedia';
  if(!wind&&kp){
    $('weather').querySelector('small').textContent='Geomagnetik';
    $('wind').textContent='Kp '+number(kp.v,2)+(stale(kp)?' · lama':'');
    $('weather').firstElementChild.innerHTML=icon('pulse');
  }else{
    $('weather').querySelector('small').textContent='Angin surya';
    $('weather').firstElementChild.innerHTML=icon('wind');
  }
  $('speedValue').textContent=wind?number(wind.v)+' km/s':'—';$('speedDate').textContent=tag(wind);
  $('kpValue').textContent=kp?number(kp.v,2)+' / 9':'—';$('kpDate').textContent=tag(kp);
  $('net').textContent=busy?'Menghubungi NOAA…':failed?'Sebagian data gagal dimuat. Pengamatan terakhir dipertahankan bila tersedia. Mencoba lagi setiap menit.':'Diperiksa setiap menit. Pengukuran dapat terlambat beberapa menit.';
  $('retry').disabled=busy;
  if(kpRows.length>1){
    const samples=kpRows.filter(p=>p.ms>=kp.ms-60*60000);
    const path=samples.map((p,i)=>(i?'L':'M')+(360-(kp.ms-p.ms)/10000)+' '+(62-6.6*p.v)).join(' ');
    $('kpChart').innerHTML='<svg viewBox="0 0 360 65" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2H360 M0 32H360 M0 62H360" stroke="#ffffff1f"/><path d="'+path+'" stroke="#b7a7ff" fill="none" stroke-width="2"/></svg>Estimasi Kp selama satu jam hingga pengukuran terakhir';
  }
}
async function pull(url,field,max){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),10500);
  try{
    const r=await fetch(NOAA+url,{credentials:'omit',signal:abort.signal,referrerPolicy:'no-referrer'});
    if(!r.ok)throw Error(r.status);
    const d=parseRows(await r.json(),field,max);
    if(!d.length)throw Error('Data kosong');return d;
  }finally{clearTimeout(timer)}
}
async function loadFeed(url,field,max,save){
  for(let attempt=0;attempt<3;attempt++){
    if(attempt)await new Promise(next=>setTimeout(next,700*attempt));
    try{
      const data=await pull(url,field,max);
      save(data);showWeather();return true;
    }catch{if(navigator.onLine===false)break}
  }
  return false;
}
async function weather(){
  if(busy||document.hidden)return;
  busy=true;showWeather();
  const [v,k]=await Promise.all([
    loadFeed('products/summary/solar-wind-speed.json','proton_speed',10000,data=>windRows=data),
    loadFeed('json/planetary_k_index_1m.json','estimated_kp',9,data=>kpRows=data)
  ]);
  failed=!(v&&k);busy=false;showWeather();
}
$('retry').onclick=weather;$('weather').onclick=()=>{showWeather();$('conditions').showModal()};
let lastRender=-100;
function frame(t){
  const dt=Math.max(0,t-lastTick);lastTick=t;
  tickScene(dt);
  if(live)sim=Date.now();
  else if(!paused)sim+=dt*speed;
  if(sim>END||sim<START){setTime(clamp(sim,START,END));note('Batas waktu simulasi tercapai.')}
  const sec=Math.floor(sim/1000);
  if(lastSecond!==sec){
    lastSecond=sec;clock();updatePositions(sim);dirty=true;
    if(focus&&(t-lastFacts>125||paused)){showFacts();lastFacts=t}
  }
  if(mode==='dome'&&picked&&following){placeSky(sim);skyAim(picked)}
  if(flyingUntil&&mode==='solar'){
    dirty=true;
    if(t>=flyingUntil)flyingUntil=0;
  }
  for(const k of ['zoom','yaw','pitch']){
    const d=goal[k]-cam[k];
    if(d!==0){
      cam[k]=Math.abs(d)<.0004?goal[k]:cam[k]+d*(1-Math.exp(-dt/62));dirty=true;
    }
  }
  if(dirty||(!paused&&mode==='solar'&&(!focus||focus.id==='Sun')&&t-lastRender>80)){
    draw(paused?0:t);lastRender=t;dirty=false;
  }
  requestAnimationFrame(frame);
}
window.addEventListener('resize',resize);
window.addEventListener('online',weather);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){dirty=true;weather()}});
syncPlayback();resize();updatePositions(sim);
loadTextures().then(()=>{
  $('loading').hidden=true;makeCatalog();dirty=true;
  if(focus)selectTab(detailTab);
}).catch(error=>{console.error(error);$('loading').textContent='Tekstur gagal dimuat. Buka ulang berkas Orbita.'});
document.fonts.ready.then(()=>dirty=true);
requestAnimationFrame(frame);weather();setInterval(weather,60000);
