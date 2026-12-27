'use strict';
const screenArea=document.querySelector('main'), canvas=document.querySelector('canvas'),nav=document.querySelector('nav');
c=canvas.getContext('2d',{alpha:false});
const $=s=>document.getElementById(s);
const field=new Image(),room=new Image(),bank=mound();
field.src='01.webp';room.src='02.webp';
const track=new Audio('03.mp3');
track.loop=true;track.volume=.24;
let ac,noise,mute=false,ready=false,show=false,quiet=0;
function audioStart(){
  if(!ac && window.AudioContext){
    ac=new AudioContext();
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  if(mute)return;
  if(ac?.state==='suspended')ac.resume().catch(()=>{});
  if(track.paused)track.play().catch(()=>{});
}
function fx(freq,to,dur,vol=.035,delay=0,kind='sine'){
  if(!ac||mute)return;
  const start=ac.currentTime+delay;
  const gain=ac.createGain(), airy=kind==='noise';
  const src=airy?ac.createBufferSource():ac.createOscillator();
  const shape=airy?ac.createBiquadFilter():src;
  if(airy){src.buffer=noise;src.connect(shape);shape.type='lowpass'}
  else src.type=kind;
  shape.frequency.setValueAtTime(freq,start);shape.frequency.exponentialRampToValueAtTime(to,start+dur);
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(vol,start+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,start+dur);
  shape.connect(gain);gain.connect(ac.destination);src.start(start);src.stop(start+dur+.02)
}
function rustle(){fx(1500,125,.31,.16,0,'noise');fx(580,170,.25,.1,.11,'noise')}
function chirp(){fx(630,1130,.155);fx(990,770,.17,.03,.13)}
function hop(){fx(155,480,.18,.045,0,'triangle')}
function splash(){for(let i=0;i<22;i++)fx(700+Math.random()*550,2400,.085,.014,i*.068)}
function stepSound(){fx(780,220,.13,.115,0,'noise');fx(113,64,.08,.026)}
const H=763,homeX=856,rim=433,canX=1252,canY=566,garden=1426;
const actor={x:1060,y:601,dir:1},pal={x:386,y:584,dir:1};
let W=1200,V=H,zoom=1,cam=0,topY=0,inside=false;
let t=0,clock=0,travel=0,still=0,walking=false,run=false,phase=0,jumpTime=-10,action='out',age=0,goal=null,mark=null;
let reel=typeof location!=='undefined'&&location.hash==='#play';
let shots=['wave','water','fly','berry','pal','bell','down','bed','up','signoff'];
let beat=0,trail=[],lastStone=0;
function direct(dt){
  if(!reel||goal||action)return;
  beat+=dt;
  if(beat<.47)return;
  const shot=shots.shift();
  beat=0;
  if(shot==='signoff'){
    actor.dir=-1;play('wave');reel=false
  }else if(shot==='wave'||shot==='fly')play(shot);
  else if(shot)order(shot)
}
function takeOver(){
  if(!reel)return;
  reel=false;goal=null;showNav()
}
let carry=false,harvest=-100,bloom=-1,meal=-100,night=false,dim=0,curtain=0,sleeping=false,following=false,hover='';
const keys=new Set(),dust=[];
const bug={x:1163,y:185,dir:1};
const width=()=>inside?H*1672/941:2060;
const viewTarget=()=>clamp(actor.x+(inside?0:actor.dir*min(W*.09,89)),W/2,width()-W/2);
function resize(snap=true){
  const w=screenArea.clientWidth,h=screenArea.clientHeight;
  const pixel=min(1.75,window.devicePixelRatio||1,1920/max(w,h));
  canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);
  const ratio=w/h;
  V=inside?min(H,width()/ratio):clamp(670+(1.46-ratio)*125,644,763);
  W=V*ratio;zoom=canvas.height/V;
  topY=inside?(H-V)*.8:H-V;
  if(snap)cam=action==='out'&&!inside?min(972,homeX+.24*W):viewTarget();
  cam=clamp(cam,W/2,width()-W/2);
  c.lineCap=c.lineJoin='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
}
const scaleAt=y=>inside?1.38+(y-620)*.0015:1.04+(y-536)*.00185;
function limits(x){
  const lo=inside?579:(x<610?min(652,520+(610-x)*.29):508);
  return [lo,inside?min(701,625+min(x-146,1214-x)*.6):clamp(655+32*sin((x-420)/240),637,683)]
}
function dest(x,y){
  x=clamp(x,inside?146:174,inside?1214:1932);
  let [lo,hi]=limits(x);
  return {x,y:clamp(y,lo,hi)}
}
function objects(){
  if(inside)return [
    ['up',669,301,117,302,672,618],
    ['lamp',1051,396,154,172,927,630],
    ['bed',278,480,239,154,452,638],
    ['jar',949,228,124,71,894,596]
  ];
  return [
    ['pal',pal.x,pal.y-92,72,109,pal.x+135,pal.y+7],
    ['down',homeX,489,169,94,1060,601],
    ['water',canX+15,canY-52,98,80,canX-68,canY],
    ['garden',garden,528,115,98,canX-68,canY],
    ['berry',1890,427,169,166,1789,538],
    ['bell',539,272,126,169,560,550],
    ['cap',198,588,103,84,252,649]
  ]
}
function hit(x,y){
  if(show){
    for(let [id,a,b,w,h] of objects()){
      if(id==='garden')continue;
      if(hypot(a-x,(id==='up'?151:max(topY+61,b-h-7))-y-13)<35)return id
    }
  }
  if(!inside&&dim<.95&&hypot(x-bug.x,y-bug.y)<49)return 'fly';
  if(hypot(x-actor.x,(y-actor.y+85)*.65)<61*scaleAt(actor.y))return 'self';
  return objects().find(([,a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<=1)?.[0]
}
function nearest(){
  const o=objects().filter(v=>v[0]!=='garden').sort((a,b)=>hypot(actor.x-a[5],actor.y-a[6])-hypot(actor.x-b[5],actor.y-b[6]))[0];
  return o&&hypot(actor.x-o[5],actor.y-o[6])<123?o[0]:'self'
}
function play(name){
  action=name;age=0;walking=false;still=0;
  if(name==='dig'){trail=[];lastStone=0;goal=null}
  if(name==='down'||name==='dig'||name==='out')rustle();
  if(name==='wave'||name==='hello'||name==='fly')chirp();
  if(name==='water'){fx(480,530,.27);actor.dir=1}
  if(name==='pick'){actor.dir=1;rustle()}
  if(name==='give'){actor.dir=-1;following=false}
  if(name==='bell')for(let j=0;j<3;j++)fx(1550-j*196,1400-j*180,.8,.036,j*.21);
  if(name==='bed'){actor.dir=-1;sleeping=true}
  if(name==='lamp'){night=!night;fx(1200,120,.12,.08,0,'noise')}
  if(name==='cap')hop()
}
function burst(x,y,n,type){
  for(let i=0;i<n;i++){
    const a=PI*(1.08+Math.random()*.84),v=130+Math.random()*230;
    dust.push({x,y,vx:cos(a)*v,vy:sin(a)*v,life:0,max:.32+Math.random()*.44,r:2+Math.random()*5,type})
  }
}
function wake(){
  if(sleeping){sleeping=false;play('awake');return true}
  return false
}
function interact(id){
  if(!id)return;
  if(id==='self'||id==='fly'){goal=null;play(id==='fly'?'fly':carry?'eat':'wave');return}
  if(id==='pal'){actor.dir=-1;pal.dir=1;play(carry?'give':'hello');return}
  if(id==='garden'||id==='water'){play('water');return}
  if(id==='berry'){play(carry?'eat':'pick');return}
  if(id==='bell'||id==='cap')actor.dir=-1;
  if(id==='jar')actor.dir=1;
  play(id)
}
function order(id,x,y){
  if(wake())return;
  if(['self','fly'].includes(id)){
    if(!action){goal=null;interact(id);}
    return
  }
  const o=objects().find(v=>v[0]===id);
  goal=o?{...dest(o[5],o[6]),id}:dest(x,y);
  if(!o)mark={...goal,start:t};
  if(id==='pal'&&carry)following=false
}
function jump(){
  if(action||t-jumpTime<.68)return;
  jumpTime=t;hop()
}
function toggle(){inside=!inside;actor.x=inside?672:1060;actor.y=inside?618:601;
  actor.dir=1;goal=null;mark=null;keys.clear();dust.length=0;
  play(inside?'arrive':'out');resize()
}
const times={out:2.38,down:1.65,up:1.58,arrive:1.38,wave:1.45,fly:2.6,hello:1.55,
  pick:1.12,eat:1.34,give:2.45,water:3.72,dig:1.9,cap:1.15,bell:1.4,lamp:.63,bed:2.4,awake:.7,jar:1.46};
function advance(dt){
  const past=age;age+=dt;
  const at=v=>past<v&&age>=v;
  if(action==='out'){
    if(at(1.48))hop();
    if(at(2.18)){stepSound();burst(1060,598,6,'soil')}
  }
  if(action==='give'){
    if(at(.66)){carry=false;meal=t;chirp()}
    if(at(1.58)){fx(160,70,.15);rustle()}
    if(at(2.22)){burst(pal.x+26,pal.y-160,8,'petal');following=true}
  }
  if(action==='pick'&&at(.53)){carry=true;harvest=t;fx(540,1150,.112)}
  if(action==='eat'&&at(.62)){carry=false;rustle();chirp()}
  if(action==='water'){
    if(at(.88)){splash();fx(2200,800,.85,.047,0,'noise');fx(1900,400,.9,.05,.7,'noise')}
    if(at(1.3))bloom=t-bloom<33&&bloom>0?t-2:t;
    if(at(2.54)){burst(garden,495,13,'petal');chirp()}
  }
  if(action==='cap'&&at(.33))burst(206,543,13,'spore');
  if(action==='jar'&&at(.46)){fx(1060,1040,.7);fx(1150,1100,.6,.04,.22)}
  if(action==='bed'&&at(1.28)){night=!night;rustle()}
  if(action==='dig'&&(at(.28)||at(1.1))){rustle();burst(actor.x,actor.y,16,'soil')}
  if(action==='down'&&at(.25))hop();
  if(action==='up'||action==='down')curtain=ease((age-times[action]+.48)/.48);
  if(action==='out'||action==='arrive')curtain=1-ease(age/.4);
  if(age>=times[action]){
    if(action==='down'||action==='up'){toggle();return}
    if(action==='bed')sleeping=false;
    action='';age=0;curtain=0
  }
}
function update(dt){
  t+=dt;clock=Math.floor(t*12)/12;
  if(action)advance(dt);
  direct(dt);
  const dx=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
  const dy=Number(keys.has('ArrowDown')||keys.has('KeyS'))-Number(keys.has('ArrowUp')||keys.has('KeyW'));
  if(action==='dig'&&age>=.59&&age<1.01){
    const dragging=typeof press!=='undefined'&&press?.dig;
    if(keys.has('KeyX')||dragging){
      age=.74;
      let vx=dx,vy=dy;
      if(dragging&&press.drag){
        const pt=position(press.last);
        vx=clamp((pt.x-actor.x)/52,-1,1);
        vy=clamp((pt.y-actor.y)/82,-1,1)
      }
      const rate=dt*340/max(1,hypot(vx,vy));
      if(abs(vx)>.12)actor.dir=Math.sign(vx);
      Object.assign(actor,dest(actor.x+rate*vx,actor.y+rate*vy*.55));
      if(t>lastStone&&hypot(vx,vy)>.15){
        lastStone=t+.085;trail.push({...actor,t});
        if(trail.length>11)trail.shift();
        burst(actor.x,actor.y,3,'soil');fx(580,90,.16,.13,0,'noise')
      }
    }
  }
  if(!action){
    const jumpAge=t-jumpTime;
    run=keys.has('ShiftLeft')||keys.has('ShiftRight');
    const speed=(run?356:243)*dt;
    const beforeX=actor.x,beforeY=actor.y;
    if(dx||dy){
      goal=null;
      const len=hypot(dx,dy);
      Object.assign(actor,dest(actor.x+dx/len*speed,actor.y+dy/len*speed*.66))
    }else if(goal){
      const vx=goal.x-actor.x,vy=goal.y-actor.y,l=hypot(vx,vy*1.52);
      const f=min(1,speed/max(.001,l));
      Object.assign(actor,dest(actor.x+vx*f,actor.y+vy*f));
      if((l<=speed+1||hypot(actor.x-goal.x,actor.y-goal.y)<2)&&jumpAge>.64){
        const id=goal.id;goal=null;interact(id)
      }
    }
    walking=!action&&hypot(actor.x-beforeX,actor.y-beforeY)>.01;
    if(walking){
      if(abs(actor.x-beforeX)>.01)actor.dir=Math.sign(actor.x-beforeX);
      travel+=hypot(actor.x-beforeX,(actor.y-beforeY)*1.48);
      const next=Math.floor(travel/15)%10;
      if(next!==phase&&next%5===1&&jumpAge>.58)stepSound();
      phase=next;still=0
    }else still+=dt;
    if(jumpAge>=.59&&jumpAge-dt<.59)stepSound()
  }
  dim=mix(dim,night?1:0,1-Math.exp(-dt*2.35));
  const volume=inside?.035:.22-dim*.17;
  if(!mute&&abs(track.volume-volume)>.001)track.volume=mix(track.volume,volume,1-Math.exp(-dt*3));
  if(!inside){
    let delta=actor.x-pal.x;
    pal.speed=0;
    if((action==='down'||action==='out'||goal?.id==='down')&&abs(pal.x-homeX)<215){
      const vx=clamp(homeX-216-pal.x,-dt*222,dt*222);
      pal.speed=vx;pal.x+=vx;
    }else if(following&&!action&&abs(delta)>158){
      let step=clamp(delta-Math.sign(delta)*149,-dt*207,dt*207);
      pal.x=clamp(pal.x+step,361,1800);pal.speed=step;pal.y=mix(pal.y,max(551,actor.y-12),.04)
    }
    pal.dir=pal.speed?Math.sign(pal.speed):action==='give'?1:Math.sign(actor.x-pal.x)||1;
    const close=action==='fly'?arc(clamp(age/.86,0,1)*.5)*ease((2.58-age)/.71):0;
    const bx=mix(1030+685*sin(t*.39+.15)+73*sin(t*1.55),actor.x+actor.dir*44*scaleAt(actor.y),close);
    const by=mix(215+101*sin(t*1.18)+24*cos(t*4.25),actor.y-124*scaleAt(actor.y),close);
    if(close>.67)bug.dir=-actor.dir;
    else if(abs(bx-bug.x)>2)bug.dir=Math.sign(bx-bug.x);
    bug.x=mix(bug.x,bx,1-Math.exp(-dt*(close?11:4)));
    bug.y=mix(bug.y,by,1-Math.exp(-dt*(close?11:4)))
  }
  for(const p of dust){
    p.life+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*(p.type==='soil'?960:520)
  }
  for(let i=dust.length-1;i>=0;i--)if(dust[i].life>dust[i].max)dust.splice(i,1);
  let aim=viewTarget();
  if(action==='out'||action==='down'){
    const k=action==='out'?ease((age-1.26)/.86):1-ease(age/.79);
    aim=clamp(W<620?mix(homeX,1060,k):965,W/2,width()-W/2)
  }
  if(action==='fly')aim=clamp(actor.x+actor.dir*min(W*.06,50),W/2,width()-W/2);
  if(action==='water')aim=clamp(W<480?1314:1329,W/2,width()-W/2);
  if(action==='pick')aim=clamp(1820,W/2,width()-W/2);
  if(action==='give')aim=clamp(pal.x+70,W/2,width()-W/2);
  if(action==='bed')aim=clamp(326,W/2,width()-W/2);
  cam=mix(cam,aim,1-Math.exp(-dt*(W<600?7:3.2)));
  if((t>quiet||reel)&&!show&&!nav.classList.contains('quiet'))nav.classList.add('quiet')
}
