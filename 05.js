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
function model(){
  const stride=sin(travel*5.2)*move,bob=abs(stride)*.075,sway=sin(t*3)*.008;
  const air=you.y>.03, wave=act==='hi'||act==='fly',wa=wave?sin(PI*clip(elapsed/1.48)):0;
  const grab=act==='pick'?sin(PI*clip(elapsed/.77))**2:0;
  const bite=act==='eat'?sin(PI*clip(elapsed/.81)):0;
  const offer=act==='give'?sin(PI*clip(elapsed/.84)):0;
  const pour=act==='pour'?clip(elapsed*3)*clip((2.4-elapsed)*3):0;
  const rhythm=sin(t*1.6);
  const shut=(t+1.9)%4.5<.118||act==='sleep'||bite>.84;
  const glance=inside?0:clip((5.5-length2(you,butterfly))/3)*(1-move)*(carry||act&&act!=='fly'?0:1);
  const gazeX=clip((butterfly.x-you.x)*cos(you.a)-(butterfly.z-you.z)*sin(you.a),-1,1);
  const gazeY=clip((butterfly.y-1.21)*1.44,-1,1);
  place(you.x,you.y+bob+sway-buried*1.94-waterLevel(you),you.z,you.a);
  edge=1;
  if(buried>.97)return;
  for(let side of [-1,1]){
    let z=.045+side*stride*.211,y=.086+max(0,side*cos(travel*5.2)*move*.155)-bob*.64;
    if(air){z+=.15*side;y+=.08}
    ball(.162*side,y,z,.153,.094,.185,black,12);
    ball(.17*side,y-.013,z+.10,.126,.069,.118,skin,10);
    for(let i=-1;i<=1;i++)ball(.17*side+.068*i,y-.019,z+.192-abs(i)*.02,.045,.049,.051,skin,7)
  }
  pose(.088*move+.49*grab+.09*offer-.074*bite-.047*glance+.013*rhythm,
       .042*stride+.017*rhythm-.037*wa);
  const rings=[[.101,0],[.128,.195],[.203,.325],[.324,.421],[.476,.473],[.63,.465],[.79,.415],[.94,.37],[1.08,.365],[1.23,.374],[1.36,.355],[1.465,.309],[1.55,.238],[1.603,.147],[1.629,.065],[1.635,0]];
  lathe(0,0,0,rings,black,32,null,.22);
  const bib=[[.18,.278,0],[.211,.342,.45],[.275,.396,.675],[.348,.444,.75],[.49,.482,.76],[.635,.472,.727],[.79,.421,.638],[.94,.377,.53],[1.025,.375,.48],[1.09,.372,.378],[1.114,.378,.21],[1.119,.378,0]];
  let last;
  for(const [h,r,theta] of bib){
    const row=[];
    for(let i=0;i<=18;i++){
      const a=theta*(i/9-1);
      row.push(vertex(r*sin(a),h,r*cos(a)+.008));
      if(i&&last)quad(last[i-1],last[i],row[i],row[i-1],tint(0x736d70,1.04-i*.007))
    }
    last=row
  }
  for(const side of [-1,1]){
    const x=side*.095;
    if(shut)stroke([[x-.05,1.233,.372],[x,1.247,.389],[x+.05,1.233,.372]],.012,white);
    else{
      ball(x,1.244,.363,.061,.123,.039,white,16);
      const look=mix(carry||grab||pour?-.99:-.53+.24*rhythm,gazeY,glance);
      ball(x-side*.008+mix(sin(t*.97)*.012,.025*gazeX,glance),1.243+look*.049,.40,.028,.052,.014,0x16131a,12);
    }
    for(let i=0;i<2;i++){
      stroke([[side*.035,1.077,.395],[side*(.167-.033*i),1.032-i*.023,.430],[side*(.301-.069*i),.982-i*.072,.465]],.007,dark)
    }
  }
  ball(0,1.082,.399,.109,.065,.074,dark,14);
  ball(0,1.092,.441,.088,.047,.061,0xf23816,16);
  ball(-.016,1.11,.495,.026,.008,.009,0xff9b54,7);
  stroke([[-.083,.999,.388],[-.04,.967,.393],[0,.959,.397],[.036,.968,.393],[.082,1,.388]],.009,0x231218);
  if(wave)ball(0,.962,.395,.053,.041,.016,0x521e23,10);
  for(let i=-1;i<=1;i++)stroke([[.042*i,1.61,0],[.062*i-.009,1.74,0],[.129*i-.023+.02*stride,1.857-.035*abs(i),-.02]],.0095,black);
  for(let side of [-1,1]){
    const reach=carry||act==='pour'||act==='give'||act==='pick'||act==='eat';
    let lift=air?.8:side===-1?wa:0;
    let a=[side*.328,.815,0],b=[side*(.475+.1*lift),.679+.4*lift,-.164*side*stride];
    let h=[side*(.50+.162*lift),.532+.087*abs(stride)+.754*lift,.109-.345*side*stride];
    if(wa&&side<0)h[0]+=.146*sin(elapsed*15)*wa;
    if(reach){
      const ext=grab*.15+offer*.21;
      b=[side*.417,.69-.08*grab+.17*bite,.32+ext*.6];
      h=[side*.17,.74-.17*grab+.171*bite+.063*offer,.601+ext];
      if(act==='pour')h=[side*.19,side===1?1.03+.086*pour:.74,.68+.085*pour]
    }
    tube(a,b,.116,.11,black,10);ball(...b,.108,.107,.11,black,8);tube(b,h,.109,.086,black,10);
    ball(...h,.141,.132,.122,skin,12);
    for(let i=-1;i<=1;i++){
      const u=[h[0]+i*.073,h[1]+(reach?-.01:lift>.45?.101:-.093),h[2]+(reach?.087:.036)];
      ball(...u,.051,.068,.062,skin,9);
      if(i<1)stroke([[u[0]+.036,u[1],u[2]+.051],[u[0]+.036,u[1]+(lift>.45?-.077:.078),u[2]+.073]],.005,0x7d4039)
    }
    ball(h[0]-side*.108,h[1]+.031,h[2]+.052,.07,.08,.063,skin,8)
  }
  if(carry&&act!=='pour')berry(0,.89-.17*grab+.12*bite+.063*offer,.655+grab*.15+offer*.21-.055*bite,1.15);
  pose();
  if(act==='pour'){
    pose(.57*pour,0,1.01,.71,true);
    can(0,.74+.086*pour,.695,.76);pose()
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
