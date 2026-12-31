/* Opsional. Node.js 20+ dengan akses internet. Unduh berurutan sesuai kebijakan layanan JPL. */
const fs=require('node:fs'),path=require('node:path');
const astro={ceres:['1;','1 Ceres'],halley:['90000030','1P/Halley'],encke:['90000091','2P/Encke'],swift:['90000985','109P/Swift-Tuttle'],rosetta:['90000703','67P/Churyumov-Gerasimenko'],bary:['10','Sun (10)']};
const targets={Phobos:401,Deimos:402,Mimas:601,Enceladus:602,Tethys:603,Dione:604,Rhea:605,Titan:606,Hyperion:607,Iapetus:608,Phoebe:609,Ariel:701,Umbriel:702,Titania:703,Oberon:704,Miranda:705,Triton:801,Nereid:802,Proteus:808};
for(const [name,code] of Object.entries(targets))astro['moon-'+name]=[String(code),name+' ('+code+')'];
async function fetchStates(id){
  const [command,target]=astro[id],params=new URLSearchParams({
    format:'text',COMMAND:"'"+command+"'",EPHEM_TYPE:'VECTORS',CENTER:"'500@10'",
    START_TIME:"'1949-12-01'",STOP_TIME:"'2101-02-01'",STEP_SIZE:"'10 d'",
    CSV_FORMAT:'YES',VEC_TABLE:'2',OUT_UNITS:'AU-D',TIME_TYPE:'UT',REF_PLANE:'ECLIPTIC',REF_SYSTEM:'ICRF',VEC_CORR:'NONE'
  });
  const moon=id.startsWith('moon-'),sun=id==='bary';
  if(sun){
    params.set('CENTER','500@0');params.set('START_TIME','1937-01-01');params.set('STOP_TIME','2114-01-01');
  }
  if(moon){
    params.set('CENTER','500@'+command[0]+'99');params.set('EPHEM_TYPE','ELEMENTS');params.set('STEP_SIZE','20d');
    params.set('OUT_UNITS','KM-S');params.delete('VEC_TABLE');params.delete('TIME_TYPE');params.delete('VEC_CORR');
  }
  const response=await fetch('https://ssd.jpl.nasa.gov/api/horizons.api?'+params,{signal:AbortSignal.timeout(90000)});
  if(!response.ok)throw Error('HTTP '+response.status);
  const text=await response.text();
  const center=sun?'Solar System Barycenter (0)':moon?({4:'Mars (499)',6:'Saturn (699)',7:'Uranus (799)',8:'Neptune (899)'})[command[0]]:'Sun (10)';
  if(!text.includes('Target body name: '+target)||!text.includes('Center body name: '+center)||!text.includes('Ecliptic of J2000.0')||!text.includes('$$EOE'))throw Error('Periksa target dan format di Horizons');
  const rows=text.split('$$SOE')[1].split('$$EOE')[0].trim().split('\n').map((line,i)=>{
    const [day,date,...fields]=line.split(',');
    const sample=moon?[9,0,2,3,4,7].map(k=>fields[k]):fields.slice(0,6);
    const row=sample.map((x,k)=>moon?+Number(x).toFixed([3,9,6,6,6,6][k]):+Number(x).toPrecision(13));
    if(Number(day)!==(sun?2428534.5:2433251.5)+(moon?20:10)*i||row.length!==6||row.some(x=>!Number.isFinite(x))||sample.some(x=>!x.trim()))throw Error('Sampel tidak valid pada indeks '+i);
    return row;
  });
  if(rows.length!==(sun?6465:moon?2761:5522))throw Error('Tabel tidak lengkap');
  return JSON.stringify(rows);
}
(async()=>{
  const result={};
  for(const id of Object.keys(astro)){console.log('Mengunduh',id);result[id]=await fetchStates(id)}
  for(const id of Object.keys(astro))fs.writeFileSync(path.join(__dirname,'data',id+'.json'),result[id]);
  console.log('Tabel diperbarui. Jalankan node test.cjs lalu node build.cjs.');
})().catch(e=>{console.error(e);process.exitCode=1});
