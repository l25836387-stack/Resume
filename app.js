const sections = [
  {id:'projects', name:'我的项目', en:'PROJECTS', summary:'案例、过程与实践记录', color:'#c78b62', entries:[['项目案例模板','填写项目背景、你负责的部分、实施过程和成果。'],['实践记录模板','记录尝试过的方法、遇到的问题和复盘。']]},
  {id:'products', name:'产品', en:'PRODUCTS', summary:'产品原型与迭代笔记', color:'#a1ab85', entries:[['产品原型模板','介绍产品服务的人群、解决的问题与体验入口。'],['迭代笔记模板','整理用户反馈、版本变化与下一步计划。']]},
  {id:'platforms', name:'内容平台链接', en:'PLATFORMS', summary:'文章、代码与视频', color:'#8faeb6', entries:[['GitHub','填写你的代码仓库或个人主页。','https://github.com/'],['哔哩哔哩','填写你的视频或个人空间链接。','https://www.bilibili.com/'],['小红书','填写你的个人主页或代表笔记。','https://www.xiaohongshu.com/']]},
  {id:'hobbies', name:'个人爱好', en:'INTERESTS', summary:'工作之外的兴趣与记录', color:'#bb9abb', entries:[['兴趣记录模板','写下你喜欢的活动，以及它为什么对你重要。'],['作品收藏模板','展示兴趣相关的照片、书单或小作品。']]},
  {id:'resources', name:'共享资源', en:'RESOURCES', summary:'工具、模板与学习资料', color:'#d5ba77', entries:[['工具清单模板','按使用场景整理工具，并附上你的使用心得。'],['学习资料模板','收录你愿意分享的教程、笔记或模板。']]}
];
const $ = id => document.getElementById(id);
$('cards').innerHTML = sections.map(s => `<a class="card" href="#galaxy/${s.id}"><div><span class="category">${s.en}</span><h3>${s.name}</h3><p>${s.summary}</p></div><span class="orb" style="--tone:${s.color}" aria-hidden="true"></span></a>`).join('');
$('planets').innerHTML = sections.map(s => `<a class="planet" href="#section/${s.id}" aria-label="${s.name}"><span>${s.name}</span></a>`).join('');
$('space-nav').innerHTML = sections.map(s => `<a href="#section/${s.id}">${s.name}</a>`).join('');
const planets = [...$('planets').children];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let seed = 91;
function random() {
  seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const stars = Array.from({length:5200}, (_,i) => {
  const r = Math.pow(random(),1.55), a = r*7 + (i%4)*Math.PI/2 + (random()-.5)*1.4;
  return {x: Math.cos(a)*r, z:Math.sin(a)*r, y:(random()-.5)*(.075 + r*.13), light:random(), size:random()};
});
function frame(canvas) {
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
  if (!w || !h) return null;
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(d,0,0,d,0,0);
  return {ctx,w,h};
}
function sphere(ctx,x,y,r,color,ring=false) {
  const aura=ctx.createRadialGradient(x,y,r*.55,x,y,r*1.8);
  aura.addColorStop(0,color+'60');aura.addColorStop(1,color+'00');
  ctx.fillStyle=aura;ctx.fillRect(x-r*2,y-r*2,r*4,r*4);
  if(ring){
    ctx.strokeStyle=color+'88';
    for(let i=0;i<3;i++){
      ctx.beginPath();ctx.ellipse(x,y,r*(1.5+i*.13),r*(.38+i*.07),-.37,0,Math.PI*2);ctx.stroke();
    }
  }
  const surface=ctx.createRadialGradient(x-r*.37,y-r*.41,r*.05,x,y,r);
  surface.addColorStop(0,'#fff1d2');surface.addColorStop(.36,color);surface.addColorStop(1,'#222a2a');
  ctx.fillStyle=surface;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  ctx.save();ctx.clip();
  for(let i=0;i<8;i++){
    ctx.strokeStyle=i%2?'#14182122':'#fff4df26';ctx.lineWidth=r*(.08+i%3*.044);
    ctx.beginPath();ctx.moveTo(x-r,y+r*(i*.24-.76));ctx.bezierCurveTo(x-r*.2,y+r*(i*.24-.52),x+r*.58,y+r*(i*.24-.92),x+r,y+r*(i*.24-1));ctx.stroke();
  }
  ctx.restore();
  if(ring){
    ctx.strokeStyle=color+'c0';
    ctx.beginPath();ctx.ellipse(x,y,r*1.76,r*.52,-.37,0,Math.PI);ctx.stroke();
  }
}
let selected=-1, yaw=0, pitch=.84, zoom=1, entranceScale=1, panX=0, panY=0, start=0, animation=0, homeScroll=0, active='home';
function draw(canvas,time,hero=false) {
  const f=frame(canvas);
  if(!f)return;
  const {ctx,w,h}=f, cx=w/2, cy=h*(hero?.49:w<610?.54:.57);
  const size=Math.min(w*(hero?.48:.45),h*(hero?.75:.64));
  const viewX=cx+(hero?0:panX), viewY=cy+(hero?0:panY);
  const angle=hero?.4:yaw+time*.052, tilt=hero?.41:pitch;
  const c=Math.cos(angle),s=Math.sin(angle), p=Math.cos(tilt),q=Math.sin(tilt);
  const roll = hero ? 0 : .16;
  const rollCos = Math.cos(roll), rollSin = Math.sin(roll);
  const scale=size*(hero?1:zoom*entranceScale);
  function project(x,y,z){
    const horiz=x*c-z*s, depth=x*s+z*c;
    const v=y*p+depth*q, d=depth*p-y*q, perspective=1/(1-d*.28);
    const screenX = horiz * rollCos - v * rollSin;
    const screenY = horiz * rollSin + v * rollCos;
    return {x:viewX+screenX*scale*perspective,y:viewY+screenY*scale*perspective,d,perspective};
  }
  const sky=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.71);
  sky.addColorStop(0,hero?'#333b2b':'#273235');sky.addColorStop(1,hero?'#111815':'#080e13');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  for(let i=0;i<180;i++){
    const x=((i*157.37)%997)/997*w,y=((i*219.11)%991)/991*h;
    ctx.fillStyle=i%7===0?'#dfc79a9a':'#e4e8d648';ctx.fillRect(x,y,i%7===0?2:1,1);
  }
  for(const star of stars){
    const point=project(star.x,star.y,star.z);
    ctx.globalAlpha=.1+star.light*.57;
    ctx.fillStyle=star.light>.72?'#ffe1af':star.light>.37?'#b9bf99':'#88aaa5';
    const width=(.6+star.size*1.6)*point.perspective;
    ctx.fillRect(point.x,point.y,width,width);
  }
  ctx.globalAlpha=1;
  if(hero){
    for(const radius of [.45,.68,.91]){
      ctx.beginPath();ctx.strokeStyle='#dccca74a';ctx.lineWidth=.7;
      for(let i=0;i<=96;i++){
        const a=i*Math.PI/48, point=project(radius*Math.cos(a),0,radius*Math.sin(a));
        if(i===0)ctx.moveTo(point.x,point.y);else ctx.lineTo(point.x,point.y);
      }
      ctx.stroke();
    }
    sphere(ctx,cx,cy,Math.min(w,h)*.177,'#c09c63',true);
    const moon=project(.68,-.31,.23);
    sphere(ctx,moon.x,moon.y,Math.min(w,h)*.04,'#a5ab8c');
    return;
  }
  sphere(ctx,viewX,viewY,Math.max(6,scale*.075),'#d6ad70');
  const positions=sections.map((section,i)=>{
    const orbit=.64+(i%3)*.12,a=i*Math.PI*2/5;
    const point=project(Math.cos(a)*orbit,(i%2?.22:-.16),Math.sin(a)*orbit);
    return {...point,i,section,r:Math.max(12,scale*(i===selected?.145:.113)*point.perspective)};
  }).sort((a,b)=>a.d-b.d);
  for(const {x,y,r,i,section,d} of positions){
    sphere(ctx,x,y,r,section.color,i===selected||i===1);
    Object.assign(planets[i].style,{left:x+'px',top:y+'px',width:(2*r+10)+'px',height:(2*r+10)+'px',zIndex:String(5+Math.round((d+2)*5))});
  }
}
function tick(now){
  const progress=reduced.matches?1:Math.min(1,(now-start)/850);
  entranceScale=.42+.58*(1-Math.pow(1-progress,3));
  draw($('galaxy-art'),reduced.matches?0:now/1000);
  animation=reduced.matches?0:requestAnimationFrame(tick);
}
function route(){
  const [page,id]=location.hash.slice(1).split('/');
  const index=sections.findIndex(s=>s.id===id);
  const next=page==='galaxy'?'space':page==='section'&&index>=0?'detail':'home';
  if(active==='home'&&next!=='home')homeScroll=scrollY;
  $('home').hidden=next!=='home';$('space').hidden=next!=='space';$('detail').hidden=next!=='detail';
  document.body.style.overflow=next==='space'?'hidden':'';
  cancelAnimationFrame(animation);
  if(next==='space'){
    selected=index;
    yaw=index>=0?.85-index*Math.PI*2/5-(reduced.matches?0:performance.now()/1000*.052):0;
    zoom=1;
    panX=panY=0;
    planets.forEach((planet,i)=>planet.classList.toggle('selected',i===index));
    start=performance.now();
    $('space-heading').focus({preventScroll:true});
    animation=requestAnimationFrame(tick);
  }else if(next==='detail'){
    const s=sections[index];
    $('return-space').href='#galaxy/'+s.id;
    $('detail-content').innerHTML=`<article class="detail-body"><p class="eyebrow">${s.en} / 示例内容</p><h1 tabindex="-1">${s.name}</h1><p>${s.summary}</p><div class="entry-list">${s.entries.map(([title,desc,url])=>`<section class="entry"><h2>${title}</h2><p>${desc}</p>${url?`<p><a href="${url}" target="_blank" rel="noopener noreferrer">访问平台官网</a></p>`:''}</section>`).join('')}</div></article>`;
    window.scrollTo(0,0);
    $('detail-content').querySelector('h1').focus({preventScroll:true});
  }else{
    draw($('hero-art'),0,true);
    if(page==='sections')$('sections').scrollIntoView();
    else if(active!=='home')window.scrollTo(0,homeScroll);
  }
  active=next;
}
const galaxy=$('galaxy-art');
let drag=null;
function updateView(){
  if(reduced.matches)draw(galaxy,0);
}
const space = $('space');
function zoomAt(factor, clientX, clientY) {
  const {left,top,width,height}=galaxy.getBoundingClientRect();
  const next=Math.max(.65,Math.min(3.5,zoom*factor));
  if(next===zoom)return;
  const ratio=next/zoom;
  const x=clientX-left-width/2;
  const y=clientY-top-height*(width<610?.54:.57);
  panX=x+(panX-x)*ratio;
  panY=y+(panY-y)*ratio;
  zoom=next;
  updateView();
}
space.addEventListener('wheel',event=>{
  event.preventDefault();
  const unit=event.deltaMode===1?16:event.deltaMode===2?galaxy.clientHeight:1;
  zoomAt(Math.exp(-event.deltaY*unit*.0015),event.clientX,event.clientY);
},{passive:false});
let pinchDistance=0;
let ignorePlanetClickUntil=0;
function pinch(event) {
  if(event.touches.length!==2){
    pinchDistance=0;
    return;
  }
  event.preventDefault();
  drag=null;
  ignorePlanetClickUntil=performance.now()+400;
  const [a,b]=event.touches;
  const distance=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  if(pinchDistance>0 && distance>0){
    zoomAt(distance/pinchDistance,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);
  }
  pinchDistance=distance;
}
space.addEventListener('touchstart',pinch,{passive:false});
space.addEventListener('touchmove',pinch,{passive:false});
function endPinch(){
  if(pinchDistance>0)ignorePlanetClickUntil=performance.now()+400;
  pinchDistance=0;
}
space.addEventListener('touchend',endPinch);
space.addEventListener('touchcancel',endPinch);
space.addEventListener('click',event=>{
  if(event.detail && event.target.closest('.planet') && performance.now()<ignorePlanetClickUntil){
    event.preventDefault();
  }
},true);
galaxy.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  drag={x:e.clientX,y:e.clientY};
  galaxy.setPointerCapture(e.pointerId);
});
galaxy.addEventListener('pointermove',e=>{
  if(!drag)return;
  yaw+=(e.clientX-drag.x)*.009;
  const nextPitch = pitch + (e.clientY - drag.y) * .009;
  pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, nextPitch));
  drag={x:e.clientX,y:e.clientY};
  updateView();
});
galaxy.addEventListener('lostpointercapture',()=>{drag=null;});
addEventListener('hashchange',route);
addEventListener('resize',()=>{
  if(active==='home')draw($('hero-art'),0,true);
  if(active==='space'&&reduced.matches)draw(galaxy,0);
});
reduced.addEventListener('change',route);
addEventListener('keydown',event=>{
  if(event.key==='Escape'&&active==='space')location.hash='';
  if(event.key==='Escape'&&active==='detail')location.hash=$('return-space').hash;
});
route();
