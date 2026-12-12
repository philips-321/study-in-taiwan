
'use strict';
const topNav=$('nav'),sidebar=$('#sidebar'),resultEl=$('#results'),search=$('#search'),detail=$('#detail'),compareEl=$('#compare'),modal=$('#modal'),body=document.body;
$$('[data-icon]').forEach(x=>x.outerHTML=I(x.dataset.icon));
const init=taiwanNow();
let view='explore',day=0,focusMarket=null,favorites=[],olderFocus,olderScroll=0,originName=tr("Stasiun Taichung"),toastTimer,gpsId=0;
let params={day:init.day,ll:departure,time:'18:00',round:true,minutes:120,mode:'driving',manual:{}};
const pic=m=>'img/'+m.id+(m.id==='daya'?'.webp':'.jpg');
const get=id=>markets.find(m=>m.id===id);
const saved=m=>favorites.includes(m.id);
try{let old=JSON.parse(localStorage.getItem('night-faves')||'[]'); if(Array.isArray(old))favorites=old.filter(id=>get(id));}catch{}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),3200)}
function timeTick(){
 const now=taiwanNow();
 $('#time').textContent=hhmm(now.mins);
 $('#date').textContent=new Intl.DateTimeFormat(language==='id'?'id-ID':language==='en'?'en-GB':'zh-TW',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Taipei'}).format(new Date());
}
function markFav(m){
 return `<button class="save iconbtn ${saved(m)?'filled':''}" title="${saved(m)?tr("Hapus dari tersimpan"):tr("Simpan pasar")}" aria-pressed="${saved(m)}" aria-label="${saved(m)?tr("Hapus"):tr("Simpan")} ${m.name}" data-save="${m.id}">${I('Bookmark',21)}</button>`;
}
function badge(){$('#badge').hidden=!favorites.length;$('#badge').textContent=favorites.length}
function save(m){
 favorites=saved(m)?favorites.filter(id=>id!==m.id):[...favorites,m.id];
 let ok=true;try{localStorage.setItem('night-faves',JSON.stringify(favorites))}catch{ok=false}
 $$('[data-save="'+m.id+'"]').forEach(n=>n.outerHTML=markFav(m));
 badge();
 if(view==='saved'&&!focusMarket)render();
 toast(saved(m)?m.name+(ok?tr(" disimpan di perangkat ini."):tr(" disimpan selama sesi ini.")):m.name+tr(" dihapus dari daftar tersimpan."));
}
function flags(m){
 return m.id==='feng'?("<span class=\"official\" title=\""+tr("Jam izin kota. Tiap pedagang memilih waktu berjualan.")+"\">"+tr("Izin kota")+"</span>"):m.uncertain?("<span class=\"warn\" title=\""+tr("Jam perkiraan, periksa catatan di detail pasar")+"\">"+tr("≈ Perkiraan")+"</span>"):'';
}
function makeCard(m){

 return `<div class="card" data-item="${m.id}">
 <button class="cardMain" data-open="${m.id}" aria-label="${tr("Lihat detail ")}${m.name}, ${m.zh}">
 <img src="${pic(m)}" alt="" class="thumb">
 <span class="info">
 <span class="name"><b>${m.name}</b><span lang="zh-Hant">${m.zh}</span></span>
 <span class="meta">${I('MapPin',16)}${m.area}<span class="sep">·</span>${km(dist(params.ll,m.ll))}</span>
 <span class="meta schedule">${I('Clock3',16)}${hours(m,day)}${flags(m)}</span>
 <span class="meta">${I('CalendarDays',16)}${days(m)}</span>
 <span class="meta taste">${I('Utensils',16)}<span>${m.food[0][0]+'<span class="foodZh" lang="zh-Hant"> · '+m.food[0][1]+'</span>'}</span></span>
 </span></button>${markFav(m)}</div>`;
}
function showWeek(){
 const current=view==='compare'?params.day:day;
 $('#week').innerHTML=shortDay.map((s,i)=>i===0&&view==='compare'?'':`<button aria-label="${i?dayFull[i]:tr("Semua hari")}" title="${dayFull[i]}" data-day="${i}" aria-pressed="${current===i}" class="${i===current?'selected':''}">${s}</button>`).join('');
}
function showNav(){
 $$('[data-nav]').forEach(b=>{
  if(b.dataset.nav===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 });
 $('#headline').textContent={explore:tr("Pasar malam Taichung"),compare:tr("Bandingkan pasar"),saved:tr("Pasar tersimpan")}[view];
 body.classList.toggle('comparing',view==='compare');
 $('#searchBar').hidden=$('#resultsHead').hidden=resultEl.hidden=view==='compare';
 compareEl.hidden=view!=='compare';
 $('#clear').hidden=!search.value;
 $('#originText').textContent=originName;
 $('#mobileMap').innerHTML=body.classList.contains('listOnly')?I('Map',16)+tr("Peta"):I('List',16)+tr("Daftar");
 showWeek();badge();
}
function render(refit=true){
 showNav();
 let list;
 if(view==='compare'){
  list=ranked(params).map(o=>o.m);
  displayCompare();
 }else{
  list=filterList(day,search.value,view==='saved'?favorites:null);
  const sort=$('#sort');
  $('#sortText').textContent=sort.selectedOptions[0].textContent;
  if(sort.value==='distance')list.sort((a,b)=>dist(params.ll,a.ll)-dist(params.ll,b.ll));
  if(sort.value==='name')list.sort((a,b)=>a.name.localeCompare(b.name));
  if(sort.value==='early')list.sort((a,b)=>a.open-b.open);
  $('#count').textContent=list.length+tr(" pasar")+(day?tr(" hari ")+dayFull[day]:'');
  const none=view==='saved'&&!favorites.length;
  resultEl.innerHTML=list.length?list.map(makeCard).join('')+`<footer>${tr("Jarak garis lurus dari ")}${originName}${tr(". Jam Taiwan (UTC+8). Ketuk pasar untuk melihat catatan dan sumber.")} <button class="link" data-act="about">${tr("Tentang data")}</button></footer>`:
  `<div class="empty">${I(none?'Bookmark':'Search',34)}<h3>${none?tr("Belum ada pasar tersimpan"):tr("Tidak ada pasar yang cocok")}</h3><p>${none?tr("Ketuk ikon penanda di daftar pasar untuk menyimpannya di perangkat ini."):tr("Coba kata lain atau tampilkan semua hari.")}</p><button class="primary" data-act="${none?'home':'reset'}">${none?tr("Jelajahi pasar"):tr("Atur ulang filter")}</button></div>`;
 }
 syncMarkers(list,focusMarket,params.ll);
 if(refit)fitMap();
}
function setView(v){
 if(focusMarket)closeMarket(false);
 if(view!==v)search.value='';
 if(v==='compare'&&view!=='compare')params.day=day||taiwanNow().day;
 if(view==='compare'&&v!=='compare')day=params.day;
 view=v;cancelPick();collapseMap();
 body.classList.toggle('listOnly',v==='compare');
 render();resultEl.scrollTop=compareEl.scrollTop=0;
}
function links(url,label,cl='source'){
 return `<a href="${url}" class="${cl}" rel="noopener noreferrer" target="_blank">${label}${I('ExternalLink',15)}</a>`;
}
function mapUrl(m,mode='driving'){
 return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(params.ll.join(','))+'&destination='+encodeURIComponent(m.ll.join(','))+'&travelmode='+mode;
}
function openMarket(id,fromMap=false){
 const m=get(id);if(!m)return;
 if(!focusMarket){olderFocus=document.activeElement;olderScroll=view==='compare'?compareEl.scrollTop:resultEl.scrollTop;}
 const requestedDay=view==='compare'?params.day:day;
 if(body.classList.contains('expanded')){collapseMap();cityMap.invalidateSize({animate:false,pan:false})}
 focusMarket=id;
 detail.hidden=false;sidebar.inert=true;body.classList.add('detailOpen');
 const timeNote=m.id==='yi'?tr("Sen–Jum 11.00–22.00 · Sab–Min 11.00–23.00"):hours(m,requestedDay)+(m.close>1440?' (+1)':'');
 const foodOrPoi=(arr,poi=false)=>arr.map(([idn,zh,py])=>`<div class="pair"><b>${idn}</b><span>${language==='zh-Hant'?'':'<span lang="zh-Hant">'+zh+'</span> · '}${py}</span>${poi?links('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('臺中 '+zh),("<span class=\"sr\">"+tr("Cari "))+idn+(tr(" di Google Maps")+"</span>"),'iconbtn'):''}</div>`).join('');
 detail.innerHTML=`<div class="hero"><img alt="${tr("Suasana pasar malam ")}${m.name}${tr(" di Taichung")}" src="${pic(m)}"><button class="circleBack" aria-label="${tr("Kembali ke daftar")}" data-act="back">${I('ChevronLeft',24)}</button>${markFav(m)}</div>
 <div class="detailText"><div class="eyebrow">${I('MapPin',16)}${m.area} · ${km(dist(m.ll,params.ll))}${tr(" dari ")}${originName}</div>
 <h2 id="detailTitle" tabindex="-1">${m.name} <span lang="zh-Hant">${m.zh}</span></h2><p class="py">${m.py}</p>
 <p>${m.intro}</p>
 <div class="actionGrid"><a class="primary" rel="noreferrer noopener" target="_blank" href="${mapUrl(m,params.mode)}">${I('Navigation',17)}Google Maps</a><button class="outline" data-act="compareOne">${I('GitCompareArrows',18)}${tr("Bandingkan")}</button></div>
 <h3>${I('Clock3')}${tr("Jadwal pasar")} ${flags(m)}</h3>
 <b>${days(m,true)}</b><p class="bigHours">${timeNote}</p>
 <div class="note">${m.note}<br><strong>${tr("Rentang perencanaan ")}${range(...m.plan)}.</strong></div>
 <h3>${I('Utensils')}${tr("Jajanan khas")}</h3>${foodOrPoi(m.food)}
 <p class="hint">${tr("Bahan dan minyak goreng bisa berbeda di setiap kios. Untuk tamu Muslim, periksa bahan, alat masak dan sertifikasi halal langsung dengan penjual.")}</p>
 <h3>${I('Bus')}${tr("Cara ke sana")}</h3>
 <button data-act="copy" class="address"><span lang="zh-Hant">臺中市${m.address}</span>${I('Copy',17)}</button>
 <p>${m.transit}</p>
 <div class="routeLinks">${links(mapUrl(m,'transit'),tr("Angkutan umum"),'link')}${links(mapUrl(m,'walking'),tr("Jalan kaki"),'link')}</div>
 <h3>${I('Landmark')}${tr("Wisata sekitar")}</h3>${foodOrPoi(m.near,true)}
 <h3>${I('Users')}${tr("Tips rombongan")}</h3><p>${m.tip}</p>
 <h3>${I('BookOpen')}${tr("Sumber dan foto")}</h3><p class="hint">${tr("Ditinjau 12 Desember 2026. Jam lapak bisa berubah pada hari libur atau saat hujan.")}</p>
 ${m.sources.map(([n,u])=>links(u,n)).join('')}
 ${links(m.photo[1],tr("Foto ")+m.name+' · '+m.photo[0])}${links(m.photo[2],tr("Buka foto asli"))}
 <button class="link methodLink" data-act="about">${tr("Cara membaca data dan catatan sumber")}</button>
 <button class="outline full" data-act="back">${tr("Kembali ke ")}${view==='compare'?tr("perbandingan"):tr("daftar")}</button></div>`;
 detail.scrollTop=0;$('#detailTitle').focus({preventScroll:true});
 setFocus(id);
 if(!narrow())focusOn(m);
}
function closeMarket(refit=true){
 focusMarket=null;detail.hidden=true;sidebar.inert=false;body.classList.remove('detailOpen');
 if(refit){
  render();(view==='compare'?compareEl:resultEl).scrollTop=olderScroll;
  if(olderFocus?.isConnected)olderFocus.focus({preventScroll:true});
 }
}
const howCalc=`<details><summary>${tr("Bagaimana waktu dihitung?")}</summary><p>${tr("Jarak yang ditampilkan adalah garis lurus. Estimasi perjalanan memakai 1,35 kali jarak tersebut. Asumsi mobil atau taksi 18 km/jam dengan tambahan 10 menit untuk naik dan turun. Jalan kaki 4 km/jam. Waktu sekali jalan dibulatkan ke atas per 5 menit.")}</p><p>${tr("Waktu di pasar dihitung dari perkiraan kedatangan atau jam mulai rencana, mana yang lebih akhir, sampai batas kunjungan atau jam tutup rencana, mana yang lebih awal. Untuk pulang pergi, durasi kembali disamakan dengan durasi berangkat.")}</p><p>${tr("Urutan mengutamakan pasar yang memenuhi waktu kunjungan minimum yang kami sarankan, lalu sisa waktu di pasar dan jarak. Lalu lintas dan antrean aktual belum diperhitungkan. Periksa rute dan ubah menit perjalanan jika diperlukan.")}</p></details>`;
function resultCard(r,i){
 const m=r.m;
 return `<div class="compareCard ${r.ok&&i===0?'winner':''}" data-item="${m.id}">
 <button class="compareLink" data-open="${m.id}"><img src="${pic(m)}" alt=""><span><strong>${m.name} <span lang="zh-Hant">${m.zh}</span></strong><small>${km(r.kmLine)} · ${range(...m.plan)}${m.uncertain?tr(" (perkiraan)"):''}</small></span>${I('ChevronRight',19)}</button>
 <div class="verdict ${r.ok?'yes':''}">${r.ok?I('CircleCheck',18):I('CircleAlert',18)}${r.left?r.left+tr(" menit di pasar")+(r.ok?'':tr(" · Waktu singkat")):r.reason}${i===0&&r.ok?("<b>"+tr("Pilihan utama")+"</b>"):''}</div>
 <p>${r.left?tr("Kunjungi ")+range(r.enter,r.leave)+(r.leave>=1440?' (+1)':'')+(r.waiting?tr(" · Tunggu ")+r.waiting+tr(" menit"):'')+'<br>':''}${tr("Saran minimal ")}${m.min}${tr(" menit")} · ${m.food[0][0]}</p>
 <div class="journey"><button class="link" data-ride="${m.id}">${I(params.mode==='walking'?'Footprints':'Car',17)} ${r.custom?'':'±'}${r.ride}${tr(" mnt sekali jalan · Ubah")}</button>${links(mapUrl(m,params.mode),tr("Rute"),'link')}</div></div>`;
}
function displayCompare(){
 compareEl.innerHTML=`<div class="planner">
 <div class="field">${tr("Lokasi awal rombongan")}<button data-act="origin" class="fromField"><span class="blue"></span>${originName}${I('ChevronDown',17)}</button></div>
 <div class="duo"><label class="field">${tr("Berangkat")}<input id="depart" required type="time" value="${params.time}"></label><label class="field">${tr("Waktu tersedia")}<span class="selectWrap"><select id="duration">${[30,45,60,75,90,105,120,150,180,210,240,270,300,360].map(d=>'<option value="'+d+'" '+(params.minutes===d?'selected':'')+'>'+d+(tr(" menit")+"</option>")).join('')}</select>${I('ChevronDown',17)}</span></label></div>
 <div class="duo modes"><button data-mode="driving" aria-pressed="${params.mode==='driving'}">${I('Car',18)}${tr("Mobil / taksi")}</button><button data-mode="walking" aria-pressed="${params.mode==='walking'}">${I('Footprints',18)}${tr("Jalan kaki")}</button></div>
 <label class="check"><input type="checkbox" id="round" ${params.round?'checked':''}>${tr("Termasuk kembali ke titik awal")}</label>
 <p class="hint">${tr("Jam di bawah memakai rentang kunjungan yang disarankan. Waktu tempuh bisa diubah dan tidak mengikuti lalu lintas langsung.")}</p>
 ${howCalc}</div><div id="ranking" aria-live="polite"></div>`;
 drawRanks();
}
function drawRanks(){
 const list=ranked(params),n=list.filter(r=>r.ok).length;
 $('#ranking').innerHTML=`<h3>${n?n+tr(" dari total ")+list.length+tr(" pasar cocok"):tr("Waktu belum cukup")}</h3>${!n?("<p class=\"hint\">"+tr("Coba tambah durasi, ubah jam berangkat atau pilih titik awal yang lebih dekat.")+"</p>"):''}${list.map(resultCard).join('')}`;
}


function showDialog(title,content){
 modal.innerHTML=`<div class="dialogTitle"><h2 id="modalTitle">${title}</h2><button data-act="dismiss" class="iconbtn" aria-label="${tr("Tutup")}">${I('X')}</button></div><div class="dialogText">${content}</div>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
const presets=[[tr("Stasiun Taichung"),'臺中'],[tr("HSR Taichung"),'台中'],[tr("MRT City Hall"),'市政府'],[tr("MRT Wenxin Yinghua"),'文心櫻花'],[tr("Stasiun Daqing"),'大慶'],[tr("MRT Jiushe"),'舊社'],[tr("Stasiun Fengyuan"),'豐原'],[tr("Stasiun Tanzi"),'潭子'],[tr("Stasiun Jingwu"),'精武'],[tr("Stasiun Wuquan"),'五權']];
const marketOrigin=m=>language==='zh-Hant'?m.zh:tr("Pasar ")+m.name;
function locationModal(){
 showDialog(tr("Lokasi awal"),`<p class="hint">${tr("Tentukan lokasi rombongan untuk menghitung jarak dan membandingkan waktu kunjungan.")}</p>
 <button class="choice highlight" data-act="gps">${I('LocateFixed')}${tr("Gunakan lokasi saya")}</button>
 <button class="choice highlight" data-act="pick">${I('MapPinPlus')}${tr("Pilih titik di peta")}</button><p class="hint" role="status" id="gpsStatus"></p>
 <h3>${tr("Stasiun dan halte MRT")}</h3>${presets.map(([n,k],i)=>`<button class="choice" data-pre="${i}">${I('TrainFront')}<span>${n}</span><span lang="zh-Hant">${k==='台中'?'高鐵臺中站':k}</span>${originName===n?I('Check'):''}</button>`).join('')}
 <h3>${tr("Berangkat dari pasar")}</h3>${markets.map(m=>`<button class="choice" data-at="${m.id}">${I('MapPin')}${marketOrigin(m)}<span lang="zh-Hant">${m.zh}</span></button>`).join('')}
 <p class="hint">${tr("Lokasi dipakai di halaman ini saja. Membuka rute Google Maps akan meneruskan titik awal dan tujuan ke Google.")}</p>`);
}
function setOrigin(n,ll){
 params.ll=ll;params.manual={};originName=n;
 modal.close();cancelPick();if(focusMarket)closeMarket(false);render();
 if(view!=='compare')resultEl.scrollTop=0;
 else compareEl.scrollTop=0;
}
function currentGPS(){
 const status=$('#gpsStatus'),id=++gpsId;
 if(!navigator.geolocation){status.textContent=tr("GPS tidak tersedia. Pilih titik pada peta.");return}
 status.textContent=tr("Mencari lokasi…");
 navigator.geolocation.getCurrentPosition(p=>{
  if(!modal.open||gpsId!==id||!status.isConnected)return;
  const ll=[p.coords.latitude,p.coords.longitude];
  if(!mapArea.contains(ll)){status.textContent=tr("Lokasi berada di luar cakupan peta Taichung. Pilih titik lain.");return}
  setOrigin(tr("Lokasi saya"),ll);
 },()=>{if(id===gpsId)status.textContent=tr("Lokasi belum dapat dibaca. Izinkan akses di peramban atau pilih titik di peta.")},{timeout:10000,maximumAge:60000,enableHighAccuracy:true});
}
let previousExpanded=false;
function pick(){
 previousExpanded=body.classList.contains('expanded');modal.close();if(focusMarket)closeMarket(false);body.classList.add('picking','expanded');$('#picking').hidden=false;
 requestAnimationFrame(fitMap);
}
function cancelPick(){
 if(!body.classList.contains('picking'))return;
 $('#picking').hidden=true;body.classList.remove('picking');body.classList.toggle('expanded',previousExpanded);requestAnimationFrame(fitMap);
}
function usePoint(latlng){setOrigin(tr("Titik pilihan"),[+latlng.lat.toFixed(6),+latlng.lng.toFixed(6)]);toast(tr("Lokasi awal rombongan diperbarui."))}
function editRide(id){
 let r=estimates(get(id),params);
 showDialog(tr("Perjalanan ke ")+r.m.name,`<form id="manual" data-id="${id}"><label class="field">${tr("Menit sekali jalan dari ")}${originName}<input id="mins" type="number" inputmode="numeric" required min="0" max="720" value="${r.ride}"></label><p class="hint">${tr("Gunakan durasi yang sudah termasuk waktu naik, turun, dan mencari parkir. Nilai akan diatur ulang saat lokasi atau moda berubah.")}</p><div class="actionGrid"><button type="button" class="outline" data-default="${id}">${tr("Pakai estimasi")}</button><button class="primary">${tr("Simpan")}</button></div></form>`);
}
function about(){
 showDialog(tr("Panduan dan sumber"),`<p>${tr("Data 9 pasar ditinjau pada 12 Desember 2026. Semua jam memakai waktu Taiwan (UTC+8).")}</p>
 <h3>${tr("Hari dan jam buka")}</h3><p>${tr("Pilih hari untuk menampilkan pasar yang dijadwalkan beroperasi malam itu. Jam setelah tengah malam termasuk dalam malam sebelumnya. Tanda (+1) berarti hari berikutnya.")}</p>
 <p>${flags({uncertain:true})}${tr(" menandai perbedaan sumber atau jam tanpa ketetapan tunggal. Izin adalah batas waktu resmi. Jam pedagang dapat bervariasi. Ketuk nama pasar untuk catatan khusus dan tautan sumber.")}</p>
 <p>${tr("Hari hujan, libur, dan acara khusus bisa mengubah jadwal. Panduan ini tidak memantau pembukaan kios secara langsung.")}</p>
 <h3>${tr("Rencanakan kunjungan")}</h3><p>${tr("Titik biru menunjukkan lokasi awal. Pilih stasiun, gunakan GPS, atau ketuk peta. Di Bandingkan, pilih hari, jam berangkat dan durasi total. Jam rencana sengaja dibatasi ke rentang saat kios lebih mungkin aktif.")}</p>
 ${howCalc}
 <h3>${tr("Data dan privasi")}</h3><p>${tr("Daftar tersimpan hanya ada di peramban ini. Lokasi diproses selama sesi dan tidak disimpan. Tautan rute ke Google Maps menyertakan titik keberangkatan dan tujuan.")}</p>
 <p>${tr("Peta regional memakai data OpenStreetMap melalui OpenFreeMap dan OpenMapTiles. Posisi pasar merupakan titik acuan, bukan jaminan lokasi parkir bus. Pin yang berdekatan dapat bergeser sedikit dan dihubungkan ke titik asli dengan garis.")}</p>
 ${links('https://www.openstreetmap.org/copyright',tr("Lisensi peta · ODbL"))}`);
}
function collapseMap(){
 body.classList.remove('expanded');$('#expand').innerHTML=I('Maximize');$('#expand').title=tr("Perbesar peta");$('#expand').setAttribute('aria-label',tr("Perbesar peta"));
}
function expanded(){
 const open=body.classList.toggle('expanded');
 $('#expand').innerHTML=I(open?'Minimize':'Maximize');$('#expand').title=open?tr("Kembali ke daftar"):tr("Perbesar peta");$('#expand').setAttribute('aria-label',$('#expand').title);
 requestAnimationFrame(fitMap);
}
function reset(){day=0;search.value='';$('#sort').value='best';render();resultEl.scrollTop=0}
const actions={
 home(){day=0;search.value='';$('#sort').value='best';setView('explore')},
 back:()=>closeMarket(),dismiss:()=>modal.close(),clear(){search.value='';render();search.focus()},reset,
 about,origin:locationModal,fit:fitMap,in:()=>cityMap.zoomIn(.8),out:()=>cityMap.zoomOut(.8),expand:expanded,pick,gps:currentGPS,cancelPick,
 toggleMap(){body.classList.toggle('listOnly');showNav();requestAnimationFrame(fitMap)},
 compareOne(){
  const m=get(focusMarket);
  if(view!=='compare'){
   const d=day||taiwanNow().day;
   day=m.days.includes(String(d))?d:+m.days[0];
  }
  setView('compare');
  const card=$('#ranking [data-item="'+m.id+'"]');
  if(card){card.classList.add('comparingThis');card.scrollIntoView({block:'nearest'});toast(tr("Jadwal ")+dayFull[params.day]+tr(" dipakai untuk membandingkan pasar."))}
 },
 async copy(){const str='臺中市'+get(focusMarket).address;try{await navigator.clipboard.writeText(str);toast(tr("Alamat disalin."))}catch{showDialog(tr("Salin alamat"),`<input class="address" aria-label="${tr("Alamat")}" readonly value="${str}">`);$('#modal input').select()}}
};
document.addEventListener('click',e=>{
 if(e.target===modal&&e.clientX>=0){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.nav)setView(d.nav);
 else if(d.save)save(get(d.save));
 else if(d.open)openMarket(d.open);
 else if(d.act)actions[d.act]?.();
 else if(d.day!==undefined){
  if(view==='compare'){params.day=+d.day;day=params.day}else day=+d.day;
  render();resultEl.scrollTop=0;compareEl.scrollTop=0;
 }
 else if(d.mode){if(d.mode!==params.mode)params.manual={};params.mode=d.mode;displayCompare()}
 else if(d.pre!=null){let [n,k]=presets[+d.pre];setOrigin(n,geo.stations[k].slice(0,2))}
 else if(d.at){let m=get(d.at);setOrigin(marketOrigin(m),m.ll)}
 else if(d.ride)editRide(d.ride);
 else if(d.default){delete params.manual[d.default];modal.close();drawRanks()}
});
modal.addEventListener('submit',e=>{e.preventDefault();params.manual[e.target.dataset.id]=+$('#mins').value;modal.close();drawRanks()});
document.addEventListener('keydown',e=>{
 if(modal.open||e.key!=='Escape')return;
 if(body.classList.contains('picking'))cancelPick();
 else if(focusMarket)closeMarket();
 else if(body.classList.contains('expanded'))expanded()
});
compareEl.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='depart'){if(!el.value){el.value=params.time;return}params.time=el.value}
 if(el.id==='duration')params.minutes=+el.value;
 if(el.id==='round')params.round=el.checked;
 drawRanks();
});
search.addEventListener('input',()=>{render();resultEl.scrollTop=0});
$('#sort').addEventListener('change',()=>{render(false);resultEl.scrollTop=0});
for(const parent of [resultEl,compareEl]){
 parent.addEventListener('pointerover',e=>{
  const card=e.target.closest('[data-item]');if(!card||e.pointerType==='touch')return;
  $$('.marketMarker').forEach(pin=>pin.classList.toggle('hover',pin.classList.contains('pin-'+card.dataset.item)));
 });
 parent.addEventListener('pointerout',()=>$$('.marketMarker.hover').forEach(pin=>pin.classList.remove('hover')));
}
restoreView();timeTick();setInterval(timeTick,15000);
cityMap.setView([24.17,120.65],12.6);render();
document.documentElement.classList.add('ready');
requestAnimationFrame(()=>{fitMap();if(lastDetail&&get(lastDetail))openMarket(lastDetail)});
let pending;
new ResizeObserver(()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{
 if(!$('#mapSide').clientWidth)return;
 if(focusMarket&&!narrow()){cityMap.invalidateSize({pan:false});focusOn(get(focusMarket))}
 else fitMap()
})}).observe($('#mapSide'));
document.fonts.ready.then(()=>repaint());
const smallScreen=window.matchMedia('(max-width:380px)');
function shortSearch(){search.placeholder=smallScreen.matches?tr("Cari pasar atau makanan"):tr("Cari pasar, wilayah, atau makanan")}
shortSearch();smallScreen.addEventListener('change',shortSearch);

