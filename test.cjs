/* node test.cjs */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const JPL=Object.fromEntries(fs.readdirSync(path.join(__dirname,'data')).map(f=>[f.slice(0,-5),JSON.parse(read('data/'+f))]));
const ctx=vm.createContext({console,assert,JPL,ref:JSON.parse(read('checks.json'))});
vm.runInContext(read('vendor/astronomy.js'),ctx);
vm.runInContext(read('astro.js'),ctx);
vm.runInContext(read('worlds.js'),ctx);
vm.runInContext(`
assert.equal(catalog.length,38);assert.equal(catalog.filter(o=>o.parent).length,24);
for(const id of ['Ceres','Halley','Swift','Rosetta','Encke']){
  const rows=JPL[id.toLowerCase()];
  assert.equal(rows.length,5522);
  for(let i=0;i<rows.length-1;i+=13){
    const state=sampleJPL(id,EPOCH+i*DAY*10);
    assert(norm(add(state.p,mul(rows[i].slice(0,3),-1)))<1e-10);
    assert(norm(add(state.v,mul(rows[i].slice(3),-1)))<1e-10);
  }
}
for(let ms of [START,Date.UTC(1986,1,9),Date.UTC(2026,11,31),Date.UTC(2061,6,28),END]){
  updatePositions(ms);
  assert(bodies.Moon.distance*AU>350000&&bodies.Moon.distance*AU<410000);
  assert(bodies.Earth.distance>.98&&bodies.Earth.distance<1.02);
  assert(bodies.Earth.speed>29&&bodies.Earth.speed<31);
  if(ms===Date.UTC(2061,6,28))assert(bodies.Halley.distance<.61);
  for(const o of catalog){
    assert(facts(o,ms).every(row=>!String(row[1]).includes('NaN')));
    if(o.id!=='Sun'){
      assert(o.speed>0);
      if(o.parent)assert(o.distance*AU>.2*o.axis&&o.distance*AU<1.9*o.axis);
      else for(let scale of [true,false])assert(orbit(o,scale).flat().every(Number.isFinite));
    }
  }
  console.log(new Date(ms).toISOString(),'Bumi',bodies.Earth.distance.toFixed(7),'SA, Bulan',Math.round(bodies.Moon.distance*AU),'km, Halley',bodies.Halley.distance.toFixed(5),'SA');
}
// Satu titik pembanding terpisah dari JPL Horizons. Earth (399), 500@10, UT, ECLIPTIC J2000.
updatePositions(Date.UTC(2026,11,31));
const reference=[-.1525905237092781,.9714441679857461,-.00005782174217941056];
const error=norm(add(bodies.Earth.p,mul(reference,-1)))*AU;
assert(error<1000);
console.log('Selisih vektor Bumi terhadap JPL untuk sampel tunggal (km)',Math.round(error));
for(const [id,key] of Object.entries({10:'Sun',401:'Phobos',606:'Titan',705:'Miranda',801:'Triton',802:'Nereid'})){
  const o=bodies[key],r=mul(o.bary||o.p,AU),err=norm(add(r,mul(ref[id].slice(0,3),-1)));
  console.log(o.name,'selisih vektor posisi (km)',err.toFixed(3));
  assert(err/norm(r)<.003);
}
for(const [id,rows] of Object.entries(JPL)){
  if(id.startsWith('moon-'))assert.equal(rows.length,2761);
  if(id==='bary')assert.equal(rows.length,6465);
  assert(rows.every(row=>row.length===6&&row.every(Number.isFinite)));
}
console.log('OK');
`,ctx);
ctx.SKYDATA=JSON.parse(read('vendor/sky.json'));
vm.runInContext(read('dome.js'),ctx);
vm.runInContext(`
assert.equal(starList.length,5044);
assert.equal(new Set(constellations.map(c=>c.code)).size,88);
assert.equal(skyIndex.size,celestial.length);
let count=0;
for(const [lat,lon] of [[-6.2,106.82],[0,0],[51.51,-.13],[-33.87,151.21],[76,15]]){
  Object.assign(site,{lat,lon});
  const obs=new A.Observer(lat,lon,0);
  for(const ms of [START,Date.UTC(2026,11,31,13),END]){
    placeSky(ms);
    const time=new Date(ms);
    for(const o of wanderers){
      const eq=A.Equator(o.id,time,obs,true,true);
      const hz=A.Horizon(time,obs,eq.ra,eq.dec),p=toLocal(o.vec);
      assert(Math.abs(bearingOf(p)-hz.azimuth)<1e-6);
      assert(Math.abs(altitudeOf(p)-hz.altitude)<1e-6);
      count++;
    }
    for(const s of starList.slice(0,100)){
      assert(norm(add(s.vec,mul(toEquatorial(toLocal(s.vec)),-1)))<1e-9);
    }
  }
}
Object.assign(site,{lat:-6.2,lon:106.82});
for(const obj of [skyIndex.get('Sun'),skyIndex.get('HIP 32349')]){
  const events=horizonTimes(obj,Date.UTC(2026,11,31,13));
  assert.equal(events.length,2);
  for(const event of events){
    placeSky(event.time);
    assert(Math.abs(altitudeOf(toLocal(obj.vec)))<.002);
  }
}
console.log(count,'posisi horizontal cocok, 88 rasi dan 5.044 bintang tersedia, jadwal lintasan OK');
`,ctx);
