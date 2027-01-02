'use strict';
const screenArea=document.querySelector('main'), canvas=document.querySelector('canvas'),nav=document.querySelector('nav');
let c=canvas.getContext('2d',{alpha:false});
const $=s=>document.getElementById(s);
const field=new Image(),room=new Image(),horizonArt=new Image();
field.src='01.webp';room.src='02.webp';horizonArt.src='07.webp';
// Short, individually voiced forest sounds. Time comes from the audio clock,
// independent of walking, frame rate and the number of simulation substeps.
let ac,mute=false,ready=false,nextCall=0,nextWater=0;
const voices=new Set();
function audioStart(){
  if(mute||document.hidden||!window.AudioContext)return;
  if(!ac){
    try{ac=new window.AudioContext()}catch{return}
    nextCall=ac.currentTime+2.4+Math.random()*2.2
  }
  if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})
}
function hush(){
  if(!ac)return;
  for(const src of voices){src.stop();src.disconnect()}
  voices.clear();
  nextCall=ac.currentTime+3+Math.random()*6;
  ac.suspend().then(()=>{
    if(!mute&&!document.hidden)audioStart()
  }).catch(()=>{})
}
// Each buffer begins and ends at zero. The low-passed, non-periodic
// component is used only for contact with leaves, soil and water.
function soundCue(kind){
  if(!ac||mute||document.hidden)return;
  const R=Math.random,rate=24000;
  const duration={bird:1.55,owl:1.9,leaf:.4,hello:.46,jump:.28,pour:1.56,water:.29}[kind];
  const buffer=ac.createBuffer(1,ceil(duration*rate),rate),out=buffer.getChannelData(0);
  function call(at,len,level,from,to,arc=0,trill=0){
    const start=floor(at*rate),n=floor(len*rate);
    let phase=0;
    for(let i=0;i<n;i++){
      const u=i/(n-1),s=sin(PI*u);
      const f=mix(from,to,u)+arc*s+trill*sin(u*TAU*3.1)*s;
      phase+=TAU*f/rate;
      out[start+i]+=level*s*s*(1-.35*u)*(sin(phase)+.083*sin(2*phase))
    }
  }
  function brush(at,len,level,cut){
    let a=0,b=0,d=0;
    const start=floor(rate*at),n=floor(rate*len);
    for(let i=0;i<n;i++){
      const u=i/(n-1),s=sin(PI*u),k=cut*(1-.53*u);
      a+=k*(R()*2-1-a);b+=k*(a-b);d+=.038*(b-d);
      out[start+i]+=level*(b-d)*s*s*(.81+.19*sin(26*u))
    }
  }
  // The quick decay and very short rise give a drop a liquid attack.
  function drop(at,f,level){
    const n=floor(rate*(.046+R()*.047)),start=floor(at*rate);
    let phase=0;
    for(let i=0;i<n;i++){
      const u=i/(n-1);
      phase+=TAU*f*(1+.37*u)/rate;
      out[start+i]+=level*(1-Math.exp(-45*u))*Math.exp(-6*u)*(1-u)*sin(phase)
    }
  }
  if(kind==='bird'){
    const f=1370+R()*570,p=.008+R()*.005;
    if(R()<.51){
      call(0,.23,p,f*.83,f+150,270,24);
      call(.238,.12,p*.69,f*1.14,f*.92,130,33);
      call(.363,.2,p*.8,f*.93,f*.79,245,18)
    }else{
      call(0,.175,p*.79,f*1.15,f*.86,135,12);
      const n=3+floor(4*R());
      for(let i=0;i<n;i++)call(.3+i*.073,.067,p*(1-.09*i),f*.99-i*24,f*1.18-i*37,104,7)
    }
    if(R()<.52)call(.79+R()*.24,.31,p*.52,f*.87,f*.68,238,30)
  }else if(kind==='owl'){
    const f=320+45*R();
    call(0,.48,.014,f*.92,f,35,3);
    call(.83,.88,.012,f,f*.85,34,4)
  }else if(kind==='leaf'){
    brush(0,.196,.016,.56);brush(.085,.295,.013,.32);
    for(let i=0;i<6;i++)brush(.018+R()*.244,.046+R()*.065,.01,.58)
  }else if(kind==='jump'){
    call(0,.239,.025,205,524,40)
  }else if(kind==='hello'){
    const f=535+65*R();
    call(0,.174,.023,f,f*1.46,54);
    call(.158,.24,.018,f*1.35,f*.94,83)
  }else if(kind==='water'){
    brush(0,.229,.018,.5);
    for(let i=0;i<7;i++)drop(.025+.16*R(),320+R()*910,.006+R()*.006)
  }else if(kind==='pour'){
    brush(.12,1.31,.021,.64);
    for(let i=0;i<85;i++){
      const u=R();
      drop(.07+u*1.32,415+R()**2*2040,(.004+R()*.009)*(.42+.58*sin(PI*u)))
    }
  }
  const src=ac.createBufferSource();
  src.buffer=buffer;src.connect(ac.destination);voices.add(src);
  src.onended=()=>{voices.delete(src);src.disconnect()};
  src.start()
}
function forestAudio(){
  if(!ac||mute||document.hidden||ac.state!=='running')return;
  const now=ac.currentTime;
  if(inside){nextCall=now+4;return}
  if(now<nextCall||act||down||voices.size)return;
  soundCue(night?'owl':'bird');
  nextCall=now+(night?21:10)+Math.random()*(night?21:12)
}
function rustle(){soundCue('leaf')}
function chirp(){soundCue('hello')}
function hop(){soundCue('jump')}
function splash(){soundCue('pour')}

const black=0x1e1b20,skin=0xd48177,dark=0x1a1215,white=0xfffaeb;
const you={x:0,z:1.55,y:0,a:-.59},mate={x:-17.53,z:-4.29,y:0,a:-2.35},home={x:-2.22,z:-.84},pot={x:1.79,z:-.32},patch={x:3.05,z:-.55},fruit={x:6.7,z:-3.45};
let t=0,travel=0,move=0,vy=0,carry=false,eaten=-10,following=false,wet=-60,inside=false,night=false,dim=0,act='',elapsed=0,buried=0,down=false;
let butterfly={x:1.13,z:.1,y:2.44};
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
const velvet=0x101012,coal=0x100d0e,blush=0xe89079,chest=0x595449;
const ease=u=>{u=clip(u);return u*u*(3-2*u)};
const pulse=(v,a,b,c,d)=>ease((v-a)/(b-a))*ease((d-v)/(d-c));
const motion={idle:0,gx:0,gy:-.15,turn:0,nod:0,air:0,land:2,run:0,pace:0,span:1,settle:1,heading:null,lead:0,look:0,phase:0,interest:0,tilt:0,rest:0,grin:0,
              scratch:0,sniff:0,stretch:0,blink:0,when:2.22,now:0,last:'',after:0,seed:rand(48453)};
const strideLength=run=>.896+.261*run;
// Ground-level contact, independent of digging and of the camera.
const brush={gap:Infinity,duck:0,hands:0,spread:0,peek:0,emerging:0,slow:0,blocked:false,
  soundAt:-1,touch:false,s:0,c:1,course:null};
function perform(dt,distance){
  const m=motion,active=act||down||you.y>.01||moving||buried>.02||brush.duck>.08;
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
  const speed=distance/max(.0001,dt),walking=moving&&!down&&speed>.025;
  if(walking){
    m.settle=0;
    follow('span',.48+.52*ease(speed/2.5),12)
  }else m.settle+=dt;
  follow('pace',walking?1:0,walking?24:14);
  if(walking)m.phase=(m.phase+PI*distance/(strideLength(m.run)*m.span))%TAU;
  if(!moving&&m.pace<.006)m.phase=0;
  const delta=m.heading===null?0:you.a-m.heading;
  m.heading=you.a;
  follow('lead',moving?clip(atan2(sin(delta),cos(delta))/max(.001,dt*7),-1,1):0,11);
  const here=!inside&&!night&&hypot(you.x,you.z-1.55)<2.06;
  const s=here&&(t%16<5.59||bellFocus.until>t)?0:m.idle%56;
  const still=active||carry?0:1;
  const search=pulse(s,2.1,2.35,3.55,3.97)-pulse(s,3.98,4.23,5.24,5.71);
  const upward=pulse(s,2.52,2.68,3.54,3.88)+pulse(s,33.76,33.94,35.22,35.72);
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
    const visit=!night&&length2(you,home)<3.93&&bellMotion.rest>.03;
    if(visit){
      focus=butterfly;height=butterfly.y;weight=1
    }else if(!night)notice(butterfly,butterfly.y,ease((6.4-length2(you,butterfly))/3.35));
    notice(mate,hedgehogEyes,.85*ease((3.7-length2(you,mate))/1.86));
    if(t<pondGaze.until)notice(pondGaze,.046,.83*ease((pondGaze.until-t)/.72));
    for(const p of cones)if(p.stage&&p.attention>t&&length2(you,p)<5){
      notice(p,p.y-elevation(you.x,you.z),.92*ease((p.attention-t)/.55))
    }
    if(!carry)notice(fruit,.47,.89*ease((2.44-length2(you,fruit))/1.29));
    if(goal&&goal.id&&goal.id!=='return')notice(goal.p,goal.id==='mate'?hedgehogEyes:.54,1);
    if(t<bellFocus.until&&!act&&!goal){focus=bellFocus;height=bellFocus.y;weight=1}
    if(act==='fly'){focus=butterfly;height=butterfly.y;weight=1}
    if(act==='give'){focus=mate;height=hedgehogEyes;weight=1}
  }
  let x=.071*sin(.91*t),y=-.084+.044*cos(t*1.83);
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
    y=mix(y,-1,m.sniff);x*=1-m.sniff;
    y=mix(y,.91,upward)
  }
  if(moving&&!carry){x=mix(x,m.lead,abs(m.lead));y=mix(y,.06,m.pace)}
  // The eyes find a subject first. The chin lifts later and settles more slowly.
  follow('look',max(upward,.83*interest*ease((y-.21)/.62))*still,6.6);
  follow('gx',x,24);follow('gy',y,23);follow('interest',interest,7);
  follow('turn',.373*m.gx+.139*m.rest+.107*m.lead,6.7);
  follow('nod',-.211*m.gy+.043*m.sniff-.094*m.look,6.7);
  follow('tilt',.052*m.gx+.066*m.rest+.123*m.scratch-.078*m.lead,5.5)
}
function acting(){
  const m=motion,at=(id,a,b,c,d)=>act===id?pulse(elapsed,a,b,c,d):0;
  const pick=at('pick',0,.345,.45,.77),bite=at('eat',0,.29,.43,.815);
  const give=at('give',0,.32,.52,1.08),pour=at('pour',0,.335,2.05,2.4);
  const hello=pulse(t%16,1.53,2.33,3.87,4.74)*ease((1.71-hypot(you.x,you.z-1.55))/1.28)
    *ease((m.idle-.22)/.44)*(1-m.air)*bellMotion.rest*ease((cos(you.a+.67)-.34)/.54);
  const wave=at('hi',.047,.344,1.07,1.456),watch=at('fly',.05,.47,1.79,2.32);
  const nap=at('sleep',0,.22,1.04,1.37),delight=at('give',.56,.84,1.23,1.64);
  const land=pulse(m.land,0,.056,.075,.29);
  const settle=pulse(m.settle,0,.073,.085,.243)*(1-m.air);
  const air=ease(you.y/.31),walk=m.pace*(1-air),run=m.run;
  const step=sin(m.phase)*walk,swing=cos(m.phase)*walk;
  const laugh=clip(m.grin+delight+.52*wave);
  const jiggle=sin(16*t)*laugh;
  const snuffle=m.sniff*sin(15*t);
  const breath=sin(t*2.83)+.18*sin(t*5.45);
  const blink=max(m.blink,nap,ease((bite-.68)*4),ease((m.stretch-.66)*4),ease((laugh-.57)/.31),m.sniff*.84);
  const bend=.032*walk+.088*walk*run+.618*pick+.173*give-.084*bite-.047*m.grin-.078*m.look-.097*m.stretch+.174*m.sniff+.049*snuffle+.093*nap;
  const bow=bend+.037*settle+.098*land+.182*buried;
  const roll=.042*swing-.041*m.lead+.013*breath-.065*wave+.058*give+.078*m.scratch-.057*m.sniff;
  const lift=.009*breath+.022*m.look-.058*land-.021*settle+.024*jiggle+.029*air+.054*m.stretch-.078*pick+
    walk*mix(.038*cos(m.phase-.26)**2,.026+.098*sin(m.phase-.04)**2,run);
  const squash=.006*breath-.064*land+.031*air+.019*m.stretch+.012*jiggle+.011*walk*sin(2*m.phase-.45);
  const glance=clip(watch+.25*m.interest);
  const joy=clip(laugh+.5*wave+.38*air+.81*m.look+.55*at('eat',.46,.63,.74,.89));
  const wow=clip(at('fly',.13,.37,1.19,1.68)+m.stretch+.58*m.scratch+.57*abs(m.rest)*(1-m.look));
  const nod=m.nod+.021*jiggle+.04*snuffle-.055*glance-.102*m.stretch-.056*m.grin+.076*nap-.034*walk+.019*walk*sin(2*m.phase-.52);
  const tilt=m.tilt-.085*wave+.077*watch-.042*swing;
  const toss=.014*step+.048*jiggle-.094*air+.046*breath;
  const twist=(carry?.039:.084)*step+.112*m.rest;
  const pose={pick,bite,give,pour,wave,watch,nap,land,air,walk,step,swing,laugh,jiggle,snuffle,blink,bow,roll,lift,squash,joy,wow,nod,tilt,toss,twist,breath};
  // Keep the walk cycle and foot contacts. The shoulders duck while the
  // face turns back up, with a small lift as the nose clears the leaves.
  const k=brush.duck,peek=brush.peek;
  pose.bow+=k*(.69+.043*step)-.16*peek;
  pose.lift+=-.112*k+.052*peek;
  pose.squash-=.105*k;
  pose.roll+=.043*k*swing;
  pose.nod-=.37*k+.09*peek;
  pose.twist+=.052*k*step;
  pose.joy=clip(joy+.62*peek-.19*hello);
  pose.greet=hello;
  pose.wow=clip(pose.wow+.32*hello*pulse(t%16,1.63,1.91,2.14,2.37));
  pose.nod+=hello*.092;
  return pose
}


// Isolate the moving figure from the scenery for subpixel ink and depth-tested edges.
let paintLayer=null;
function beginCel(x0,x1,y0,y1){
  if(x1<=x0||y1<=y0)return;
  const scene={pixels,mesh,depth,W,H};
  W=2*(x1-x0);H=2*(y1-y0);
  const len=W*H;
  if(!paintLayer||paintLayer.depth.length<len){
    const size=ceil(len/262144)*262144;
    paintLayer={pixels:new Uint32Array(size),mesh:new Uint8Array(size),depth:new Float32Array(size)}
  }
  pixels=paintLayer.pixels;mesh=paintLayer.mesh;depth=paintLayer.depth;
  depth.fill(0,0,min(depth.length,len+2*W));
  const py=2*(cy-y0)+.5,px=scene.W-2*x0+.5,mag=2*F;
  return {scene,x0,x1,y0,y1,px,py,mag}
}
function endCel({scene,x0,x1,y0,y1},id,opacity=1){
  rig=null;
  const stride=W;
  pixels=scene.pixels;mesh=scene.mesh;depth=scene.depth;W=scene.W;H=scene.H;edge=1;
  const zbuf=paintLayer.depth,paint=paintLayer.pixels,part=paintLayer.mesh;
  const seam=(piece,p)=>zbuf[p]>0&&(id===8||part[p]>=8&&part[p]<=11)&&part[p]!==piece;
  const overlaps=(idx,bound)=>zbuf[idx]>0&&zbuf[idx]<bound&&part[idx]===4&&(paint[idx]&255)<40;
  for(let y=y0;y<y1;y++){
    let j=2*(y-y0)*stride;
    for(let i=y*W+x0,end=y*W+x1;i<end;i++,j+=2){
      const front=depth[i],q0=zbuf[j],q1=zbuf[j+1],q2=zbuf[j+stride],q3=zbuf[j+stride+1];
      if(q0<=front&&q1<=front&&q2<=front&&q3<=front)continue;
      // Resolve uniform interiors without testing four subpixels for ink.
      if(q0>front&&q1>front&&q2>front&&q3>front&&part[j]===4&&
        paint[j]===paint[j+1]&&paint[j]===paint[j+stride]&&paint[j]===paint[j+stride+1]&&
        (paint[j]&255)<145){
        const near=max(q0,q1,q2,q3),lo=near-near*near*.068;
        if(min(zbuf[j-1],zbuf[j+2],zbuf[j-stride],zbuf[j-stride+1],
          zbuf[j+stride-1],zbuf[j+stride+2],zbuf[j+2*stride],zbuf[j+2*stride+1])>lo){
          pixels[i]=paint[j];depth[i]=near;mesh[i]=id;continue
        }
      }
      let v=pixels[i],r=0,g=0,b=0;
      for(let k=0;k<4;k++){
        const p=j+(k>>1)*stride+(k&1),q=zbuf[p];
        let col=v;
        if(q>front){
          col=paint[p];
          const bound=q-q*q*.073;
          const pink=(col&255)>169&&(col>>8&255)<188;
          if(zbuf[p-1]<bound||zbuf[p+1]<bound||zbuf[p-stride]<bound||zbuf[p+stride]<bound){
            // A fine reverse line keeps black limbs readable against the coat.
            const rim=part[p]!==4&&(col&255)<40&&(overlaps(p-1,bound)||overlaps(p+1,bound)||overlaps(p-stride,bound)||overlaps(p+stride,bound));
            col=rim?0xff726e66:0xff141016
          }
          else if(part[p]>=8&&(seam(part[p],p-1)||seam(part[p],p+1)||seam(part[p],p-stride)||seam(part[p],p+stride)))col=0xff23213f;
          else if(pink&&(zbuf[p-2]<bound||zbuf[p+2]<bound||zbuf[p-2*stride]<bound||zbuf[p+2*stride]<bound))col=blend(col,0xff1d1118,.81)
        }
        r+=col&255;g+=col>>8&255;b+=col>>16&255
      }
      const final=0xff000000|(r>>2)|((g>>2)<<8)|((b>>2)<<16);
      pixels[i]=opacity===1?final:lerp8(v,final,floor(256*opacity));
      if(opacity<.54)continue;
      depth[i]=max(front,q0,q1,q2,q3);mesh[i]=id
    }
  }
}


function model(){
  if(buried>.97)return;
  const a=acting(),m=motion;
  const groundY=elevation(you.x,you.z),base=you.y-waterLevel(you)-buried*1.94;
  const [cx,mid,q]=project(you.x,base+.91,you.z);
  const xSpread=F*q*(act==='pour'?2.03:1.29),ySpread=F*q*(1.47+.55*ease((3.75-reach)/1.4));
  const x0=max(0,floor(cx-xSpread)),x1=min(W,ceil(cx+xSpread));
  const y0=max(0,floor(mid-ySpread)),y1=min(H,ceil(mid+ySpread));
  const layer=beginCel(x0,x1,y0,y1);
  if(!layer)return;
  const {px,py,mag}=layer;
  const turn=you.a-viewYaw,ca=cos(turn),sa=sin(turn);
  const right=(you.x-camX)*cs-(you.z-camZ)*sn;
  const forward=(camX-you.x)*sn+(camZ-you.z)*cs;
  const sb=sin(a.bow),cb=cos(a.bow),sr=sin(a.roll),cr=cos(a.roll);
  const nh=sin(a.nod),ch=cos(a.nod),sh=sin(a.tilt),rh=cos(a.tilt);
  const sy=sin(m.turn),ry=cos(m.turn),st=sin(a.twist),ct=cos(a.twist);
  const angleView=turn+a.twist+m.turn;
  // As the face turns to profile, favour the far eye as in a drawn three-quarter pose.
  const bias=-.706*sin(angleView)*abs(sin(angleView))*ease((cos(angleView)+.91)/1.02);
  const sf=sin(bias),cf=cos(bias);
  let region=0;
  rig=(x,y,z)=>{
    if(region===4){
      const theta=.57*a.pour,h=y-1.01,d=z-.71;
      y=1.01+h*cos(theta)-d*sin(theta);z=.71+d*cos(theta)+h*sin(theta)
    }else if(region){
      if(region===3){const u=x*cf+z*sf;z=z*cf-x*sf;x=u}
      const w=region===1?0:region===2?ease((y-.888)/.202):1;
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
    // Let each foot rest on its own patch of hillside. Fade back to
    // a rigid body above the ankles and once airborne.
    const sole=y<.29&&you.y<.24?ease((.29-y)/.21)*ease(1-you.y/.24):0;
    const rise=sole?elevation(you.x+x*cos(you.a)+z*sin(you.a),you.z+z*cos(you.a)-x*sin(you.a)):groundY;
    const d=forward+x*sa-z*ca,v=base+mix(groundY,rise,sole)+y-camY,w=1/(d*cp-v*sp||1e-8);
    return [px+(right+x*ca+z*sa)*mag*w,py-(d*sp+v*cp)*mag*w,w]
  };
  edge=5;feet(a);
  edge=4;region=2;coat(a,bias);
  region=3;features(a);
  edge=6;region=1;arms(a);edge=4;
  if(carry&&act!=='pour'){
    const fruit=fruitPose(a);
    berry(0,fruit.y,fruit.z,fruit.scale)
  }
  if(act==='pour'){region=4;can(0,.74+.086*a.pour,.695,.76)}
  endCel(layer,4)
}

const form=[
 [.169,0],[.177,.107],[.194,.194],[.23,.281],[.29,.35],[.362,.397],
 [.451,.425],[.54,.431],[.62,.421],[.726,.398],[.834,.369],[.888,.357],[.932,.349],[.975,.343],
 [1.029,.337],[1.14,.334],[1.249,.337],[1.337,.331],[1.405,.313],
 [1.467,.283],[1.52,.234],[1.562,.178],[1.59,.119],[1.606,.061],[1.609,0]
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
  // One continuous wash from belly to cheeks. The outer lobes rise to meet the eyes.
  const bib=[[.273,.015],[.28,.17],[.299,.32],[.325,.422],[.36,.512],[.409,.584],
    [.46,.62],[.53,.633],[.612,.61],[.74,.559],[.85,.516],[.888,.502],[.932,.497],[.975,.509],
    [1.02,.541],[1.089,.625],[1.144,.664],[1.188,.655],[1.235,.604],[1.263,.536],[1.281,.444],[1.288,.362]];
  for(let [y,angle] of bib){
    const row=[];
    for(let i=0;i<=28;i++){
      const u=i/14-1,theta=angle*u+bias*ease((y-.438)/.711);
      const dip=.07*ease((y-1.071)/.217)*(1-u*u)**2;
      const h=y-dip,r=widthAt(h)+.007;
      row.push(vertex(r*sin(theta),h,r*cos(theta)));
      if(i&&prev)quad(prev[i-1],prev[i],row[i],row[i-1],tint(chest,1-.009*u))
    }
    prev=row
  }
  for(let i=-1;i<=1;i++){
    let last;
    for(let k=0;k<=7;k++){
      const u=k/7;
      const p=[.031*i+(.086*i-.037+a.toss)*u*u+.025*i*u,1.58+u*(.316-.053*abs(i)-.012*i),.044+u*.073+u*u*(.06+.062*i-.236*a.walk)];
      if(k)tube(last,p,.008-.0039*u,.0076-.004*u,coal,5);
      last=p
    }
  }
}
function features(a){
  const m=motion,blink=ease((a.blink-.08)/.88),open=1-blink;
  const profile=sin(you.a-viewYaw+a.twist+m.turn);
  const widen=1+.073*a.wow;
  for(let side of [-1,1]){
    const x=side*.086,eyeY=1.381+.011*a.wow+.006*side*m.gx-.003*side;
    const rx=(.078-.002*side)*widen,ry=(.124-.003*side)*widen;
    const point=(u,v,offset)=>{
      const h=eyeY+v*ry*open+blink*(.027*u*u-.066);
      const X=x+rx*u*(1-.067*v)+side*v*.006*open;
      const d=sqrt(max(.005,widthAt(h)**2-X*X))+.007+.024*(1-u*u-v*v)*open;
      return [X,h,d+offset]
    };
    if(open>.12){
      const center=vertex(...point(0,0,0));
      let prev,inner;
      for(let j=0;j<=32;j++){
        const th=TAU*j/32,u=cos(th),v=sin(th);
        const p=vertex(...point(u,v,0)),b=vertex(...point(u*.6,v*.6,0));
        if(j){tri(center,inner,b,color(0xfff6df));quad(inner,prev,p,b,color(0xfff6df))}
        prev=p;inner=b
      }
      // Clip the moving pupil to the lid and the painted contour of the eye.
      const px=-.064*side+.44*m.gx-.063*profile;
      const py=clip((-.28+.67*m.gy+.133*a.wow)/max(.6,open),-.64,.51);
      const cen=vertex(...point(px,py,.006));
      for(let i=0;i<=22;i++){
        const th=i*TAU/22;
        const u=px+.297*cos(th),v=py+.422*sin(th);
        const s=max(1,sqrt(u*u+v*v)*1.01);
        const p=vertex(...point(u/s,v/s,.006));
        if(i)tri(cen,prev,p,color(coal));
        prev=p
      }
    }else{
      const path=[];
      for(let j=0;j<=10;j++){
        const u=j/5-1,p=point(u,0,.006);
        if(a.joy>.48)p[1]+=.049*(1-u*u);
        path.push(p)
      }
      stroke(path,.009,0xc0c5d7)
    }
  }
  const chew=act==='eat'?pulse(elapsed,.38,.48,.77,.89):0;
  const purse=clip(a.wow+.84*chew);
  const gape=clip(.165+.67*a.joy+.274*a.walk+.51*a.wow+a.bite-.76*chew-.165*a.nap+.082*a.jiggle);
  const lipY=1.119-.011*chew*cos(elapsed*35),lift=.061+.011*a.joy-.061*purse;
  const w=.134+.011*a.joy-.094*purse;
  const skin=(x,y)=>[x,y,sqrt(widthAt(y)**2-x*x)+.016];
  let last;
  for(let i=0;i<=32;i++){
    const u=i/16-1,X=u*w-.027*profile,h=lipY+lift*(u*u+.086*u);
    const inside=max(0,1-(u/(.42+.54*purse+.105*gape))**2);
    const top=h+.008+.017*purse*inside,bot=h-.009-.169*gape*sqrt(inside);
    const p=vertex(...skin(X,top)),q=vertex(...skin(X,bot));
    if(i)quad(last[0],last[1],q,p,color(coal));
    last=[p,q]
  }
  if(purse<.6)for(let s of [-1,1]){
    const x=w*s-.027*profile,y=lipY+lift*(1+.086*s);
    stroke([skin(x-.013*s,y+.013),skin(x,y),skin(x+.013*s,y-.024)],.007,coal)
  }
  if(gape>.52&&purse<.55){
    const y=lipY-.16*gape-.036;
    const x=-.027*profile;
    stroke([skin(x-.037,y+.015),skin(x-.021,y+.004),skin(x+.007,y),skin(x+.035,y+.012)],.006,0x222334)
  }
  const h=1.239+a.snuffle*.013;
  lathe(0,h,0,[[-.087,0,0,.345],[-.077,.054,.072,.362],[-.053,.091,.102,.382],
    [-.024,.099,.103,.393],[-.004,.088,.103,.397],[.017,.06,.076,.424],[.026,0,0,.455]],coal,20,
    j=>j<4?chest:coal,.045);
  lathe(0,h,0,[[-.056,0,0,.468],[-.047,.027,.035,.474],[-.018,.052,.054,.49],
    [.023,.073,.072,.497],[.047,.072,.067,.513],[.059,.057,.049,.52],[.063,0,0,.523]],0xdd321d,22,null,.055)
}

function footPose(a,side){
  const m=motion,length=strideLength(m.run)*m.span;
  // One cycle per pair of steps. During contact the foot travels back at ground speed.
  const contact=.47-.144*m.run;
  const phase=(m.phase/TAU+(side>0?.5:0))%1;
  const u=clip((phase-contact*.5)/(1-contact));
  const arc=sin(PI*u),pass=arc*arc;
  const stride=2*length*(ease(u)-phase);
  const kick=side*a.air;
  const x=side*(.174+.026*pass*a.walk+.036*a.air);
  const z=.057+stride*a.walk+.327*kick;
  // Roll onto the toes, tuck under the hip, then show the sole before landing.
  const tip=a.walk*(-.97*pulse(u,0,.135,.19,.53)+.46*pulse(u,.39,.66,.81,1))+.56*kick;
  const c=cos(tip),s=sin(tip);
  const recover=4*m.pace*(1-m.pace)*ease(abs(stride)/.33)*(1-a.air);
  const y=.003+(.135+.049*m.run)*pass*a.walk+max(.162*s,-.186*s)+.058*recover+a.air*(.084-.058*side);
  return {x,y,z,c,s,pass}
}
function feet(a){
  for(let side of [-1,1]){
    const {x,y,z,c,s,pass}=footPose(a,side);
    const local=(X,Y,Z)=>[x+X,y+c*Y+s*Z,z+c*Z-s*Y];
    const hip=[side*.171,.327+a.lift,.008];
    const ankle=local(0,.145,-.057),knee=[side*.193,.229+.104*pass*a.walk+a.lift,.56*z+.083*pass*a.walk];
    tube(hip,knee,.142,.144,velvet,14);
    ball(...knee,.144,.143,.144,velvet,14);
    tube(knee,ankle,.144,.133,velvet,14);
    ball(...ankle,.133,.119,.133,velvet,14);
    let prev;
    // A single curved foot with a broad flat sole.
    for(const [h,r,d,v] of [[0,0,0,.012],[.002,.169,.174,.012],[.021,.161,.167,.019],
      [.054,.135,.141,.04],[.083,.105,.101,.063],[.104,.059,.053,.078],[.11,0,0,.079]]){
      const row=[];
      for(let j=0;j<=20;j++){
        const th=TAU*j/20;
        row.push(vertex(...local(r*sin(th),h,v+d*cos(th))));
        if(prev&&j)quad(prev[j-1],prev[j],row[j],row[j-1],color(h?blush:0xac6155))
      }
      prev=row
    }
  }
}
function curveArm(first,mid,end){
  let prev;
  for(let k=0;k<=9;k++){
    const u=k/9,v=1-u,rad=.113+.008*v-.014*u*u-.036*(1-ease(u/.39));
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
  ball(...end,.094,.093,.092,velvet,10)
}
const handRing=n=>Array.from({length:n},(_,i)=>[cos(TAU*i/n),sin(TAU*i/n)]);
const fingerRing=handRing(10),palmRing=handRing(16);
function palm(hand,side,up,grip,spread,turn,twist,elbow,shoulder,hint){
  // Orthonormal wrist frame. Bend in the plane of the palm, then rotate the forearm.
  const dx=cos(turn),dy=sin(turn),f=cos(up),g=sin(up),c=cos(twist),s=sin(twist);
  const forward=[-dy*f,dx*f,g],across=[dx,dy,0],normal=[dy*g,-dx*g,f];
  const wrist=hand.map((v,i)=>v-.079*forward[i]);
  if(hint){
    elbow=bendArm(shoulder,wrist,hint);
    // Keep a relaxed wrist even as the fingers rotate into a grip.
    const tangent=unit(wrist.map((v,i)=>v-elbow[i]));
    const drift=hypot(...forward.map((v,i)=>v-tangent[i]));
    if(drift>.295){
      const axis=unit(forward.map((v,i)=>mix(tangent[i],v,.295/drift)));
      const bisector=unit(forward.map((v,i)=>v+axis[i]));
      for(const row of [across,normal]){
        const projection=2*row.reduce((sum,v,i)=>sum+v*bisector[i],0);
        for(let i=0;i<3;i++)row[i]-=projection*bisector[i]
      }
      for(let i=0;i<3;i++)forward[i]=axis[i]
    }
  }
  const local=(x,y,z)=>{
    const u=x*c+z*s,v=z*c-x*s;
    return wrist.map((w,i)=>w+forward[i]*(y+.079)+across[i]*u+normal[i]*v)
  };
  curveArm(shoulder,elbow,wrist);
  // Broad palm with a short, almost straight cuff. Use the same flat fill for all digits.
  const wash=color(blush);
  function skin(rings,ring=fingerRing){
    const segments=ring.length;
    let prev;
    for(const [x,y,z,r,d,bend=0,fan=0] of rings){
      const row=[],cf=cos(fan),sf=sin(fan),cb=cos(bend),sb=sin(bend);
      for(let j=0;j<segments;j++){
        const u=r*ring[j][0],v=d*ring[j][1];
        row.push(vertex(...local(x+u*cf+v*sb*sf,y+u*sf-v*sb*cf,z+v*cb)))
      }
      if(prev)for(let j=0;j<segments;j++){
        const k=(j+1)%segments;
        quad(prev[j],prev[k],row[k],row[j],wash)
      }
      prev=row
    }
  }
  edge=7;
  skin([[0,-.112,0,0,0],[0,-.105,0,.101,.098],[0,-.086,0,.115,.101],
    [0,-.036,0,.132,.093],[0,.016,0,.142,.08],[0,.049,0,.14,.067],
    [0,.078,0,.117,.048],[0,.093,0,.06,.02],[0,.096,0,0,0]],palmRing);
  // Sweep from knuckle to tip. A closed grip needs more sections than a relaxed one.
  function digit(id,x,y,z,len,bend,fan,thumb=false){
    const steps=grip>.28?6:3,step=len/steps,cf=cos(fan),sf=sin(fan);
    const radius=thumb?.05:.044;
    const rings=[[x,y,z,thumb?.066:.052,thumb?.059:.054,0,fan]];
    for(let k=1;k<=steps;k++){
      const u=k/steps,angle=bend*(thumb?u:((k-.5)/steps)**1.37);
      x-=step*sf*cos(angle);y+=step*cf*cos(angle);z+=step*sin(angle);
      const r=thumb?.071-.021*ease(u):.052-.008*u;
      rings.push([x,y,z,r,thumb?r*.94:r+.003*(1-u),thumb?angle:bend*u**1.37,fan])
    }
    for(let k=1;k<=3;k++){
      const r=radius*cos(k*PI/6),w=radius*sin(k*PI/6);
      rings.push([x-w*sf*cos(bend),y+w*cf*cos(bend),z+w*sin(bend),r,r,bend,fan])
    }
    edge=id;skin(rings)
  }
  for(let i=-1;i<=1;i++){
    const outside=i*side;
    const fan=-i*(.027+.514*spread)-.015*side;
    const len=(i===0?.157:outside<0?.135:.126)+.009*spread;
    const bend=.09+.086*outside+.082*(1-spread)+grip*(2.06+.19*outside);
    digit(9+i,i*.088,.039,0,len,bend,fan)
  }
  digit(11,-side*.081,-.018,.006,.127+.032*spread,.07+grip*1.54,side*(1.31+.027*spread-.54*grip),true);
  edge=6;
  if(spread>.46&&grip<.2){
    // Short crease at the base of the thumb on the open palm.
    const u=ease((spread-.46)/.4);
    stroke([local(-side*.104,.027,.063),local(-side*.071,.019,.079),
      local(-side*.048,-.002,.086),local(-side*.041,-.028,.092)],.005*u,0x692f39)
  }
}
// Arc length of a quadratic whose control point lies on the perpendicular bisector.
const armLength=.424;
const arcRatio=k=>k<.0001?1:(hypot(1,k)+Math.asinh(k)/k)*.5;
function fruitPose(a){
  return {
    y:.856-.149*a.pick+.224*a.bite+.042*a.give,
    z:.558-.012*a.pick+.034*a.give-.139*a.bite,
    scale:1.06*(1-.49*ease((a.bite-.7)/.3))
  }
}
function unit(v){
  const n=hypot(...v)||1;
  return v.map(x=>x/n)
}
// Find the bend for the requested wrist location without changing the length of the arm.
function bendArm(shoulder,wrist,pole){
  const chord=wrist.map((v,i)=>v-shoulder[i]),dir=unit(chord);
  const distance=min(armLength,hypot(...chord));
  for(let i=0;i<3;i++)wrist[i]=shoulder[i]+distance*dir[i];
  const dot=dir.reduce((sum,v,i)=>sum+v*pole[i],0);
  const normal=pole.map((v,i)=>v-dir[i]*dot);
  let lo=0,hi=5;
  for(let i=0;i<15;i++){
    const k=(lo+hi)*.5;
    if(distance*arcRatio(k)>armLength)hi=k;else lo=k
  }
  const height=.25*distance*(lo+hi)/max(.000001,hypot(...normal));
  return shoulder.map((v,i)=>v+.5*distance*dir[i]+height*normal[i])
}
// Both roots and the entire first ring lie inside the torso, below the neck.
const shoulderRoots=[-1,1].map(side=>Object.freeze([side*.234,.882,.103]));
function arms(a){
  const m=motion;
  const reach=carry||act==='pour'||act==='pick'||act==='eat'||act==='give';
  for(let side of [-1,1]){
    const wave=side<0?a.wave:0,invite=side>0?a.watch:0;
    const scratch=side>0?m.scratch:0;
    const lift=clip(wave+m.stretch+a.air*.75),swing=side*a.walk*m.span*sin(m.phase-.19);
    // Swing from the shoulder. Keep the elbow just behind the line of the arm.
    const shoulder=shoulderRoots[side<0?0:1];
    const theta=.237-.091*a.walk-(.823+.135*m.run)*swing+.084*m.look;
    const cs=cos(theta),sn=sin(theta),out=.513+.016*a.breath+.038*m.look+.058*abs(swing);
    const fall=sqrt(1-out*out),dir=[side*out,-fall*cs,fall*sn];
    const pole=[side*fall*.8,.8*out*cs-.6*sn,-.8*out*sn-.6*cs];
    const bend=.336+.08*max(0,-swing),span=armLength/arcRatio(bend);
    const wrist=shoulder.map((v,i)=>v+span*dir[i]);
    let b=shoulder.map((v,i)=>v+.5*span*(dir[i]+bend*pole[i]));
    const [tx,ty,tz]=wrist.map((v,i)=>v-b[i]);
    const lag=.113+.089*side*a.swing;
    let up=PI-atan2(tz,hypot(tx,ty))+lag,roll=atan2(tx,-ty)-side*.046;
    let open=.049+.072*a.walk+.14*m.look,grip=.042+.032*a.walk;
    let twist=-side*(.72+.158*a.walk-.08*m.look);
    let h=[wrist[0]-.079*sin(roll)*cos(up),wrist[1]+.079*cos(roll)*cos(up),wrist[2]+.079*sin(up)];
    const lead=(k,end,elbow,angle,cant,fan,curl=0,rotation=0)=>{
      h=h.map((x,i)=>mix(x,end[i],k));b=b.map((x,i)=>mix(x,elbow[i],k));
      twist=mix(twist,rotation,k);up=mix(up,angle,k);roll=mix(roll,cant,k);
      open=mix(open,fan,k);grip=mix(grip,curl,k)
    };
    if(lift){
      // Raise the arm in a lateral arc. Let the wrist follow the elbow.
      const beat=wave*sin(16.6*elapsed),arc=sin(PI*lift);
      const lag=wave*sin(16.6*elapsed-.49);
      lead(lift,[side*(.615+.081*beat+.073*a.air),1.277+.079*m.stretch+.025*wave*cos(16.6*elapsed),.134+.06*wave],
        [side*(.676+.047*beat),.932,.069],PI-.1,side*(PI-.29-.44*lag-.27*a.air),1,0,-side*(PI-.045));
      h[0]+=side*.256*arc;b[0]+=side*.076*arc;
      roll-=side*.158*arc;open-=.14*arc
    }
    if(a.greet&&side<0){
      const k=a.greet;
      lead(k,[-.571,1.131+.021*sin(t*4),.476],[-.613,.856,.21],.66,.47,.54,.049,-.27);
      h[0]-=.12*sin(k*PI)
    }
    if(invite)lead(invite,[.293,1.045,.591],[.604,.737,.352],.992,1.035,.432,.065,-2.22);
    if(scratch){
      const rub=sin(t*21);
      lead(scratch,[.391,1.356+.041*rub,.098],[.792,.91,.118],.104,.386+.09*rub,.15,.233+.1*rub,-1.23);
      h[0]+=.17*sin(PI*scratch)
    }
    if(m.sniff)lead(m.sniff,[side*.445,.556,-.073],[side*.54,.738,-.077],2.96,side*.18,.24);
    let hint=null;
    if(a.laugh&&!a.wave){
      const belly=[side,-.16,-.51];
      hint=pole.map((v,i)=>mix(v,belly[i],a.laugh));
      // Rest the hands at slightly different heights on the belly.
      lead(a.laugh,[side*.252,.65+.042*side+.028*a.jiggle,.39],[side*.57,.537,.251],
        2.71,-side*1.41,.03,.19,.19*side)
    }
    if(reach){
      let hold=carry&&act!=='pour'?1:0;
      if(act==='pick')hold=ease(elapsed/.34);
      if(act==='give')hold=1-ease((elapsed-.43)/.41);
      if(act==='eat')hold=1-ease((elapsed-.392)/.33);
      if(hold){
        // Cup the fruit from below. The thumbs brace its sides before the fingers close.
        const close=act==='pick'?ease((elapsed-.26)/.19):act==='give'?1-ease((elapsed-.34)/.29):1;
        const fruit=fruitPose(a);
        const width=.242-.072*a.bite+.041*(1-close);
        const curl=.13+.33*close+.11*a.bite;
        const gripUp=.907+.211*a.pick-.28*a.bite+.066*a.give;
        const gripTurn=.966+.356*a.pick+.17*a.bite;
        const target=[side*width,fruit.y-.043-.013*a.bite,fruit.z-.01+.002*a.bite];
        lead(hold,target,b,gripUp,side*gripTurn,.04,curl,-side*(2.25+.387*a.pick+.054*a.bite));
        const guide=[side*.81,-.65,-.25];
        hint=(hint||pole).map((v,i)=>mix(v,guide[i],hold));
      }
      if(act==='pour'){
        // Track the tilted handle and the underside with opposing grips.
        const top=side>0,theta=.57*a.pour;
        const y=(top?1.209:.663)+.086*a.pour-1.01,z=(top?.655:.701)-.71;
        const target=[top?.249:-.124,1.01+y*cos(theta)-z*sin(theta)-a.lift,.71+z*cos(theta)+y*sin(theta)];
        lead(1,target,[side*.57,top?.862:.542,.326],(top?1.356:1.49)+theta,top?.084:-.071,.025,top?1:.33,top?-1.31:PI)
      }
    }
    if(brush.hands>.001&&!reach){
      // Reach before bending, then fan the palms apart. Offset the two
      // wrists so one hand can still be holding a twig as the other lets go.
      const k=brush.hands,fan=brush.spread,beat=side*a.step;
      lead(k,[side*(.32+.34*fan+.025*beat),1.032+.046*side+.044*beat-.11*fan,.604-.286*fan-.042*beat-.11*brush.peek],
        [side*.55,.735,.23],1.18+.34*fan,-side*.91,.65,.06,-side*1.21);
      hint=pole.map((v,i)=>mix(v,[side*.92,-.72,-.31][i],k))
    }
    palm(h,side,up,grip,open,roll,twist,b,shoulder,hint)
  }
}

// Both actors use the same scratch buffer in turn. Bound it by the projection
// of the entire local box, including the paws, so screen edges never act as a rim.
const hedgehogHeight=1.86,hedgehogEyes=1.363;
const mantle=[
  [.045,0,0,0],[.069,.18,.18,0],[.108,.29,.29,0],[.18,.39,.39,0],
  [.275,.469,.461,0],[.392,.516,.506,0],[.545,.541,.515,0],[.68,.535,.508,0],
  [.86,.492,.478,0],[1.045,.457,.448,0],[1.19,.45,.436,0],
  [1.32,.455,.442,.004],[1.428,.463,.465,.023],[1.452,.468,.509,.047],
  [1.535,.455,.493,.045],[1.615,.418,.439,.032],[1.688,.368,.384,.029],
  [1.748,.306,.327,.023],[1.795,.239,.253,.019],[1.83,.166,.178,.017],
  [1.852,.088,.09,.015],[hedgehogHeight,0,0,.014]
];
// Pen marks start on the shell's projected outline. Intersect the actual
// meridians and rings, even outside the viewport. Only colour shell samples,
// before the bib, arms and props, with no change to depth or silhouette.
function quills(rows){
  const high=vertex(0,1.402,.02),low=vertex(0,.526,0);
  if(high[2]<=0||low[2]<=0)return;
  const tilt=atan2(high[0]-low[0],max(.001,low[1]-high[1]));
  const lean=clip((low[1]-high[1])/(F*(high[2]+low[2])*.876));
  const across=new Float64Array(rows[0].length);
  function hatch(base,angle,id){
    const dx=sin(angle+tilt),dy=-cos(angle+tilt),[x,y,q]=base;
    let reach=0;
    for(let j=0;j<rows.length;j++){
      const row=rows[j];
      let p=row[row.length-1],prev=(p[0]-x)*dy-(p[1]-y)*dx;
      for(let k=0;k<row.length;k++){
        const a=row[k],side=(a[0]-x)*dy-(a[1]-y)*dx;
        if((side<0)!==(prev<0)){
          const f=side/(side-prev);
          reach=max(reach,(mix(a[0],p[0],f)-x)*dx+(mix(a[1],p[1],f)-y)*dy)
        }
        const b=across[k];
        if(j&&(side<0)!==(b<0)){
          const f=side/(side-b),v=rows[j-1][k];
          reach=max(reach,(mix(a[0],v[0],f)-x)*dx+(mix(a[1],v[1],f)-y)*dy)
        }
        across[k]=side;prev=side;p=a
      }
    }
    const scale=2*F*q,len=min(reach*.45,scale*(.146+.016*sin(19.73*id)+.007*cos(5.1*id)));
    if(len<.5)return;
    const ax=x+(reach+.65)*dx,ay=y+(reach+.65)*dy;
    const width=max(.73,.0081*scale),tx=ax-dx*(len+.65),ty=ay-dy*(len+.65);
    const l=max(0,floor(min(ax,tx)-width-1)),r=min(W,ceil(max(ax,tx)+width+1));
    const top=max(0,floor(min(ay,ty)-width-1)),bot=min(H,ceil(max(ay,ty)+width+1));
    for(let v=top;v<bot;v++)for(let u=l;u<r;u++){
      const i=v*W+u;
      if(!depth[i])continue;
      const s=clip(((ax-u)*dx+(ay-v)*dy)/(len+.65));
      const d=hypot(u-mix(ax,tx,s),v-mix(ay,ty,s));
      if(d<width+.5)pixels[i]=blend(pixels[i],0xff20141e,clip(.5+width*(1-.39*s)-d)*.94)
    }
  }
  for(let i=-5;i<=5;i++)hatch(high,i*PI/10+.023*sin(4*i),i);
  for(let side of [-1,1])for(let i=1;i<=6;i++){
    const u=(i+.075*sin(i*7.8+side))/7;
    hatch(high.map((a,j)=>mix(a,low[j],u)),side*(PI*.5+(.47-u)*.42*lean+.035*cos(i*7.5+side)),side*(i+5))
  }
  for(let i=-5;i<=5;i++)hatch(low,PI+i*PI/10+.023*cos(2*i),i+19)
}
// One full stride per pair of steps. On the ground the foot travels back
// by the same distance the character travels forward.
const friendStride=1.39;
function friendFoot(side){
  const phase=(mate.phase+(side<0?.5:0))%1,run=mate.walk;
  const swing=clip((phase-.44)/.56),arc=sin(PI*swing);
  return {z:.112+friendStride*run*(.22-phase+ease(swing)),
    lift:run*arc*(.197+.039*cos(PI*swing)),pitch:.53*run*arc*cos(PI*swing)}
}
function friendPose(){
  const age=act==='give'&&carry?elapsed-.4:t-eaten,run=mate.walk,phase=TAU*mate.phase;
  const wave=act==='hi'?pulse(elapsed,.13,.51,1.08,1.46)*mate.near:0;
  const offer=act==='give'&&carry?ease(elapsed/.37):0;
  const take=age<0?offer:1-ease((age-.7)/.44),bite=pulse(age,.16,.54,.67,.95);
  const chew=pulse(age,.55,.72,1.01,1.27),happy=pulse(age,.79,.99,1.23,1.61);
  const still=(1-run)*(1-max(wave,take,happy,mate.up));
  const cycle=t%9.73,watch=ease(buried)*mate.near*still;
  const peek=max(watch,pulse(cycle,2.4,2.85,3.35,3.89)*still);
  const listen=pulse(cycle,6.12,6.52,7.36,7.94)*still*(1-watch);
  const breath=sin(t*2.67+.4),sway=run*sin(phase+.19),bounce=run*(.5+.5*cos(phase*2+.38));
  const land=pulse(mate.stop,0,.072,.089,.29)*(1-run);
  const bob=sin(17*age)*chew,hello=sin(13*(elapsed-.45))*wave;
  const rain=refugeReaction()*still;
  const bow=-.19*rain+.1*run+.12*take-.145*bite+.17*peek+.092*watch-.074*wave+.082*land-.074*happy-.08*mate.up;
  const nod=-.12*rain+.018*breath+.135*peek-.113*listen+.145*take-.208*bite-.23*mate.up+.046*bob+.032*hello-.052*happy+.033*bounce;
  const tilt=.08*rain+.095*wave-.136*listen+.041*sway+.065*mate.lead;
  const roll=.054*sway+.082*wave-.056*peek+.014*breath-.04*mate.lead;
  const turn=.32*mate.lead+.159*listen-.12*peek+.055*sway;
  const lift=.009*breath+.103*bounce+.009*run-.027*land+.032*wave+.015*hello+.023*happy-.02*peek;
  const blink=max(pulse((t+1.6)%4.63,2.24,2.302,2.33,2.393),pulse(age,.55,.62,.75,.84),.78*happy);
  return {wave,hello,peek,listen,watch,breath,run,take,bite,chew,happy,bob,age,blink,land,bow,nod,tilt,roll,turn,lift,
    swing:run*cos(phase+.05),smile:clip(.91*wave+.75*happy+.43*run+.6*mate.up)}
}
// Keep the bib, muzzle and painted strokes on the same bending surface.
// The lower belly barely turns while the nose can lead a change of heading.
function friendSpine(a){
  const sb=sin(a.bow),cb=cos(a.bow),sr=sin(a.roll),cr=cos(a.roll);
  const sn=sin(a.nod),cn=cos(a.nod),st=sin(a.tilt),ct=cos(a.tilt),sy=sin(a.turn),cy=cos(a.turn);
  return (x,y,z,head=ease((y-.81)/.33))=>{
    if(head){
      const h=y-1.08,Y=h*cn-z*sn,Z=z*cn+h*sn,X=x*cy+Z*sy;
      z=mix(z,Z*cy-x*sy,head);x=mix(x,X*ct-Y*st,head);y=mix(y,1.08+Y*ct+X*st,head)
    }
    const w=ease((y-.08)/.49),h=y-.35,Y=h*cb-z*sb;
    return [mix(x,x*cr-Y*sr,w),mix(y,.35+Y*cr+x*sr,w)+a.lift*ease(y/.24),mix(z,z*cb+h*sb,w)]
  }
}
// During the first fraction of the transfer follow the mole's actual grip.
// Its forward direction is opposite to the companion's.
function offeredBerry(){
  const a=acting(),f=fruitPose(a),h=f.y-.34,X=f.z*sin(a.twist),Z=f.z*cos(a.twist);
  const Y=h*cos(a.bow)-Z*sin(a.bow),k=1-a.squash*.44;
  const u=(X*cos(a.roll)-Y*sin(a.roll))*k,v=(Z*cos(a.bow)+h*sin(a.bow))*k;
  const x=you.x-mate.x+u*cos(you.a)+v*sin(you.a),z=you.z-mate.z+v*cos(you.a)-u*sin(you.a);
  return [x*cos(mate.a)-z*sin(mate.a),.34+(Y*cos(a.roll)+X*sin(a.roll))*(1+a.squash)+a.lift+
    you.y-waterLevel(you)-buried*1.94+waterLevel(mate),z*cos(mate.a)+x*sin(mate.a)]
}
const between3=(p,q,w)=>p.map((v,i)=>mix(v,q[i],w));
function friendHands(a,spine,facePoint,n,face){
  const {age,bite,take,run,wave,hello}=a;
  const hold=spine(-.078,.873,.69,0),mouth=facePoint(-.024,1.108,.591);
  let fruit=between3(hold,mouth,bite);
  if(take&&age<.23)fruit=between3(offeredBerry(),fruit,ease(age/.23));
  const size=1.06*(1-ease((age-.48)/.22));
  if(age>=0&&size>.01){edge=5;berry(...fruit,size)}
  for(const s of [-1,1]){
    const lead=s<0,w=s===mate.waveSide?wave:0,back=wave-w,reach=lead?take:take*(1-ease((age-.17)/.46));
    const arm=spine(.389*s,.972,.169,0),swing=s*a.swing;
    let elbow=spine(s*(.536+.036*run),.799+.05*run,.215-.176*swing,0);
    let hand=spine(s*(.587+.049*run),.66+.097*run+.103*swing*swing+.014*a.breath,.34-.351*swing,0);
    elbow=between3(elbow,spine(s*.555,1.046,.367,0),w);
    hand=between3(hand,spine(s*(.494+.098*hello),1.313+.04*hello,.747+.052*hello,0),w);
    hand=between3(hand,spine(s*.839,.912,.029,0),back);
    elbow=between3(elbow,spine(s*.62,.927,.107,0),back);
    const rest=max(a.watch,lead?a.listen*.75:a.peek*.76);
    hand=between3(hand,spine(s*.205,.792+.143*a.watch,.524,0),rest);
    elbow=between3(elbow,spine(s*.448,.766,.336,0),rest);
    const tucked=lead?0:take-reach;
    hand=between3(hand,spine(s*.195,.823,.518,0),tucked);
    const grip=fruit.map((v,i)=>v+[s*(.109+.055*size),-.048-.029*bite,-.018][i]);
    hand=between3(hand,grip,reach);
    elbow=between3(elbow,spine(s*.414,.787+.086*bite,.37,0),take);
    edge=8;ball(...arm,.086,.086,.086,n,12);
    tube(arm,elbow,.086,.084,n,12);ball(...elbow,.085,.085,.085,n,12);
    tube(elbow,hand,.084,.072,n,12);
    edge=9;
    // Rotate fingers with the wrist. The free hand fans out in reply.
    const pitch=.29-.59*swing+w*(2.96-.19*hello)+1.08*reach+.71*(rest+tucked);
    const yaw=s*(.11+.42*run+.53*back-1.11*w+.29*w*hello-1.19*(reach+rest+tucked));
    const dx=sin(yaw),dz=cos(yaw),up=sin(pitch),down=cos(pitch);
    function palm(u,v,h){
      const d=v*up+h*down;
      return [hand[0]+u*dz+d*dx,hand[1]-v*down+h*up,hand[2]-u*dx+d*dz]
    }
    ball(...hand,.096,.095,.086,face,14);
    for(let j=-1;j<=1;j++){
      const p=palm(j*.051,.036,.009),end=palm(j*(.061+.021*w),.133-.017*abs(j)-.034*reach,.023+.032*reach);
      tube(p,end,.033,.024,face,8);ball(...end,.024,.025,.024,face,8)
    }
    ball(...palm(-s*.083,-.008,.052),.042,.039,.043,face,10)
  }
}
// Yield softly only if the lens has nowhere left to move, for example
// when the player walks straight back into the shelter.
function friendOpacity(){
  const u=mate.x-you.x,v=mate.z-you.z;
  const side=abs(u*cs-v*sn),along=u*sn+v*cs;
  if(along<.48||along>reach+1.12||side>=1.12)return 1;
  const top=elevation(mate.x,mate.z)+hedgehogHeight-waterLevel(mate);
  const line=camY-(reach-along)*sp/cp;
  return 1-ease((1.12-side)/.57)*ease((along-.48)/.54)
     *ease((reach+1.12-along)/.59)*ease((top+.51-line)/.47)
}
function companion(){
  const opacity=friendOpacity();
  if(opacity<.008)return;
  const a=friendPose(),spine=friendSpine(a);
  const groundY=elevation(mate.x,mate.z),base=groundY+mate.y-waterLevel(mate),turn=mate.a-viewYaw,A=cos(turn),B=sin(turn);
  const x=(mate.x-camX)*cs-(mate.z-camZ)*sn,z=(camX-mate.x)*sn+(camZ-mate.z)*cs;
  let left=W,right=0,top=H,bot=0;
  for(let d of [z-1.12,z+1.12])for(let y of [base-.02,base+hedgehogHeight+.16]){
    const q=F/max(.125,d*cp-(y-camY)*sp),v=cy-(d*sp+(y-camY)*cp)*q;
    left=min(left,W*.5+(x-1.12)*q);right=max(right,W*.5+(x+1.12)*q);
    top=min(top,v);bot=max(bot,v)
  }
  const layer=beginCel(max(0,floor(left-2)),min(W,ceil(right+2)),max(0,floor(top-2)),min(H,ceil(bot+2)));
  if(!layer)return;
  const {px,py,mag}=layer;
  const local=(u,h,v)=>{
    const fall=h<.3?(elevation(mate.x+u*cos(mate.a)+v*sin(mate.a),mate.z+v*cos(mate.a)-u*sin(mate.a))-groundY)*ease((.3-h)/.25):0;
    const d=z+u*B-v*A,b=base+fall+h-camY,q=1/(d*cp-b*sp||1e-8);
    return [px+(x+u*A+v*B)*mag*q,py-(d*sp+b*cp)*mag*q,q]
  };
  rig=(u,h,v)=>local(...spine(u,h,v));
  const n=0x806e69,face=0xcbb4ab,ink=0x27191e;
  edge=4;
  const rows=[];
  for(const [h,w,r,f] of mantle){
    const row=[],last=rows[rows.length-1];
    for(let i=0;i<36;i++){
      const a=i*TAU/36;
      row.push(vertex(w*sin(a),h,f+r*cos(a)))
    }
    if(last)for(let i=0;i<36;i++){
      const j=(i+1)%36;
      quad(last[i],last[j],row[j],row[i],tint(n,.994+.008*sin((i+.5)*TAU/36)))
    }
    rows.push(row)
  }
  if(z>.65&&rows.every(row=>row.every(p=>p[2]>0&&p[2]<=8)))quills(rows);
  // A single continuous pale patch reaches from the belly to the ears.
  const bib=[[.185,.035],[.195,.214],[.225,.381],[.275,.516],[.34,.62],[.392,.681],[.49,.733],[.545,.75],[.615,.748],[.68,.74],
    [.76,.729],[.86,.694],[.96,.683],[1.045,.681],[1.117,.67],[1.19,.686],[1.235,.741],[1.32,.877],[1.386,.913],[1.428,.916],[1.442,.918]];
  // Favour a three-quarter view when seen in profile, as for the mole.
  const facing=turn+atan2(x,z)+a.turn,bias=-(.703-.038*a.take)*sin(facing)*abs(sin(facing))*ease((cos(facing)+.945)/.87);
  let last;
  for(const [h,span] of bib){
    const k=mantle.findIndex(p=>p[0]>=h),a=mantle[k-1],b=mantle[k],s=(h-a[0])/(b[0]-a[0]);
    const row=[],w=mix(a[1],b[1],s)+.009,r=mix(a[2],b[2],s)+.009,f=mix(a[3],b[3],s);
    for(let i=0;i<=26;i++){
      const t=i/13-1,theta=t*span+bias*(.55+.45*ease((h-.65)/.57));
      row.push(vertex(w*sin(theta),h-.043*t*t*ease((h-1.21)/.22),f+r*cos(theta)));
      if(i&&last)quad(last[i-1],last[i],row[i],row[i-1],color(face))
    }
    last=row
  }
  const co=cos(bias),si=sin(bias);
  const facePoint=(u,h,v)=>spine(u*co+v*si,h,v*co-u*si,1);
  rig=(u,h,v)=>local(...facePoint(u,h,v));
  edge=4;
  const {blink,smile,chew,bob}=a;
  for(const side of [-1,1]){
    ball(side*.352,1.298,.304,.063,.078,.051,face,14);
    const eye=side*.073;
    if(blink>.68)stroke([[eye-.029,1.361,.469],[eye,1.372,.474],[eye+.029,1.361,.469]],.007,ink);
    else ball(eye,hedgehogEyes,.469,.021+.009*blink,.036-.033*blink,.021,ink,12)
  }
  tube([0,1.276,.419],[0,1.299,.557],.044,.021,face,14);
  ball(0,1.302+.006*bob,.557,.057,.032,.046,ink,14);
  const width=.083+.017*smile-.057*chew,lip=1.176+.019*chew+.01*bob;
  const curve=[];
  for(let i=-5;i<=5;i++){
    const u=i/5;
    curve.push([u*width,lip+(.041+.014*smile-.034*chew)*u*u,.462-.008*u*u])
  }
  stroke(curve,.009,ink);
  const open=clip(smile+.85*a.bite);
  if(open>.06)ball(0,lip-.012*open,.464,width*.71,.034*open,.009,ink,14);
  for(const side of [-1,1]){
    const foot=friendFoot(side),c=cos(foot.pitch),s=sin(foot.pitch);
    rig=local;edge=5;
    tube([side*.18,.234+a.lift,foot.z*.54],[side*.193,.066+foot.lift,foot.z-.036],.092,.075,black,10);
    rig=(u,h,v)=>local(side*.193+u,.057+foot.lift+h*c-v*s,foot.z+v*c+h*s);
    ball(0,0,0,.164,.063,.213,black,16)
  }
  rig=local;
  friendHands(a,spine,facePoint,n,face);
  endCel(layer,8,opacity)
}
function can(x,y,z,s){
  const blue=0x294474;
  lathe(x,y,z,[[0,0],[0,.29],[.46,.29],[.46,.232],[.421,.23],[.421,0]].map(([a,b])=>[a*s,b*s]),blue,30);
  let prev;
  for(let i=0;i<=10;i++){
    let a=PI*i/10,p=[x+.26*s*cos(a),y+s*(.44+.313*sin(a)),z];
    if(i)tube(prev,p,.043*s,.043*s,blue);prev=p
  }
  tube([x,y+.13*s,z+.18*s],[x,y+.47*s,z+.62*s],.105*s,.047*s,blue);
  tube([x,y+.47*s,z+.62*s],[x,y+.547*s,z+.694*s],.05*s,.168*s,blue);
  tube([x,y+.548*s,z+.694*s],[x,y+.562*s,z+.713*s],.165*s,.017*s,0x829cbd,17);
  for(let i=0;i<8;i++){
    const a=TAU*i/8;
    ball(x+.096*s*cos(a),y+(.556+.078*sin(a))*s,z+(.71-.057*sin(a))*s,.011*s,.011*s,.011*s,0x243450,5)
  }
}
const loam=new Uint32Array(256*512);
function paintSoil(){
  const R=rand(63),grain=wash(32,981);
  for(let y=0;y<512;y++)for(let x=0;x<256;x++){
    const shade=.56+.23*grain(x/13,y/13)+.18*(R()-.5);
    loam[x+y*256]=blend(0xff1a2647,0xff4a75a5,shade)
  }
  // Offset, irregular blots, spaced more closely than the clods at the lip.
  const clods=[0x3c241d,0x563222,0x9c5e36,0xbd8052,0xdfaa6e,0xf2c283,0x935438];
  for(let j=0;j<24;j++)for(let i=0;i<13;i++){
    const u=(i+.28+.43*(j%2)+.77*(R()-.5))*20,v=(j+.1+.77*R())*22;
    const r=4.8+R()*6.06,s=r*(.74+R()*.33),hue=clods[floor(R()**.88*clods.length)];
    for(let y=max(0,floor(v-s-3));y<min(512,v+s+3);y++)for(let x=max(0,floor(u-r-3));x<min(256,u+r+3);x++){
      const d=((x-u)/r)**2+((y-v)/s)**2+.32*grain(x/5,y/5)+.22*(R()-.5);
      const k=x+y*256;
      if(d<1.38)loam[k]=blend(loam[k],tint(hue,1+.17*(R()-.5)),clip((1.38-d)*1.4)*.9)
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
      const p=woodPoint(sin(a)*size,y+.016*sin(a*8),cos(a)*size,(i/42)*768+11*sin(a*7),376-y*163+6*sin(6*a));
      row.push(p);
      if(!prev||!i)continue;
      const k=1.008+.097*sin(a)-.11*ease((.35-y)/.32);
      woodFace(prev[i-1],prev[i],p,k,0,loam);
      woodFace(prev[i-1],p,row[i-1],k,0,loam)
    }
    prev=row
  }
  lathe(0,0,0,[[1.077,.523],[.88,.411],[.877,0]],0x321f19,29);
  const palette=[0x73432a,0xd8995d,0xad6d46,0x613722,0x905637];
  for(let i=0;i<76;i++){
    const a=i*2.3999,h=i<29?1.063:i<54?.019:R()*1.08;
    const r=i<29?.605:i<54?1.42+.41*R():1.481-h*.769,w=.033+R()*.068;
    ball(r*cos(a),h,r*sin(a),w*1.14,w*.84,w,palette[floor(R()*5)],5)
  }
}
// Two pairs of wings rotate about the thorax. A bent leg carries the
// weight of the visitor when the lowest bluebell nods.
function winged(){
  const k=bellMotion,rest=k.rest,flap=homeWingAngle(),low=1-rest;
  const f=flap*.96+.063*rest,heading=mix(.22+.61*sin(.77*t-2.37),.95+.059*sin(t*4.2),rest);
  const x=butterfly.x,z=butterfly.z;
  place(x,butterfly.y+elevation(x,z),z,heading,.91);edge=1;
  const wing=(side,large)=>{
    const u=side*cos(f),v=sin(f);
    const pt=(s,b)=>{
      const r=large?.56:.303;
      return [(s*r+.008)*u,(s*r+.008)*v+(large?.015:-.045)+.058*b,
        (large?-.019:-.165)-s*(large?.17:.083)+b*(large?.185:.129)+.098*(s-.5)**2]
    };
    let last;
    const c=vertex(...pt(.46,0));
    // The upper wing has a full leading edge with a round, off-centre apex.
    for(let i=0;i<=26;i++){
      const a=i/26*TAU,s=(1+cos(a))*.5,b=sin(a)*(.75+s*.46);
      const p=vertex(...pt(s,b));
      if(i)tri(c,last,p,color(large?(side>0?0xf9c01a:0xf3b10f):0xe7971e));
      last=p
    }
    const p=pt(.63,.08);
    ball(...p,large?.032:.019,large?.029:.018,large?.031:.018,0x231828,7)
  };
  for(const s of [-1,1]){wing(s,false);wing(s,true)}
  tube([0,.001,-.017],[0,-.055,-.29],.076,.023,0x432919,8);
  ball(0,0,0,.076,.083,.15,0x312123,9);
  ball(0,.066+.024*low,.134,.112,.104,.114,0x20161a,12);
  for(const s of [-1,1]){
    const a=.069+.024*low;
    ball(.05*s,a+.026,.218,.048,.057,.032,0xfff6df,10);
    ball(.048*s,a+.011,.247,.021,.032,.016,0x22181a,8);
    stroke([[.045*s,a+.079,.153],[.09*s,a+.161,.225],[.16*s,a+.221,.32]],.007,dark);
    ball(.16*s,a+.221,.32,.014,.014,.017,black,6);
    const front=.06+.07*low*sin(11*t+s*1.7);
    stroke([[.033*s,-.035,-.054],[.075*s,-.097,-.1],[.076*s,-.152,-.038]],.014,dark);
    stroke([[.05*s,-.015,.02],[.103*s,-.056,.088],[.068*s,-.148+front*low,.127]],.013,dark)
  }
  ball(0,.04+.024*low,.249,.031,.023,.023,0x391926,7);
  place();edge=2
}
