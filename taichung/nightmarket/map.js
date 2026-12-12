'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const I=(name,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+glyph[name]+'</svg>';
const cityMap=L.map('map',{zoomControl:false,attributionControl:false,zoomSnap:0.1,zoomDelta:0.8,minZoom:11,maxZoom:16.2,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false,scrollWheelZoom:'center',maxBoundsViscosity:1,worldCopyJump:false,keyboard:true});
const mapArea=L.latLngBounds(cityMap.unproject([6839*256,3526*256],13),cityMap.unproject([6845*256,3532*256],13));
const paper=L.DomUtil.create('canvas','paper',cityMap.getPane('overlayPane'));
const ctx=paper.getContext('2d',{alpha:false}),cache=new Map();
let mapItems=[],chosen=null,departure=[24.137071,120.686864],markers=[],startPin=null;
const narrow=()=>window.matchMedia('(max-width: 780px)').matches;
const pinShape='<svg class="drop" aria-hidden="true" viewBox="0 0 46 55"><path d="M23 52 C20 50 2 35 2 22.6 A21 21 0 1 1 44 22.6 C44 35 26 50 23 52Z" fill="currentColor" stroke="white" stroke-width="2.4"/></svg>';
const pinArt='<svg aria-hidden="true" class="shop" viewBox="0 0 24 24" fill="currentColor"><path d="M4.4 3h15.2l2.8 6.6a2.64 2.64 0 0 1-5.2 0 2.63 2.63 0 0 1-5.2 0 2.63 2.63 0 0 1-5.2 0 2.64 2.64 0 0 1-5.2 0ZM4 13h2.2v5.8H14V13h6v8H4Z"/><path d="m9 4.3-1 4m7-4.1 1 4" stroke="var(--pin)" stroke-width="1.5"/></svg>';
function syncMarkers(items,id,origin){
 mapItems=items; chosen=id; departure=origin;
 markers.forEach(marker=>marker.remove()); markers=[];
 if(startPin)startPin.remove();
 startPin=L.marker(origin,{icon:L.divIcon({className:'start-point',html:'<span></span>',iconSize:[18,18],iconAnchor:[9,9]}),interactive:false,keyboard:false,zIndexOffset:-500}).addTo(cityMap);
 for(const m of items){
  const cls='marketMarker pin-'+m.id+(m.id===id?' active':'');
  const label=language==='zh-Hant'?m.zh:m.name;
  const html=("<button class=\"marketPin\" aria-label=\""+tr("Lihat pasar "))+label+'" aria-pressed="'+(m.id===id)+'" data-pin="'+m.id+'">'+pinShape+pinArt+'<span>'+label+'</span></button>';
  const marker=L.marker(m.ll,{keyboard:false,icon:L.divIcon({className:cls,html,iconSize:[0,0],iconAnchor:[0,0]}),zIndexOffset:m.id===id?1000:0,riseOnHover:true}).addTo(cityMap);
  marker.on('click',e=>{L.DomEvent.stopPropagation(e);if(!document.body.classList.contains('picking'))openMarket(m.id,true)});
  markers.push(marker);
 }
 if(cityMap.getZoom()!=null)repaint();
}
function fitMap(){
 const side=$('#mapSide'),w=side.clientWidth,h=side.clientHeight;
 if(!w||!h)return;
 cityMap.invalidateSize({pan:false,animate:false});
 const min=Math.max(10.5,Math.min(12.25,Math.ceil((13+Math.log2(Math.max(w,h)/1536))*10)/10));
 cityMap.setMinZoom(min); cityMap.setMaxBounds(mapArea);
 const pts=(mapItems.length?mapItems:markets).map(m=>m.ll);
 if(mapItems.length&&mapArea.contains(departure))pts.push(departure);
 const small=w<640||h<500;
 const bounds=L.latLngBounds(pts);
 const padX=small?Math.min(50,w*.135):Math.min(96,w*.13);
 const padY=small?Math.min(92,h*.28):104;
 cityMap.fitBounds(bounds,{paddingTopLeft:[padX,padY],paddingBottomRight:[padX+(small?28:10),small?51:87],maxZoom:14.4,animate:false});
 repaint();
}
function focusOn(m){
 if(!$('#mapSide').clientWidth)return;
 cityMap.setView(m.ll,Math.max(14.3,cityMap.getZoom()||13),{animate:false});repaint();
}
function setFocus(id){
 for(const marker of markers){
  const el=marker.getElement(),btn=el.firstChild,active=btn.dataset.pin===id;
  el.classList.toggle('active',active); btn.setAttribute('aria-pressed',active);marker.setZIndexOffset(active?1000:0);
 }
 chosen=id;
}
const colors=[
 ['blocks','#e6e7e4'],['farmland','#deecd4'],['wood','#bbdfbd'],['grass','#b5dfb9'],['park','#c5e5b8'],['school','#e7e5d9'],['water','#97cee7'],
 ['stream','#addbec',1.35],['river','#92cee8',3.1],['path','#ffffff',.8],['service','#ffffff',.84],['minor','#fff',1.38],
 ['tertiary','#ffffff',2.35],['secondary','#dcded8',4.4],['primary','#dedcd2',5.6],['secondary','#fff',3.5],['primary','#fffdf6',4.8],
 ['rail','#adb5b4',2.5],['rail','#fff',1.25,[3,3]],['trunk','#e2c99e',5.5],['motorway','#e4c093',6.3],['trunk','#ffe4ae',4.4],['motorway','#ffda99',5.2]
];
const overlaps=(a,b,p=0)=>a[0]<b[2]+p&&a[2]+p>b[0]&&a[1]<b[3]+p&&a[3]+p>b[1];
function repaint(){
 if(!cityMap.getZoom()||!$('#mapSide').clientWidth)return;
 const z=cityMap.getZoom(),{x:w,y:h}=cityMap.getSize(),ratio=Math.min(window.devicePixelRatio||1,2),scale=2**(z-13),ts=256*scale;
 const edge=cityMap.containerPointToLayerPoint([0,0]);
 const origin=cityMap.getPixelOrigin().add(edge);
 L.DomUtil.setPosition(paper,edge);
 paper.width=Math.round(w*ratio);paper.height=Math.round(h*ratio);
 paper.style.width=w+'px';paper.style.height=h+'px';
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#efefea';ctx.fillRect(0,0,w,h);
 for(let col=0;col<6;col++)for(let row=0;row<6;row++){
  const x=(6839+col)*ts-origin.x,y=(3526+row)*ts-origin.y;
  if(x>w||y>h||x+ts<0||y+ts<0)continue;
  const key=col+':'+row,raw=geo.tiles[key];
  if(!raw)continue;
  if(!cache.has(key)) cache.set(key,Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,new Path2D(v)])));
  const paths=cache.get(key);
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(-.45,-.45,ts+.9,ts+.9);ctx.clip();ctx.scale(ts/4096,ts/4096);
  ctx.lineCap='round';ctx.lineJoin='round';
  const mult=4096/ts*Math.pow(scale,.55);
  for(const [k,c,l,d] of colors){
   if(!paths[k]||k==='path'&&z<14||k==='service'&&z<12.2)continue;
   if(!l){ctx.fillStyle=c;ctx.fill(paths[k],'evenodd')}
   else{ctx.strokeStyle=c;ctx.lineWidth=l*mult;ctx.setLineDash(d?d.map(v=>v*mult):[]);ctx.stroke(paths[k])}
  }ctx.restore()
 }
 let occupied=[];
 const pt=ll=>cityMap.latLngToContainerPoint(ll);
 const src=pt(departure);
 occupied.push([src.x-11,src.y-11,src.x+11,src.y+11]);
 const small=w<560||h<500;
 const mini=small&&z<13;
 const size=mini?(h<275?28:32):small?38:45,high=size*1.18;
 const offset=$('#mapSide').getBoundingClientRect();
 for(const el of [$('#originBar'),$('#mapCtrl'),$('#expand'),$('.attr'),$('#picking')]){
  const box=el.getBoundingClientRect();
  if(box.width)occupied.push([box.x-offset.x-2,box.y-offset.y-2,box.right-offset.x+2,box.bottom-offset.y+2])
 }
 $('#map').style.setProperty('--pinSize',size+'px');
 let pins=[];
 const pinOrder=['daya','zong','dong','feng','yi','hua','xiao','han','daq'];
 const ordered=markers.map((mk,i)=>({mk,m:mapItems[i]})).sort((a,b)=>pinOrder.indexOf(a.m.id)-pinOrder.indexOf(b.m.id));
 for (const {mk,m} of ordered){
  const p=pt(m.ll),btn=mk.getElement().firstChild;
  let u=p.x,v=p.y-high;
  const can=(x,y)=>[x-size/2,y,x+size/2,y+high*.88];
  const delta=({yi:[.32,-.36],xiao:[-.05,.46],hua:[-.58,-.02],han:[.58,.08],daq:[-.26,0]})[m.id]||[0,0];
  const inFrame=p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h;
  if(inFrame){
   let best=Infinity;
   const off=z<12.55?Math.min(1,(12.55-z)*.75):0;
   const gx=p.x+delta[0]*size*off,gy=p.y-high+delta[1]*size*off;
   for(let r=0;r<=105;r+=4){
    if(r>best+1)break;
    const count=r===0?1:16;
    for(let n=0;n<count;n++){
     const rad=2*Math.PI*n/count;
     const x=gx+Math.cos(rad)*r,y=gy+Math.sin(rad)*r,box=can(x,y);
     if(box[0]<1||box[1]<0||box[2]>w-1||box[3]>h-4||occupied.some(o=>overlaps(o,box,2)))continue;
     const score=r+Math.max(0,-delta[0]*(x-gx)-delta[1]*(y-gy))*.6+Math.abs(x-gx)*.08;
     if(score<best){u=x;v=y;best=score}
    }
   }
  }
  btn.style.left=(u-p.x-size/2)+'px';btn.style.top=(v-p.y)+'px';
  if(Math.abs(u-p.x)>2||Math.abs(v+high-p.y)>2){
   ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(u,v+high*.52);ctx.strokeStyle='#ae5a51';ctx.lineWidth=1.3;ctx.stroke();
   ctx.beginPath();ctx.arc(p.x,p.y,2.2,0,2*Math.PI);ctx.fillStyle='#ba492e';ctx.fill()
  }
  occupied.push(can(u,v));pins.push({btn,u,v,id:m.id});
 }
 for(const {btn,u,v,id} of pins){
  const tag=btn.lastChild;
  tag.hidden=false;
  const sw=tag.offsetWidth,sh=tag.offsetHeight;
  const positions={down:[-sw/2,high+1],up:[-sw/2,-sh-2],left:[-size/2-sw-2,high*.42-sh/2],right:[size/2+2,high*.42-sh/2]};
  let prefs={yi:['up','right','left','down'],hua:['left','down','up','right'],han:['down','right','up','left'],xiao:['down','left','right','up']}[id]||['down','up','left','right'];
  let placed=false;
  for(const pos of prefs){
   let [a,b]=positions[pos];
   const rect=[u+a,v+b,u+a+sw,v+b+sh];
   if(rect[0]<1||rect[2]>w-1||rect[1]<1||rect[3]>h-8||occupied.some(r=>overlaps(r,rect,1)))continue;
   tag.style.left=(size/2+a)+'px';tag.style.top=b+'px';
   occupied.push(rect);placed=true;break;
  }
  tag.hidden=!placed;
 }
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 function label(ll,name,sz,color,weight=400,deg=0,spacing=0,type=''){
  const {x,y}=pt(ll); if(x<4||x>w-4||y<5||y>h-5)return;
  ctx.font=weight+' '+sz+'px "DM Sans",sans-serif';
  let a=deg*Math.PI/180,dx=(ctx.measureText(name).width+5)*.5,dy=sz*.5+2;
  const rx=Math.abs(dx*Math.cos(a))+Math.abs(dy*Math.sin(a)),ry=Math.abs(dx*Math.sin(a))+Math.abs(dy*Math.cos(a));
  const r=[x-rx-spacing,y-ry-spacing,x+rx+spacing,y+ry+spacing];
  if(occupied.some(rec=>overlaps(r,rec,2)))return;
  occupied.push(r);
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  if(type==='ref'){
   ctx.fillStyle='#7998af';ctx.strokeStyle='white';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.roundRect(-dx-2,-dy-1,2*dx+4,2*dy+2,4);ctx.fill();ctx.stroke();
  }else{ctx.strokeStyle='rgba(255,255,255,.93)';ctx.lineWidth=3.4;ctx.strokeText(name,0,0)}
  ctx.fillStyle=color;ctx.fillText(name,0,0);ctx.restore();
 }
 if(z<14.1)label([24.158,120.666],'Taichung',small?19:26,'#666d75',700,0,6);
 for(const [k,v] of Object.entries(geo.districts)){
  if((z<12||h<370)&&['北區','南區','中區','西區','東區'].includes(k))continue;
  if(z<15.4)label(v.slice(0,2),({North:tr("Utara"),South:tr("Selatan"),East:tr("Timur"),West:tr("Barat"),Central:tr("Pusat")}[v[2]]||v[2]).toUpperCase().split('').join(' '),z<12.5?11:13,'#828688',700,0,5);
 }
 for(const [k,v] of Object.entries(geo.stations)){
  if(z<12.5&&!['臺中','高鐵臺中站','市政府','大慶','潭子','松竹'].includes(k))continue;
  if(k==='台中')continue;
  const ll=v.slice(0,2),{x,y}=pt(ll);
  if(x<0||y<0||x>w||y>h)continue;
  const rect=[x-6,y-6,x+6,y+6];
  if(occupied.some(r=>overlaps(rect,r,3)))continue;
  occupied.push(rect);
  ctx.beginPath();ctx.roundRect(x-6,y-6,12,12,3);ctx.fillStyle=v[3]=='subway'?'#70ab88':'#7393b7';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#fff';ctx.stroke();
  ctx.fillStyle='white';ctx.font='bold 8px sans-serif';ctx.fillText(v[3]=='subway'?'M':'R',x,y+.4);
  if(z>=13.3||k==='高鐵臺中站'){
   const t=cityMap.containerPointToLatLng([x,y+17]);label(t,v[2],12,'#688598',700);
  }
 }
 let seen={};
 for(const [lat,lng,name,angle,level,len] of geo.labels){
  if(level>2&&z<13.6||level===4&&z<14.4||level>=2&&len*ts/4096<92)continue;
  const ll=[lat,lng],p=pt(ll);
  if(p.x<0||p.x>w||p.y<0||p.y>h||seen[name]?.some(q=>q.distanceTo(p)<(level<2?260:350)))continue;
  (seen[name]??=[]).push(p);
  if(level<=1&&name.length<4)label(ll,name,11,'white',700,0,6,'ref');
  else if(z>12.1||level<2)label(ll,name,z>13.4?12:11,'#89908c',400,angle,5);
 }
}
cityMap.on('moveend resize',repaint);
cityMap.on('click',e=>{if(document.body.classList.contains('picking'))usePoint(e.latlng);});
cityMap.on('move',()=>{if(!cityMap._animatingZoom&&cityMap.getZoom()!=null){const p=cityMap.containerPointToLayerPoint([0,0]);const last=L.DomUtil.getPosition(paper);if(last&&p.distanceTo(last)>55)repaint()}});

