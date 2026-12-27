'use strict';
const screenArea=document.querySelector('main'), canvas=document.querySelector('canvas'),nav=document.querySelector('nav');
let c=canvas.getContext('2d',{alpha:false});
const $=s=>document.getElementById(s);
const field=new Image(),room=new Image(),horizonArt=new Image();
field.src='01.webp';room.src='02.webp';horizonArt.src='07.webp';
const track=new Audio('03.mp3');
track.loop=true;track.volume=.24;
let ac,noise,mute=false,ready=false,quiet=0;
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

const black=0x1e1b20,skin=0xd48177,dark=0x1a1215,white=0xfffaeb;
const you={x:0,z:1.55,y:0,a:.3},mate={x:-4.23,z:-.88,y:0,a:1},home={x:-2.22,z:-.84},pot={x:2.24,z:.4},patch={x:3.47,z:.05},fruit={x:6.7,z:-3.45};
let t=0,travel=0,move=0,vy=0,carry=false,eaten=-10,following=false,wet=-60,inside=false,night=false,dim=0,act='',elapsed=0,buried=0,down=false;
let butterfly={x:1.25,z:-1.6,y:2.2};
function berry(x,y,z,s){
  lathe(x,y,z,[[-.17,0],[-.12,.08],[-.02,.16],[.09,.167],[.145,.122],[.157,0]].map(([a,b])=>[a*s,b*s]),0xe53a1a,14);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    tube([x,y+.16*s,z],[x+.145*s*sin(a),y+.21*s,z+.145*s*cos(a)],.047*s,.003,0x446131);
    for(let j=0;j<2;j++){
      const u=a+j*.55,r=j?.131:.17;
      ball(x+r*s*sin(u),y+(.062-j*.119)*s,z+r*s*cos(u),.015*s,.023*s,.014*s,0xffdb75,5)
    }
  }
}
const velvet=0x1c191e,coal=0x151219,blush=0xcf7973,chest=0x625e68;
const ease=u=>{u=clip(u);return u*u*(3-2*u)};
const pulse=(v,a,b,c,d)=>ease((v-a)/(b-a))*ease((d-v)/(d-c));
const motion={idle:0,gx:0,gy:-.15,turn:0,nod:0,air:0,land:2,run:0,phase:0,interest:0,tilt:0,rest:0,grin:0,
              scratch:0,sniff:0,stretch:0,blink:0,when:2.22,now:0,last:'',after:0,seed:rand(48453)};
function perform(dt,distance){
  const m=motion,active=act||down||you.y>.01||moving||buried>.02;
  const follow=(key,target,rate)=>{m[key]=mix(m[key],target,1-Math.exp(-dt*rate))};
  m.idle=active?0:m.idle+dt;
  m.now+=dt;
  // Let the expression outlast the action, even after the hands are free.
  if(active)m.after=0;
  else if(m.last==='eat'||m.last==='pour'||m.last==='fly')m.after=m.last==='eat'?1.24:.96;
  m.last=act;
  m.after=max(0,m.after-dt);
  if(m.now>m.when+.19){
    m.when=m.now+(m.seed()<.13?.12:2.1+3.4*m.seed())
  }
  m.blink=pulse(m.now-m.when,0,.052,.082,.182);
  if(m.air>.14&&you.y===0&&m.land>.4)m.land=0;
  m.land+=dt;
  follow('air',you.y>.001?1:0,you.y>.001?22:14);
  follow('run',distance>dt*4?1:0,10);
  if(!down)m.phase+=PI*distance/(.55+.173*m.run);
  if(!moving&&move<.01)m.phase=0;
  const s=m.idle%56;
  const still=active||carry?0:1;
  const search=pulse(s,2.1,2.35,3.55,3.97)-pulse(s,3.98,4.23,5.24,5.71);
  const smell=pulse(s,7,7.53,8.86,9.52)+pulse(s,37.31,37.9,39.27,39.94);
  const rub=pulse(s,12.84,13.43,14.74,15.38)+pulse(s,43.9,44.58,45.55,46.21);
  const smile=pulse(s,9.33,9.6,10.36,10.81)+pulse(s,26.8,27.23,28.25,28.69)+pulse(s,39.8,40.26,41,41.51);
  const stretch=pulse(s,18.64,19.65,20.56,21.52)+pulse(s,51.3,52.07,53.35,54.1);
  const peek=pulse(s,24.51,24.94,26.1,26.68)-pulse(s,30.23,30.52,32.15,32.62);
  follow('scratch',rub*still,14);follow('sniff',smell*still,13);follow('stretch',stretch*still,12);
  follow('grin',max(smile*still,.89*pulse(m.after,0,.32,.71,.95)),14);follow('rest',(search+peek)*still,10);
  const sa=sin(you.a),ca=cos(you.a);
  let focus=null,weight=0,height=0;
  function notice(p,y,amount){
    if(amount<=weight)return;
    const dx=p.x-you.x,dz=p.z-you.z;
    if(dx*sa+dz*ca<-.48)return;
    focus=p;weight=amount;height=y
  }
  if(!inside&&!down){
    if(!night)notice(butterfly,butterfly.y,ease((6.4-length2(you,butterfly))/3.35));
    notice(mate,1.21,.85*ease((3.7-length2(you,mate))/1.86));
    if(!carry)notice(fruit,.47,.89*ease((2.44-length2(you,fruit))/1.29));
    if(goal&&goal.id&&goal.id!=='return')notice(goal.p,goal.id==='mate'?1.26:.54,1);
    if(act==='fly'){focus=butterfly;height=butterfly.y;weight=1}
    if(act==='give'){focus=mate;height=1.2;weight=1}
  }
  let x=.14*sin(.91*t),y=-.12+.05*cos(t*1.83);
  let interest=0;
  if(focus){
    const dx=focus.x-you.x,dz=focus.z-you.z;
    const k=weight*(1-.64*move);
    x=mix(x,clip(atan2(dx*ca-dz*sa,dx*sa+dz*ca)*.88,-1,1),k);
    y=mix(y,clip(atan2(height-1.22,hypot(dx,dz)) * 1.8,-1,1),k);
    interest=k
  }
  if(carry){x=0;y=-.85}
  if(act==='eat'){x=0;y=mix(-.85,.61,ease((elapsed-.19)/.36))}
  if(m.after)y=mix(y,.49,ease(m.after/.62))
  if(act==='hi'){x=0;y=.37}
  if(act==='pour'||act==='pick'){x=.06;y=-.96}
  if(act==='sleep'){x=0;y=-.36}
  if(!active&&!carry){
    x=mix(x,.94*(search+peek),abs(search+peek));
    y=mix(y,.19*abs(search)-.77*abs(peek),abs(search+peek));
    x=mix(x,-.57,m.scratch);y=mix(y,.78,m.scratch);
    y=mix(y,-1,m.sniff);x*=1-m.sniff
  }
  follow('gx',x,24);follow('gy',y,23);follow('interest',interest,7);
  follow('turn',.41*m.gx+.17*m.rest,6.1);
  follow('nod',-.205*m.gy+.043*m.sniff,6.7);
  follow('tilt',.057*m.gx+.086*m.rest+.123*m.scratch,5.5)
}
function acting(){
  const m=motion,at=(id,a,b,c,d)=>act===id?pulse(elapsed,a,b,c,d):0;
  const pick=at('pick',0,.345,.45,.77),bite=at('eat',0,.29,.43,.815);
  const give=at('give',0,.32,.52,1.08),pour=at('pour',0,.335,2.05,2.4);
  const wave=at('hi',.047,.344,1.07,1.456),watch=at('fly',.05,.47,1.79,2.32);
  const nap=at('sleep',0,.22,1.04,1.37),delight=at('give',.56,.84,1.23,1.64);
  const land=pulse(m.land,0,.056,.075,.29);
  const air=ease(you.y/.31),walk=move*(1-air),run=m.run;
  const step=sin(m.phase)*walk,swing=cos(m.phase)*walk;
  const laugh=clip(m.grin+delight+.52*wave);
  const jiggle=sin(16*t)*laugh;
  const snuffle=m.sniff*sin(15*t);
  const breath=sin(t*2.83)+.18*sin(t*5.45);
  const blink=max(m.blink,nap,ease((bite-.68)*4),ease((m.stretch-.66)*4),ease((laugh-.57)/.31),m.sniff*.84);
  const bend=.061*walk+.087*walk*run+.428*pick+.094*give-.084*bite-.047*m.grin-.097*m.stretch+.174*m.sniff+.049*snuffle+.093*nap;
  const bow=bend+.098*land+.182*buried;
  const roll=.044*swing+.013*breath-.065*wave+.058*give+.078*m.scratch-.057*m.sniff;
  const lift=.009*breath-.058*land+.024*jiggle+.029*air+.054*m.stretch-.034*pick+
    walk*(.045+.029*run)*cos(m.phase)**2;
  const squash=.006*breath-.064*land+.031*air+.019*m.stretch+.012*jiggle;
  const glance=clip(watch+.25*m.interest);
  const joy=clip(laugh+.5*wave+.38*air+.55*at('eat',.46,.63,.74,.89));
  const wow=clip(at('fly',.13,.37,1.19,1.68)+m.stretch+.58*m.scratch+.63*abs(m.rest));
  const nod=m.nod+.021*jiggle+.04*snuffle-.055*glance-.102*m.stretch-.056*m.grin+.076*nap+.025*step;
  const tilt=m.tilt-.085*wave+.077*watch-.042*swing;
  const toss=.045*step+.048*jiggle-.094*air+.046*breath;
  const twist=-.079*step+.112*m.rest;
  return {pick,bite,give,pour,wave,watch,nap,land,air,walk,step,swing,laugh,jiggle,snuffle,blink,bow,roll,lift,squash,joy,wow,nod,tilt,toss,twist,breath}
}


// Isolate the moving figure from the scenery for subpixel ink and depth-tested edges.
let paintLayer=null;
function model(){
  if(buried>.97)return;
  const a=acting(),m=motion;
  const base=you.y-waterLevel(you)-buried*1.94;
  const [cx,mid,q]=project(you.x,base+.91,you.z);
  const xSpread=F*q*(act==='pour'?2.03:1.55),ySpread=F*q*1.61;
  const x0=max(0,floor(cx-xSpread)),x1=min(W,ceil(cx+xSpread));
  const y0=max(0,floor(mid-ySpread)),y1=min(H,ceil(mid+ySpread));
  if(x1<=x0||y1<=y0)return;
  const scene={pixels,mesh,depth,W,H};
  W=2*(x1-x0);H=2*(y1-y0);
  const len=W*H;
  if(!paintLayer||paintLayer.depth.length<len){
    const size=ceil(len/262144)*262144;
    paintLayer={pixels:new Uint32Array(size),mesh:new Uint8Array(size),depth:new Float32Array(size)}
  }
  pixels=paintLayer.pixels;mesh=paintLayer.mesh;depth=paintLayer.depth;
  depth.fill(0,0,len);
  const py=2*(cy-y0)+.5,px=scene.W-2*x0+.5,mag=2*F;
  const turn=you.a-yaw,ca=cos(turn),sa=sin(turn);
  const right=(you.x-camX)*cs-(you.z-camZ)*sn;
  const forward=(camX-you.x)*sn+(camZ-you.z)*cs;
  const sb=sin(a.bow),cb=cos(a.bow),sr=sin(a.roll),cr=cos(a.roll);
  const nh=sin(a.nod),ch=cos(a.nod),sh=sin(a.tilt),rh=cos(a.tilt);
  const sy=sin(m.turn),ry=cos(m.turn),st=sin(a.twist),ct=cos(a.twist);
  const angleView=turn+a.twist+m.turn;
  // As the face turns to profile, favour the far eye as in a drawn three-quarter pose.
  const bias=-.68*sin(angleView)**3*ease((cos(angleView)+.58)/.57);
  const sf=sin(bias),cf=cos(bias);
  let region=0;
  rig=(x,y,z)=>{
    if(region===4){
      const theta=.57*a.pour,h=y-1.01,d=z-.71;
      y=1.01+h*cos(theta)-d*sin(theta);z=.71+d*cos(theta)+h*sin(theta)
    }else if(region){
      if(region===3){const u=x*cf+z*sf;z=z*cf-x*sf;x=u}
      const w=region===1?0:region===2?ease((y-.69)/.302):1;
      if(w){
        const h=y-.977,Y=h*ch-z*nh,D=h*nh+z*ch;
        const u=x*ry+D*sy;
        z=mix(z,D*ry-x*sy,w);
        x=mix(x,u*rh-Y*sh,w);y=mix(y,.977+Y*rh+u*sh,w)
      }
      const weight=region===2?ease((y-.09)/.46):1;
      const X=x*ct+z*st,Z=z*ct-x*st;
      const h=y-.34,Y=h*cb-Z*sb;
      const k=1-a.squash*.44;
      x=mix(x,(X*cr-Y*sr)*k,weight);
      y=mix(y,.34+(Y*cr+X*sr)*(1+a.squash),weight);
      z=mix(z,(Z*cb+h*sb)*k,weight);
      y+=a.lift
    }
    const d=forward+x*sa-z*ca,v=base+y-camY,w=1/(d*cp-v*sp||1e-8);
    return [px+(right+x*ca+z*sa)*mag*w,py-(d*sp+v*cp)*mag*w,w]
  };
  edge=4;feet(a);
  region=2;coat(a,bias);
  region=3;features(a);
  region=1;arms(a);
  if(carry&&act!=='pour'){
    const scale=1.06*(1-.49*ease((a.bite-.7)/.3));
    berry(0,.847-.201*a.pick+.126*a.bite+.055*a.give,.657+.117*a.pick+.21*a.give-.166*a.bite,scale)
  }
  if(act==='pour'){region=4;can(0,.74+.086*a.pour,.695,.76)}
  rig=null;
  const stride=W;
  pixels=scene.pixels;mesh=scene.mesh;depth=scene.depth;W=scene.W;H=scene.H;edge=1;
  const zbuf=paintLayer.depth,paint=paintLayer.pixels;
  for(let y=y0;y<y1;y++){
    let j=2*(y-y0)*stride;
    for(let i=y*W+x0,end=y*W+x1;i<end;i++,j+=2){
      const front=depth[i],q0=zbuf[j],q1=zbuf[j+1],q2=zbuf[j+stride],q3=zbuf[j+stride+1];
      if(q0<=front&&q1<=front&&q2<=front&&q3<=front)continue;
      let v=pixels[i],r=0,g=0,b=0;
      for(let k=0;k<4;k++){
        const p=j+(k>>1)*stride+(k&1),q=zbuf[p];
        let col=v;
        if(q>front){
          col=paint[p];
          const bound=q-q*q*.081;
          if(zbuf[p-1]<bound||zbuf[p+1]<bound||zbuf[p-stride]<bound||zbuf[p+stride]<bound)col=0xff1a131b
        }
        r+=col&255;g+=col>>8&255;b+=col>>16&255
      }
      pixels[i]=0xff000000|(r>>2)|((g>>2)<<8)|((b>>2)<<16);
      depth[i]=max(front,q0,q1,q2,q3);mesh[i]=4
    }
  }
}


const form=[
 [.095,0],[.103,.125],[.125,.228],[.166,.315],[.232,.389],[.321,.437],
 [.419,.461],[.516,.465],[.61,.453],[.714,.426],[.82,.395],[.921,.378],
 [1.029,.376],[1.14,.383],[1.249,.389],[1.337,.38],[1.405,.36],
 [1.473,.321],[1.528,.27],[1.567,.208],[1.596,.132],[1.606,.061],[1.609,0]
];
function widthAt(h){
  for(let i=1;i<form.length;i++){
    const [y,r]=form[i],p=form[i-1];
    if(y>=h)return mix(p[1],r,(h-p[0])/(y-p[0]))
  }
  return 0
}
function coat(a,bias){
  lathe(0,0,0,form,velvet,40,null,.115);
  let prev;
  const bib=[[.165,.025],[.184,.312],[.216,.502],[.232,.558],[.269,.648],[.32,.725],[.386,.781],[.42,.797],[.506,.789],[.61,.737],
    [.704,.69],[.79,.642],[.853,.627],[.919,.663],[.976,.711],[1.024,.706],[1.063,.666],[1.095,.59],[1.114,.518],[1.127,.405]];
  for(let [y,angle] of bib){
    const row=[];
    for(let i=0;i<=26;i++){
      const u=i/13-1,theta=angle*u+bias*ease((y-.42)/.606);
      const dip=.061*ease((y-.973)/.154)*max(0,1-(u/.83)**2)**2;
      const h=y-dip,r=widthAt(h)+.011;
      row.push(vertex(r*sin(theta),h,r*cos(theta)));
      if(i&&prev)quad(prev[i-1],prev[i],row[i],row[i-1],tint(chest,1.012-.038*u))
    }
    prev=row
  }
  for(let side of [-1,1]){
    let last;
    for(let i=0;i<=12;i++){
      const u=i/12,an=side*(.112+u*.44)+bias;
      const h=1.114+.021*sin(u*PI)-.016*u-.012*(1-u)**3,r=widthAt(h)+.007;
      let p=vertex(r*sin(an),h,r*cos(an));
      if(i)tri(vertex(.387*sin(side*.325+bias),1.04,.387*cos(side*.325+bias*.79)),last,p,tint(chest,1));
      last=p
    }
  }
  for(let i=-1;i<=1;i++){
    let last;
    for(let k=0;k<=7;k++){
      const u=k/7;
      const p=[.037*i+(.12*i-.026)*u*u+.025*i*u+a.toss*u*u,1.585+u*(.29-.048*abs(i)),.052+u*.065+u*u*(.054-.135*a.walk)];
      if(k)tube(last,p,.0089-.002*u,.009-.003*u,coal,5);
      last=p
    }
  }
}
function features(a){
  const m=motion;
  const blink=ease((a.blink-.24)/.54),open=1-blink;
  const widen=1+.095*a.wow;
  for(let side of [-1,1]){
    const x=side*.103;
    const eyeY=1.269+.009*a.wow+.006*side*m.gx;
    const profile=sin(you.a-yaw+a.twist+m.turn);
    const pupilX=x-.008*side+.021*m.gx-.014*profile;
    const pupilY=eyeY+(-.036+.05*m.gy+.021*a.wow)*open;
    const eyePoint=(u,v,offset)=>{
      const h=eyeY+v*.122*open*widen+.017*blink*(1-u*u)-.007*blink;
      const X=x+u*.069*widen+side*v*.009*open;
      let r=widthAt(h),d=sqrt(max(.01,r*r-X*X))+.009+.014*(1-u*u-v*v);
      return vertex(X,h,d+offset)
    };
    if(open>.59){
      const center=eyePoint(0,0,0);
      let prev,inner;
      for(let j=0;j<=26;j++){
        const th=TAU*j/26,u=cos(th),v=sin(th);
        const p=eyePoint(u,v,0),b=eyePoint(u*.64,v*.64,0);
        if(j){tri(center,inner,b,color(0xfffaf5));quad(inner,prev,p,b,color(0xfffaf5))}
        prev=p;inner=b
      }
      const px=(pupilX-x)/(.069*widen),py=clip((pupilY-eyeY)/(.122*open*widen),-.575,.47);
      const cen=eyePoint(px,py,.005);
      for(let i=0;i<=17;i++){
        const a=i*TAU/17;
        const u=px+.397*cos(a),v=py+.451*sin(a);
        const s=max(1,sqrt(u*u+v*v)*1.01);
        const p=eyePoint(u/s,v/s,.005);
        if(i)tri(cen,prev,p,color(0x17131e));prev=p
      }
    }else{
      const path=[];
      for(let j=0;j<=7;j++){
        const f=j/3.5-1,X=x+f*.073,h=eyeY+.025*(1-f*f)-.015;
        path.push([X,h,sqrt(.389**2-X**2)+.012])
      }
      stroke(path,.009,0xe5d6cd)
    }
  }
  const chew=act==='eat'?pulse(elapsed,.38,.48,.77,.89):0;
  const gape=clip(a.joy*.72+a.wow*.64+a.bite-.23*chew);
  const lipY=1.004-.011*chew*cos(elapsed*35),lift=.036+.017*a.joy-.021*a.wow;
  const w=.094+.023*a.joy-.052*a.wow-.041*chew;
  let last;
  for(let i=0;i<=18;i++){
    const u=i/9-1,X=u*w,h=lipY+lift*(u*u-.46),d=.398-.89*X*X;
    const top=h+.026*gape*(1-u*u),bot=h-(.012+gape*.094)*(1-u*u)-.009;
    const p=vertex(X,top,d),q=vertex(X,bot,d+.003);
    if(i)quad(last[0],last[1],q,p,color(0x24141c));
    last=[p,q]
  }
  if(gape>.28)ball(0,lipY-.028-.051*gape,.404,w*.5,.019*gape,.009,0xd66a64,10);
  if(a.wow<.35)for(let s of [-1,1])ball(w*s,lipY+.54*lift-.004,.401-w*w,.011,.014,.009,0x23151b,6);
  // A low, rounded bridge and upward slant give the nose a distinct profile.
  const sniff=a.snuffle*.014-.008;
  lathe(0,1.102+sniff,0,[[-.064,.024,.044,.417],[-.045,.087,.095,.427],[-.014,.117,.127,.442],[.028,.116,.128,.448],[.062,.081,.099,.462],[.077,0,0,.521]],coal,20);
  lathe(0,1.102+sniff,0,[[-.031,0,0,.505],[-.017,.062,.047,.523],[.009,.088,.063,.527],[.034,.085,.064,.532],[.054,.068,.054,.542],[.066,.037,.036,.555],[.071,0,0,.565]],0xeb341c,20,null,.08);
  ball(-.029,1.145+sniff,.589,.025,.008,.008,0xff9a5e,8);
  for(let side of [-1,1])for(let i=0;i<3;i++){
    let prev;
    for(let k=0;k<=6;k++){
      const u=k/6,dx=(.256-.062*i)*u;
      const p=[side*(.043+dx),1.086+sniff-u*(.012+.041*i)-u*u*(.055+.013*i-.02*a.joy),.496+.117*u+.013*i*u];
      if(k)tube(prev,p,.0074-.002*u,.0067-.002*u,0x211920,4);
      prev=p
    }
  }
}


function feet(a){
  const m=motion;
  for(let side of [-1,1]){
    const f=side*sin(m.phase),u=side*cos(m.phase),swing=max(0,u)*a.walk;
    const kick=side*a.air;
    const y=.079+(.159+.066*m.run)*swing+a.air*(.103-.045*side);
    const x=side*(.161+.046*a.air);
    const z=.032+a.walk*(.26+.066*m.run)*(u<0?Math.asin(f)*2/PI:f)+.214*kick;
    const tip=.031+.29*swing*f+.48*kick;
    const v=[x,y,z-.043];
    tube([x*.9,.223+a.lift,0],v,.134,.112,velvet,10);
    ball(x,y,z,.135,.084,.144,velvet,12);
    lathe(x,y,z,[[ -.074,.065,.09,.062],[ -.059,.121,.149,.061],[ -.014,.146,.177,.058],[.038,.128,.145,.05],[.068,.047,.067,.053]],velvet,13);
    const h=y-.015+.103*tip;
    ball(x+side*.012,max(.05,h),z+.168,.128,.053,.106,blush,14);
    for(let i=-1;i<=1;i++)ball(x+side*.012+i*.069,max(.044,h)-.008,z+.226-.015*abs(i),.053,.042,.054,blush,8)
  }
}
function curveArm(first,mid,end){
  let prev;
  for(let k=0;k<=9;k++){
    const u=k/9,v=1-u,rad=.113+.008*v-.014*u*u;
    const P=first.map((x,j)=>v*v*x+2*v*u*mid[j]+u*u*end[j]);
    const [x,y,z]=first.map((p,j)=>v*(mid[j]-p)+u*(end[j]-mid[j]));
    const mag=hypot(x,y,z)||1,h=hypot(x,y)||1,ux=-y/h,uy=x/h;
    const row=[];
    for(let i=0;i<=12;i++){
      const a=i*TAU/12,c=cos(a)*rad,s=sin(a)*rad/mag;
      const p=vertex(P[0]+c*ux-x*z*s/h,P[1]+c*uy-y*z*s/h,P[2]+s*h);
      if(prev&&i)quad(prev[i-1],prev[i],p,row[i-1],tint(velvet,.985+.041*sin(a)));
      row.push(p)
    }
    prev=row
  }
  ball(...end,.105,.106,.107,velvet,10)
}
function palm(hand,side,up,reach,spread,turn,twist){
  const dx=cos(turn),dy=sin(turn),f=cos(up),g=sin(up);
  const c=cos(twist),s=sin(twist);
  const local=(x,y,z)=>{
    const u=x*c+z*s,v=x*(-s)+z*c;
    return [hand[0]+u*dx-y*f*dy,hand[1]+u*dy+y*f*dx,hand[2]+v+y*g]
  };
  ball(...hand,.134,.134,.121,blush,16);
  for(let i=-1;i<=1;i++){
    const X=i*(.077+.058*spread),len=.16+.073*spread-.023*abs(i)-.019*reach;
    const start=local(i*.064,.04,.021);
    const end=local(X,len,.02+reach*.056);
    tube(start,end,.055,.046,blush,12);
    ball(...end,.046,.048,.045,blush,9);
    if(i<1&&spread<.78){
      const x=(i+.5)*.074;
      stroke([local(x,.06,.113),local(x,.092,.095),local(x,len-.012,.067+reach*.058)],.006,0x793f41)
    }
  }
  const thumb=local(-side*(.13+.069*spread),.025+.035*reach,.05+.043*reach);
  tube(hand,thumb,.071,.058,blush,8);
  ball(...thumb,.059,.059,.056,blush,9)
}
function arms(a){
  const m=motion;
  const reach=carry||act==='pour'||act==='pick'||act==='eat'||act==='give';
  for(let side of [-1,1]){
    const wave=side<0?a.wave:0,invite=side>0?a.watch:0;
    const scratch=side>0?m.scratch:0;
    const lift=clip(wave+m.stretch+a.air*.75),swing=side*a.step;
    const back=max(swing,0),front=max(-swing,0);
    let h=[side*(.503+.014*a.breath+.036*a.walk),.51+.271*back+.184*front+.025*a.jiggle,.114-.48*swing-.066*back];
    let b=[side*.493,.688+.075*back,-swing*.259];
    let up=PI+.53*swing,roll=.18*side,open=.06+.44*a.walk,grip=0;
    let twist=side*(.49+.54*a.walk);
    const lead=(k,end,elbow,angle,twist,fan,curl=0)=>{
      h=h.map((x,i)=>mix(x,end[i],k));b=b.map((x,i)=>mix(x,elbow[i],k));
      twist*=1-k;up=mix(up,angle,k);roll=mix(roll,twist,k);
      open=mix(open,fan,k);grip=mix(grip,curl,k)
    };
    if(lift){
      const swing=wave*sin(16.6*elapsed);
      lead(lift,[side*(.599+.119*swing+.086*a.air),1.265+.079*m.stretch+.036*cos(elapsed*16)*wave,.069+.089*wave],
        [side*(.716+.052*swing),.932,.052],0,side*(-.38+.36*swing-.39*a.air),.98)
    }
    if(invite)lead(invite,[.304,1.017,.614],[.573,.705,.422],1.29,-.47,.65);
    if(scratch)lead(scratch,[.379,1.34+.048*sin(t*21),.029],[.792,.91,.118],.063,.64,.19);
    if(m.sniff)lead(m.sniff,[side*.445,.556,-.073],[side*.54,.738,-.077],2.96,side*.18,.24);
    if(a.laugh&&!a.wave)lead(a.laugh,[side*.265,.726+.047*a.jiggle,.425],[side*.59,.535,.237],.66,side*.58,.19,.56);
    if(reach){
      const ext=a.pick*.134+a.give*.21;
      let hold=carry?1:0;
      if(act==='pick')hold=ease(elapsed/.29);
      if(act==='give')hold=1-ease((elapsed-.56)/.55);
      if(act==='eat')hold=1-ease((elapsed-.392)/.33);
      lead(hold,[side*.166,.772-.212*a.pick+.179*a.bite+.064*a.give,.624+ext-.11*a.bite],
        [side*.575,.542-.06*a.pick+.23*a.bite,.307+ext],.19,.47*side,.06,1);
      if(act==='pour')lead(1,[side*.19,side===1?1.03+.086*a.pour:.74,.68+.085*a.pour],
        [side*.56,.662,.34],.38,.58*side,.04,.97)
    }
    curveArm([side*.32,.829,.013],b,h);
    palm(h,side,up,grip,open,roll,twist)
  }
}

function companion(){
  place(mate.x,mate.y-waterLevel(mate),mate.z,mate.a,.98);edge=1;
  const n=0x826b63,face=0xc9afa1;
  for(let i of [-1,1])ball(.18*i,.075,.09+i*mate.step,.155,.078,.185,black,8);
  lathe(0,0,0,[[.07,0],[.1,.24],[.24,.47],[.46,.51],[.73,.442],[1.16,.395],[1.42,.395],[1.605,.273],[1.682,0]],n,21);
  ball(0,.645,.24,.31,.507,.249,face,14);
  ball(0,1.146,.23,.331,.325,.28,face,15);
  const spines=[0x67504b,0x806860,0x705952,0x90766a];
  for(let j=0;j<5;j++){
    const y=[.59,.879,1.135,1.383,1.52][j],r=[.42,.395,.384,.367,.26][j];
    const spread=[1.91,2.13,2.29,PI,PI][j],n=j===4?15:23;
    for(let i=0;i<n;i++){
      const a=PI+spread*(2*(i+.33*(j%2))/n-1),dx=sin(a),dz=cos(a);
      const s=r+.079+.026*cos(i*21+j),len=.161+.064*sin(i*32+j);
      const front=dz>.62;
      const tip=[s*dx,y+(front?.026:len),s*dz-(front?0:.096)];
      tube([r*.79*dx,y-.016,r*.79*dz],tip,.104,.014,spines[(i+j*3)%4],5)
    }
  }
  for(let side of [-1,1]){
    ball(side*.083,1.209,.495,.026,.045,.019,dark,7);
    const arm=[.43*side,.832,.138],end=t-eaten<1.6?[side*.172,.88,.574]:[side*.405,.547,.302];
    tube(arm,end,.105,.093,n);
    ball(...end,.112,.12,.099,face,8)
  }
  tube([0,1.10,.431],[0,1.148,.685],.096,.026,face);
  ball(0,1.149,.676,.059,.046,.048,black,9);
  stroke([[-.09,1.04,.499],[0,.988,.506],[.09,1.04,.499]],.013,dark);
  if(t-eaten<1.6)berry(0,.96,.62,1)
}
function can(x,y,z,s){
  const blue=0x304f91;
  lathe(x,y,z,[[0,0],[0,.29],[.46,.29],[.46,.232],[.421,.23],[.421,0]].map(([a,b])=>[a*s,b*s]),blue,18);
  let prev;
  for(let i=0;i<=10;i++){
    let a=PI*i/10,p=[x+.26*s*cos(a),y+s*(.44+.313*sin(a)),z];
    if(i)tube(prev,p,.043*s,.043*s,blue);prev=p
  }
  tube([x,y+.13*s,z+.18*s],[x,y+.47*s,z+.62*s],.105*s,.047*s,blue);
  tube([x,y+.47*s,z+.62*s],[x,y+.547*s,z+.694*s],.05*s,.168*s,blue);
  tube([x,y+.548*s,z+.694*s],[x,y+.562*s,z+.713*s],.165*s,.017*s,0x7b98ba)
}
const loam=new Uint32Array(256*512);
function paintSoil(){
  const R=rand(63);
  for(let y=0;y<512;y++)for(let x=0;x<256;x++){
    let shade=.47+.12*sin(y*.13+x*.067)+.069*sin(x*.11-y*.21)+.26*(R()-.5)+.095*cos(x*.3+y*.46);
    loam[x+y*256]=blend(color(0x653724),color(0xcb9059),shade)
  }
  for(let i=0;i<1270;i++){
    const u=floor(R()*256),v=floor(R()*512),r=1.3+R()**3*6.2,s=r*(.66+R()*.38);
    const hue=[0xe9bd81,0xd19361,0x6f3a24,0xbe8250,0x8c4e30,0xf0cd91][i%6];
    for(let y=max(0,floor(v-s-1));y<min(512,v+s+2);y++)for(let x=max(0,floor(u-r));x<min(256,u+r+1);x++){
      const d=((x-u)/r)**2+((y-v)/s)**2;
      if(d<1.17){
        const k=x+y*256;
        loam[k]=blend(loam[k],tint(hue,1.05-.19*(y-v)/s+.16*(R()-.5)),clip((1.17-d)*3)*.84)
      }
    }
  }
}
function hill(){
  edge=2;place(home.x,0,home.z);
  const R=rand(437);
  let prev;
  for(let [y,r] of [[-.016,1.52],[.127,1.39],[.35,1.21],[.632,1.04],[.914,.826],[1.047,.704],[1.094,.48]]){
    const row=[];
    for(let i=0;i<=42;i++){
      const a=i*TAU/42,size=r*(1+.029*cos(a*7)+.018*sin(a*12)+.012*sin(a*5+y*8));
      const p=woodPoint(sin(a)*size,y+.016*sin(a*8),cos(a)*size,1024*i/42,287-y*196+6*sin(6*a));
      row.push(p);
      if(!prev||!i)continue;
      const k=.964+.089*sin(a);
      woodFace(prev[i-1],prev[i],p,k,0,loam);
      woodFace(prev[i-1],p,row[i-1],k,0,loam)
    }
    prev=row
  }
  lathe(0,0,0,[[1.077,.523],[.88,.411],[.877,0]],0x321f19,29);
  const palette=[0x8c4a2e,0xd49b67,0xbc8253,0x744024,0xb87449];
  for(let i=0;i<76;i++){
    const a=i*2.3999,h=i<29?1.063:i<45?.024:R()*1.08,r=i<29?.605:1.481-h*.769,w=.036+R()*.057;
    ball(r*cos(a),h,r*sin(a),w*1.14,w*.84,w,palette[floor(R()*5)],5)
  }
}
function winged(){
  const f=.24+.91*abs(cos(t*10));
  place(butterfly.x,butterfly.y,butterfly.z,yaw+.3,.89);edge=1;
  for(let i of [-1,1]){
    const u=i*cos(f),v=sin(f);
    const a=vertex(0,0,0),b=vertex(.6*u,.6*v+.17,0),d=vertex(.43*u,.43*v+.45,-.03);
    let last;
    for(let j=0;j<=15;j++){
      const theta=TAU*j/15,r=.284+.265*cos(theta);
      let p=vertex(r*u,r*v+.145+.232*sin(theta),-.014);
      if(j)tri(a,p,last,color(0xffc42b));last=p
    }
    ball(.31*u,.31*v+.22,.014,.025,.026,.03,black,6);
    stroke([[.04*i,.1,0],[.13*i,.28,.05]],.008,black)
  }
  ball(0,0,0,.066,.135,.071,0x422718,9);
  ball(0,.1,.047,.102,.094,.1,black,9);
  for(let i of [-1,1])ball(.037*i,.112,.134,.023,.04,.019,white,6)
}
