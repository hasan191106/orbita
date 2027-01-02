// Kontrol pengamat. Titik pengamatan hanya disimpan di memori tab ini.
const cities=[
  ['Jakarta',-6.2,106.82],['Bandung',-6.92,107.62],['Denpasar',-8.65,115.22],['Jayapura',-2.53,140.72],
  ['Makassar',-5.15,119.43],['Manado',1.49,124.84],['Medan',3.59,98.67],['Padang',-.95,100.35],
  ['Palembang',-2.98,104.76],['Pontianak',-.03,109.34],['Semarang',-6.99,110.42],['Surabaya',-7.25,112.75],
  ['Yogyakarta',-7.8,110.37],['London',51.51,-.13],['Makkah',21.42,39.83],['New York',40.71,-74.01],
  ['Sydney',-33.87,151.21],['Tokyo',35.68,139.69]
];
for(const [i,[city]] of cities.entries())$('cities').add(new Option(city,i));
$('cities').add(new Option('Koordinat khusus','-1'));
function fillCoords(lat,lon){
  $('observerLat').value=lat;$('observerLon').value=lon;
}
$('cities').onchange=()=>{
  const city=cities[+$('cities').value];if(city)fillCoords(city[1],city[2]);
};
$('observerLat').oninput=$('observerLon').oninput=()=>$('cities').value='-1';
$('locationBtn').onclick=()=>{
  $('cities').value=String(cities.findIndex(c=>c[0]===site.name));
  fillCoords(site.lat,site.lon);$('gpsStatus').textContent='';$('locationBox').showModal();
};
$('locationForm').onsubmit=e=>{
  e.preventDefault();
  site.lat=+$('observerLat').value;site.lon=+$('observerLon').value;site.name=cities[+$('cities').value]?.[0]||'Lokasi khusus';
  $('locationBtn').querySelector('span').textContent=site.name;
  $('locationBox').close();placeSky(sim);
  if(!picked){goal=domeCam();cam={...goal}}
  dirty=true;
};
let geoAttempt=0;
$('locationBox').onclose=()=>geoAttempt++;
$('gps').onclick=()=>{
  const attempt=++geoAttempt;
  function fail(){if(attempt===geoAttempt)$('gpsStatus').textContent='Lokasi tidak tersedia. Pilih kota atau isi koordinat secara manual.'}
  if(!navigator.geolocation)return fail();
  $('gpsStatus').textContent='Menunggu lokasi dari peramban…';
  navigator.geolocation.getCurrentPosition(p=>{
    if(geoAttempt!==attempt)return;
    $('cities').value='-1';fillCoords(p.coords.latitude.toFixed(4),p.coords.longitude.toFixed(4));
    $('gpsStatus').textContent='Posisi ditemukan. Tekan Terapkan untuk menggunakannya.';
  },fail,{timeout:10000});
};
$('dome').onclick=()=>toMode('dome');
for(const [key,yes,no] of [
  ['figures','Garis rasi aktif','Garis rasi disembunyikan'],
  ['skyGrid','Kisi azimut dan ketinggian aktif','Kisi disembunyikan'],
  ['daylight','Simulasi cahaya siang aktif','Mode planetarium · Bintang terlihat sepanjang hari']
]){
  $(key).onclick=()=>{
    skyOpts[key]=!skyOpts[key];$(key).setAttribute('aria-pressed',skyOpts[key]);
    if(key==='figures'&&!skyOpts.figures&&picked?.paths)chooseSky(null);
    note(skyOpts[key]?yes:no);dirty=true;
  };
}
$('ground').onchange=()=>{
  skyOpts.ground=$('ground').checked;
  if(skyOpts.ground&&!following&&cam.pitch<0)goal.pitch=.26;
  dirty=true;
};
function chooseSky(obj){
  picked=obj||null;following=!!obj;dirty=true;hover=null;
  $('skyCard').hidden=!obj;
  if(!obj){if(cam.pitch<0&&skyOpts.ground)goal.pitch=.26;return}
  placeSky(sim);skyAim(obj);
  if(obj.paths){goal.zoom=narrow?.8:1.25;skyOpts.figures=true;$('figures').setAttribute('aria-pressed','true')}
  $('celestialType').textContent=obj.type.toUpperCase();
  $('celestialName').textContent=obj.name;
  $('goBody').hidden=!obj.body;
  $('events').hidden=!!obj.paths;
  $('goBody').onclick=()=>showObject(obj.id);
  updateSkyPanel(viewAxes());
}
$('dismissStar').onclick=()=>chooseSky(null);
$('followStar').onclick=()=>{following=!following;if(following)skyAim(picked);dirty=true};
function updateSkyPanel(view){
  const a=bearingOf(view.forward),h=cam.pitch/DEG,angle=2*Math.atan(W*.5/view.focal)/DEG;
  $('bearing').firstElementChild.textContent=cardinal(a)+'  ·  '+number(a,1)+'°';
  $('skyAngle').textContent='Alt '+number(h,1)+'°   ·   FOV '+number(angle,1)+'°';
  $('skyLight').textContent=skyOpts.daylight?'Simulasi siang dan malam':'Mode planetarium';
  if(!picked)return;
  const v=toLocal(picked.vec),alt=altitudeOf(v);
  const details=picked.body?'Mag '+number(picked.mag,1)+' · '+number(picked.distance*AU)+' km':
    picked.paths?'Pola rasi · '+picked.code:picked.id+' · Mag '+number(picked.mag,2)+(picked.code?' · '+picked.code:'');
  $('celestialInfo').textContent=details+(alt<0?' · Di bawah cakrawala':'');
  $('azRead').textContent='Azimut '+number(bearingOf(v),2)+'°';
  $('altRead').textContent='Ketinggian '+number(alt,2)+'°';
  $('followStar').setAttribute('aria-pressed',following);
  $('followStar').lastElementChild.textContent=following?'Mengikuti':'Ikuti';
}
const skyFilters=['Semua','Bintang','Rasi','Tata Surya'];
let skyFilter=0;
for(const [i,title] of skyFilters.entries())element($('skyTabs'),'button',title).onclick=()=>{skyFilter=i;listSky()};
function listSky(){
  placeSky(sim);
  const input=$('skyQuery').value.trim().toLowerCase().replace(/\s/g,'');
  for(const [i,b] of Array.from($('skyTabs').children).entries())b.setAttribute('aria-pressed',i===skyFilter);
  const collection=[celestial,starList,constellations,wanderers][skyFilter],list=$('skyRows');
  const entries=[];
  for(const o of collection){
    if(input&&![o.name,o.id,o.code,o.id==='HIP 71683'?'Alpha Centauri':''].some(s=>s&&s.toLowerCase().replace(/\s/g,'').includes(input)))continue;
    if(skyFilter===0&&!input&&!o.paths&&!o.body&&!o.named)continue;
    const v=toLocal(o.vec),h=altitudeOf(v);
    const rank=input?(o.name.toLowerCase().replace(/\s/g,'')===input?-20:0):(h<0?15:0)+(o.paths?1:o.body?-5:o.mag);
    entries.push({o,v,h,rank});
  }
  entries.sort((x,y)=>x.rank-y.rank||y.h-x.h);
  list.replaceChildren();list.scrollTop=0;
  if(!entries.length)element(list,'p','Tidak ada hasil di kategori ini.');
  for(const {o,v,h} of entries.slice(0,90)){
    const b=element(list,'button');
    element(b,'i').innerHTML=icon(o.paths?'stars':o.body?'orbit':'spark');b.firstChild.style.color=o.color;
    const name=element(b,'span',o.name);element(name,'small',o.type+(o.named?' · '+o.id:''));
    const loc=element(b,'span',number(h,1)+'°');element(loc,'small',h<0?'Di bawah horizon':cardinal(bearingOf(v)));
    b.onclick=()=>{$('skyFinder').close();chooseSky(o)};
  }
  if(entries.length>90)element(list,'p','Menampilkan 90 dari '+number(entries.length)+' hasil. Ketik nama atau nomor HIP untuk mempersempit pencarian.');
}
$('skyQuery').oninput=listSky;
$('skyQuery').onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();$('skyRows').querySelector('button')?.click()}
};
function openSkyFinder(){
  $('skyQuery').value='';skyFilter=0;listSky();$('skyFinder').showModal();$('skyQuery').focus();
}
$('skyFind').onclick=openSkyFinder;
$('events').onclick=()=>{
  const o=picked,start=sim;
  $('eventName').textContent=o.name;
  $('eventSite').textContent=site.name+' · '+stamp.format(new Date(start))+' '+zoneName(new Date(start));
  const list=$('eventList');list.replaceChildren();
  const events=horizonTimes(o,start);
  if(!events.length)element(list,'p','Tidak ada persilangan cakrawala dalam rentang ini.');
  for(const {time,rising} of events){
    const b=element(list,'button',null,'action');
    element(b,'i').innerHTML=icon(rising?'up':'down');
    element(b,'span',rising?'Terbit':'Terbenam');
    element(b,'strong',stamp.format(new Date(time))+' '+zoneName(new Date(time)));
    b.onclick=()=>{
      $('eventBox').close();setTime(time);chooseSky(o);
      goal.zoom=1;note('Waktu dijeda di cakrawala · Tekan Sekarang untuk kembali');
    };
  }
  $('eventBox').showModal();
};
toMode('dome');
