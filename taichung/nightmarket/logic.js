'use strict';
const dayFull=[tr("Semua"),tr("Senin"),tr("Selasa"),tr("Rabu"),tr("Kamis"),tr("Jumat"),tr("Sabtu"),tr("Minggu")];
const shortDay=[tr("Semua"),tr("Sen"),tr("Sel"),tr("Rab"),tr("Kam"),tr("Jum"),tr("Sab"),tr("Min")];
const pad=v=>String(v).padStart(2,'0');
function hhmm(n){n=(n+1440)%1440;return pad(Math.floor(n/60))+(language==='id'?'.':':')+pad(n%60)}
function range(a,b){return hhmm(a)+'–'+hhmm(b)}
function fromClock(s){return Number(s.slice(0,2))*60+Number(s.slice(3))}
function taiwanNow(){
 const d=new Date(Date.now()+8*3600*1000);
 return {day:d.getUTCDay()||7,date:d.getUTCDate(),month:d.getUTCMonth(),year:d.getUTCFullYear(),mins:d.getUTCHours()*60+d.getUTCMinutes()};
}
function hours(m,day){
 return range(m.open,m.id=='yi'&&day>=6?1380:m.close)
}
function days(m,full=false){return m.days===all?tr("Setiap hari"):m.days.split('').map(i=>(full?dayFull:shortDay)[i]).join(', ')}
function dist(a,b){
 let r=Math.PI/180,v=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;
 return 12742*Math.asin(Math.min(1,Math.sqrt(v)));
}
function km(n){return n.toFixed(1).replace('.',language==='id'?',':'.')+' km'}
function clean(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/台/g,'臺').replace(/[^a-z0-9\u3400-\u9fff]/g,'')}
function filterList(day,q,faves){
 const term=clean(q);
 return markets.filter(m=>(!day||m.days.includes(String(day)))&&(!faves||faves.includes(m.id))&&(!term||[m.name,m.zh,...m.terms,m.py,m.also,m.area,m.address,...m.food.flat(),...m.near.flat()].some(v=>clean(v).includes(term))));
}
function estimates(m,p){
 const kmLine=dist(p.ll,m.ll), start=fromClock(p.time),deadline=start+p.minutes;
 const drive=p.mode==='driving';
 const guess=kmLine<0.05?0:5*Math.ceil((kmLine*1.35*60/(drive?18:4)+(drive?10:0))/5);
 const ride=p.manual?.[m.id]??guess,arrive=start+ride,returnBy=deadline-(p.round?ride:0);
 let best=null;
 // The date is the civil day of departure. Check both sides of midnight.
 for(let shift=-1;shift<=1;shift++){
  const dow=((p.day+shift+6)%7)+1;
  if(!m.days.includes(String(dow)))continue;
  const a=m.plan[0]+shift*1440,b=m.plan[1]+shift*1440;
  if(b<=start || a>=start+1440) continue;
  const enter=Math.max(a,arrive),leave=Math.min(b,returnBy);
  const left=Math.max(0,leave-enter),waiting=Math.max(0,a-arrive);
  const reason=arrive>=b?tr("Tiba setelah tutup"):returnBy<=arrive?tr("Waktu habis di jalan"):a>=returnBy?tr("Belum buka saat harus pergi"):'';
  const x={m,kmLine,ride,arrive,enter,leave,left,waiting,reason,ok:left>=m.min,custom:p.manual?.[m.id]!=null};
  if(!best||x.left>best.left)best=x;
 }
 return best||{m,kmLine,ride,left:0,ok:false,reason:tr("Di luar jadwal")};
}
function ranked(p){return filterList(p.day,'').map(m=>estimates(m,p)).sort((a,b)=>Number(b.ok)-Number(a.ok)||b.left-a.left||a.kmLine-b.kmLine)}

