'use strict';
function drawBank(){
  local(homeX,rim);
  oval(0,0,65,13,'#6b4026');
  oval(0,1,55,9,'#301d17');
  end()
}
function rimFront(){
  c.drawImage(bank,homeX-210,rim-26,420,178)
}
function pose(){
  let x=actor.x,y=actor.y,dir=actor.dir,s=scaleAt(y),angle=0;
  let j=arc((t-jumpTime)/.61),base=y,hide=false;
  const a=Math.floor(age*18)/18;
  let p={t:clock,carry,look:.4,gaze:0};
  p.closed=t%4.36<.127||t%7.79<.115;
  if(!action&&!walking&&!inside){
    p.look=clamp((bug.x-x)*dir/103,-1,1);
    p.gaze=-.74+sin(clock)*.15;
    p.tilt=sin(clock*1.52)*.075;
    if(still>3&&still%10<1.46){p.wave=arc((still%10)/1.46);p.smile=true}
    if(still%13>10){p.look=0;p.gaze=.1;p.tilt=-.08}
  }
  if(walking&&!action&&j<=.001)p.step=phase;
  if(!action&&j>.001){
    y-=j*129;p.jump=j;p.oh=true;p.gaze=-.4;p.carry=carry
  }
  switch(action){
    case 'out': case 'down': {
      const o=action==='out';
      const k=o?(age-1.48)/.7:1-(age-.14)/.65;
      const n=clamp(k);
      x=mix(homeX,1060,n);base=mix(rim,601,n);
      s=mix(1.02,scaleAt(601),n);dir=o?1:-1;
      const emerge=o?ease((age-.05)/.64):1-ease((age-.88)/.56);
      y=mix(rim+174-102*emerge,601,n)-arc(n)*158;
      p.peek=n<=.001;p.jump=arc(n);p.smile=n>0||age>.78;
      p.tilt=n>0?-.2:sin(a*5)*.084;
      p.look=o&&age<1?-1:1;
      p.gaze=-.6;p.carry=carry&&!p.peek;
      if(p.peek){
        c.save();c.beginPath();c.rect(x-100,rim-235,200,237);c.clip();
        player(x,y,s,dir,p);end();
        
        hide=true
      }
      break
    }
    case 'wave':p.wave=ease(a*5)*ease((1.45-a)*4);p.smile=true;break;
    case 'fly':p.side=.78;p.tilt=-.22;p.look=1;p.gaze=-1;p.oh=true;p.closed=age>1.62&&age<1.95;break;
    case 'pick':p.duck=arc(a/1.1);p.reach=p.duck;p.gaze=.48;break;
    case 'give':p.reach=ease(a*2.7)*ease((1.42-a)*1.8);p.smile=true;p.wave=ease((a-1.46)*4)*ease((2.44-a)*4);break;
    case 'hello':p.wave=arc(a/1.55);p.smile=true;p.side=.36;break;
    case 'eat':
      p.duck=.26*arc(a/1.3);p.closed=age>.4;
      p.smile=true;p.gaze=.5;p.oh=age<.7;break;
    case 'water': {
      p.carry=false;
      const hold=ease(a/.6)*ease((3.72-a)/.68);
      p.duck=(1-hold)*.7;p.gaze=.78;
      if(a>.16&&a<3.54)p.pour=ease((a-.55)/.44)*ease((3.02-a)/.57);
      x+=hold*36;p.smile=age>2.66;
      break
    }
    case 'bell':p.wave=arc(a/1.4);p.oh=true;p.gaze=-.85;break;
    case 'cap':j=arc(age/1.14);p.jump=j;y-=188*j;p.smile=true;break;
    case 'dig': {
      const below=ease((a-.1)/.32)*ease((1.72-a)/.49);
      for(const dot of trail){
        const k=1-ease((t-dot.t)/.87);
        if(k>0)c.drawImage(bank,dot.x-52*k,dot.y-19*k,104*k,23*k)
      }
      oval(x,y,65*arc(age/1.9),9,'#502f21');
      p.oh=true;p.duck=arc(a/.56);p.peek=below>.4;
      c.save();c.beginPath();c.rect(x-150,y-320,300,322);c.clip();
      player(x,y+below*187*s,s,dir,p);end();
      const puff=arc(age/1.85);
      if(puff>0)c.drawImage(bank,x-77*puff,y-29*puff,154*puff,36*puff);
      hide=true;break
    }
    case 'arrive':case 'up': {
      let f=action==='up'?ease(age/1.42):1-ease(age/1.35);
      x=667+sin(a*13)*5;y=mix(615,180,f);s=mix(1.36,.71,f);base=618;
      p.step=Math.floor(a*12)%10;p.wave=.72+.18*sin(12*a);p.gaze=-1;p.smile=true;
      break
    }
    case 'lamp':case 'jar':p.wave=arc(a/times[action]);p.gaze=-1;p.smile=true;break;
    case 'bed':{
      const k=ease(age/.62)*ease((2.4-age)/.64);
      base=y;x=mix(x,283,k);y=mix(y,432,k)-72*arc(k);angle=-k*1.38;
      if(k>.5)dir=1;p.closed=k>.7;p.sleep=p.closed;p.jump=k>.7?0:arc(k);s=mix(s,1.08,k);
      break
    }
  }
  if(hide)return;
  if((action==='out'||action==='down')&&x<homeX+34){
    c.save();c.beginPath();c.rect(x-170,rim-310,340,315);c.clip();
    player(x,y,s,dir,p);end();return
  }
  if(action!=='bed')shadow(x,base,46*s*(1-j*.5),7*s);
  local(x,y,angle);
  player(0,0,s,dir,p);end();
  if(action==='bed'&&age>.34&&age<2.1){
    local(0,0,0,width()/1672);
    c.beginPath();c.moveTo(163,578);c.bezierCurveTo(249,433,467,470,572,528);
    c.lineTo(629,738);c.lineTo(124,738);c.closePath();c.clip();
    c.drawImage(room,0,0,1672,941);end()
  }
}
function companion(){
  const m=t-meal;
  friend(pal.x,pal.y,clock,{dir:pal.dir,nod:m<1.5?.6+.39*cos(m*10):action==='hello'?sin(clock*9):0,
    step:pal.speed?sin(clock*18):0,closed:clock%5.3<.17||(m>.88&&m<1.55),
    wave:action==='hello'&&age>.3,hold:m<.68,eat:m>=.68&&m<1.14})
}
function patch(){
  const since=bloom<0?-1:t-bloom;
  if(action!=='water'||age<.17||age>=3.55){
    shadow(canX,canY,42);
    local(canX,canY-35,0,1.25);kettle(0,0,0);end()
  }
  const specs=[[-72,46,'#f9939f'],[-38,88,'#f37688'],[2,57,'#ffb1d0'],[32,106,'#ed795e'],[70,67,'#ffbdcc']];
  for(let i=0;i<5;i++){
    const [off,h,col]=specs[i];
    const g=clamp((since-.13*i)*1.3)*ease((38-since)/4);
    flower(garden+off,574+sin(i*4)*6,h,col,clock,g,i+5)
  }
  if(action==='water'&&age>.85&&age<2.8){
    for(let i=0;i<23;i++){
      const n=(age-.85)*2.5-i*.057;
      const k=n-Math.floor(n);
      if(n<0||age-k*.4>2.48)continue;
      let vx=68+sin(i*341)*55;
      const x=1379+k*vx,y=511-49*k+103*k*k;
      oval(x,y,2,4.2,'#b3dcea','#54788f',.88,-1+1.15*k)
    }
  }
}
function outside(){
  c.drawImage(field,0,0,2060,H);
  drawBank();
  let rising=['out','down'].includes(action);
  if(rising&&((action==='out'&&age<=1.48)||(action==='down'&&age>=.79)))pose();
  rimFront();
  if(rising){
    const showPaws=action==='out'?ease(age/.26)*ease((1.56-age)/.12):ease((age-.69)/.12)*ease((1.54-age)/.31);
    if(showPaws>0)for(let i of [-1,1])hand(homeX+i*42,rim-5,i*-.18,.89*showPaws,i)
  }
  if(t-harvest>9&&!carry){
    shadow(1838,524,29);
    fruit(1838,505,1.15,.45)
  }
  const z=[[pal.y,companion],[552,patch]];
  if(!rising||(action==='out'&&age>1.48)||(action==='down'&&age<.79))z.push([actor.y,pose]);
  z.sort((a,b)=>a[0]-b[0]);for(const [,draw] of z)draw();
  if(dim<.96){local();c.globalAlpha=1-dim;fly(bug.x,bug.y,clock,bug.dir,.94);end()}
  if(action==='bell'){
    for(let i=0;i<11;i++){
      let v=age-i*.068;
      if(v<0)continue;
      oval(515+sin(i*3)*82+sin(i+v*5)*17,344+154*v*v,3,5,'#c4cdff','#7283a9',.7)
    }
  }
}
function interior(){
  c.drawImage(room,0,0,width(),H);
  if(action==='jar'){
    for(let i=0;i<3;i++){
      const k=arc((age-i*.2)/.73);
      if(k>0)oval(885+i*38,178-k*65,4*k,8*k,'#ffeaba',null,1,(i-1)*.45)
    }
  }
  pose()
}
function lights(x0){
  if(dim>.01){
    c.fillStyle=inside?'rgba(26,16,56,'+dim*.31+')':'rgba(19,23,76,'+dim*.49+')';
    c.fillRect(x0,topY,W,V)
  }
  function glow(x,y,r,opacity){
    const g=c.createRadialGradient(x,y,1,x,y,r);
    g.addColorStop(0,'rgba(255,230,123,'+clamp(opacity)+')');g.addColorStop(1,'#ffe67b00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  if(inside)glow(1030,390,154+sin(clock*9)*7,.17+.39*dim);
  for(let i=0;i<(inside?12:48);i++){
    let x=(inside?667:1020)+sin(i*31.29)*width()*.48+32*sin(t*.71+i*71);
    let y=340+221*sin(i*64)+23*sin(t*1.48+i*4);
    let f=(sin(t*2.2+i*131)+1)*.47;
    if(!inside&&dim>.08)glow(x,y,22*f+1,dim*.47*f);
    oval(x,y,1.2+1.5*dim,1.2+1.5*dim,'rgba(255,246,177,'+f*(.36+.63*dim)+')')
  }
}
function pointerIcon(x,y,k){
  local(x,y-5*sin(t*4),0,k);
  c.shadowBlur=6;c.shadowColor='#38200c77';
  line('M-16 -12 Q-20 -17 -16 -19 Q-13 -21 -7 -16 L-7 -30 C-7 -37 1 -37 1 -30 L1 -23 C5 -27 8 -25 8 -22 Q14 -24 14 -19 Q20 -21 19 -12 L15 1 Q5 5 -7 0Z','#fff2c9','#513d2b',2);
  end()
}
function indicators(left){
  if(mark&&t-mark.start<.49){
    const age=(t-mark.start)*2;
    oval(mark.x,mark.y,10+24*age,4+8*age,null,'rgba(255,252,205,'+(1-age)+')',3)
  }
  if(action||reel)return;
  for(let [id,x,y,w,h] of objects()){
    if(id==='garden')continue;
    if(id==='water'&&hover==='garden')id='garden';
    const hot=hover===id||goal?.id===id;
    const hint=show||(still>5&&still%12<7&&(!carry?id==='water'||id==='berry'||id==='down':id==='pal'));
    if(!hot&&!hint)continue;
    if(x<left+26||x>left+W-26)continue;
    let yy=max(topY+61,y-h-7);
    if(id==='up')yy=151;
    pointerIcon(x,yy,hot?1.13:.9)
  }
  if(show||carry&&!inside||W<620&&still>2&&still%9<5){
    for(let dir of [-1,1]){
      if(dir<0?left<5:left+W>width()-5)continue;
      if(!show&&carry&&!inside&&(pal.x-left)*dir<(dir===1?W:0))continue;
      let x=left+(dir<0?33:W-33);
      local(x+dir*6*sin(t*4),topY+V*.55,0,dir,1);
      line('M-9 -15 L8 0 L-9 15',null,'#3a271ea8',8);
      line('M-9 -15 L8 0 L-9 15',null,'#fff6cb',4);end()
    }
  }
}
function render(){
  const left=Math.round((cam-W/2)*zoom)/zoom;
  c.setTransform(zoom,0,0,zoom,-left*zoom,-topY*zoom);
  if(inside)interior();else outside();
  for(let p of dust){
    local(p.x,p.y,p.life*6);c.globalAlpha=ease((p.max-p.life)*6);
    oval(0,0,p.r,p.r*.64,p.type==='soil'?'#8f5534':p.type==='petal'?'#ff9792':'#fff0ab');
    end()
  }
  lights(left);indicators(left);
  if(curtain>0){
    c.beginPath();c.rect(left-1,topY-1,W+2,V+2);
    const x=inside?674:homeX,y=inside?293:rim;
    
    c.moveTo(x+(1-curtain)*hypot(W,V),y);
    c.arc(x,y,(1-curtain)*hypot(W,V),0,TAU,true);c.fillStyle='#1b1715';c.fill('evenodd')
  }
}

// events
function showNav(){
  quiet=t+3.4;nav.classList.remove('quiet')
}
function soundState(){$('sound').setAttribute('aria-pressed',String(mute))}
function unlock(){
  audioStart();showNav();soundState()
}
function soundToggle(){
  mute=!mute;
  if(mute){track.pause();ac?.suspend().catch(()=>{})}
  else audioStart();
  showNav();soundState()
}
function help(){
  takeOver();show=!show;$('hint').setAttribute('aria-pressed',String(show));unlock()
}
async function expand(){
  unlock();
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen()
  }catch{}
}
$('hint').onclick=help;
$('sound').onclick=soundToggle;
$('expand').onclick=expand;
if(!document.fullscreenEnabled)$('expand').hidden=true;
function position(e){
  const b=canvas.getBoundingClientRect();
  return {x:(e.clientX-b.left)*W/b.width+cam-W/2,y:(e.clientY-b.top)*V/b.height+topY}
}
let press=null;
canvas.addEventListener('pointerdown',e=>{
  if(!ready||!e.isPrimary||e.button!==0)return;
  takeOver();
  e.preventDefault();canvas.focus({preventScroll:true});unlock();
  canvas.setPointerCapture(e.pointerId);
  let pt=position(e);
  let id=hit(pt.x,pt.y);
  if(abs(pt.y-topY-V*.55)<54&&(show||carry||W<620)){
    if(pt.x<cam-W/2+65||pt.x>cam+W/2-65){
      let dir=Math.sign(pt.x-cam);
      if(!inside&&carry&&dir===Math.sign(pal.x-actor.x))order('pal');
      else order('',actor.x+dir*W*.68,actor.y);
      return
    }
  }
  press={pt,id,x:e.clientX,y:e.clientY,last:e,start:t,drag:false};
});
canvas.addEventListener('pointermove',e=>{
  if(!ready||!e.isPrimary)return;
  if(e.pointerType==='mouse'&&!reel){
    let pt=position(e);hover=hit(pt.x,pt.y);
    canvas.style.cursor=hover?'pointer':'default';
    showNav()
  }
  if(press){
    press.last=e;
    if(hypot(press.x-e.clientX,press.y-e.clientY)>9)press.drag=true
  }
});
canvas.addEventListener('pointerup',e=>{
  if(!press||!e.isPrimary)return;
  if(!press.drag&&!press.dig){
    if(press.id==='self'&&t-press.start>.46&&!inside&&!action)play('dig');
    else order(press.id,press.pt.x,press.pt.y)
  }else if(!goal?.id)goal=null;
  press=null;hover=''
});
canvas.addEventListener('pointercancel',()=>{press=null;goal=null});
canvas.addEventListener('pointerleave',()=>{hover=''});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('dblclick',e=>{const {x,y}=position(e);if(!hit(x,y))jump()});
const codes=['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','KeyA','KeyS','KeyW','KeyD','ShiftLeft','ShiftRight','Space','KeyE','KeyF','Enter','KeyH','KeyM','KeyX','Escape'];
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!ready||!codes.includes(e.code))return;
  if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return;
  e.preventDefault();
  if(!['KeyF','KeyM'].includes(e.code))takeOver();
  keys.add(e.code);if(e.repeat)return;
  if(e.code==='KeyM'){soundToggle();return}
  unlock();
  if(e.code==='KeyF')expand();
  if(e.code==='KeyH')help();
  if(e.code==='Escape'){goal=null;if(show)help()}
  if(wake()||action)return;
  if(e.code==='Space')jump();
  if(e.code==='KeyX'&&!inside){goal=null;play('dig')}
  if(e.code==='KeyE'||e.code==='Enter'){goal=null;order(nearest())}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();press=null;goal=null});
window.addEventListener('resize',()=>resize());
document.addEventListener('visibilitychange',()=>{
  prev=0;
  if(document.hidden){track.pause();ac?.suspend().catch(()=>{})}
  else if(ac&&!mute)audioStart()
});
let prev=0;
function frame(now){
  const dt=prev?min(.25,(now-prev)/1000):0;
  prev=now;
  if(press&&!press.drag&&!press.dig&&press.id==='self'&&t-press.start>.46&&!inside&&!action){
    press.dig=true;play('dig')
  }
  if(press&&!press.dig&&(press.drag||(!press.id&&t-press.start>.26))){
    press.drag=true;
    const pt=position(press.last);
    order('',pt.x,pt.y)
  }
  let remaining=dt;
  while(remaining>0){const d=min(1/60,remaining);update(d);remaining-=d}
  render();requestAnimationFrame(frame)
}
Promise.all([field.decode(),room.decode()]).then(()=>{
  resize();ready=true;curtain=1;showNav();
  $('loader').remove();requestAnimationFrame(frame)
}).catch(()=>{$('loader').textContent='↻';$('loader').style.pointerEvents='auto';$('loader').onclick=()=>location.reload()})
