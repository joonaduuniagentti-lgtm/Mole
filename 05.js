'use strict';
const screenArea=document.querySelector('main'), canvas=document.querySelector('canvas'),nav=document.querySelector('nav');
let c=canvas.getContext('2d',{alpha:false});
const $=s=>document.getElementById(s);
const field=new Image(),room=new Image();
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

const black=0x1e1b20,skin=0xd48177,dark=0x1a1215,white=0xfffaeb;
const you={x:0,z:1.55,y:0,a:.3},mate={x:-4.8,z:-.2,y:0,a:1},home={x:-2.22,z:-.84},pot={x:2.24,z:.4},patch={x:3.47,z:.05},fruit={x:6.7,z:-3.45};
let t=0,travel=0,move=0,vy=0,carry=false,eaten=-10,following=false,wet=-60,inside=false,night=false,dim=0,act='',elapsed=0,buried=0,down=false;
let shadowSeed=rand(7),butterfly={x:1.25,z:-1.6,y:2.2};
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
  const shut=t%4.5<.12||act==='sleep';
  origin(you.x,you.y+bob+sway-buried*1.94,you.z,you.a);
  edge=1;
  if(buried>.97)return;
  for(let side of [-1,1]){
    let z=.045+side*stride*.211,y=.086+max(0,side*cos(travel*5.2)*move*.155)-bob*.64;
    if(air){z+=.15*side;y+=.08}
    ball(.162*side,y,z,.153,.094,.185,black,12);
    ball(.17*side,y-.013,z+.10,.126,.069,.118,skin,10);
    for(let i=-1;i<=1;i++)ball(.17*side+.068*i,y-.019,z+.192-abs(i)*.02,.045,.049,.051,skin,7)
  }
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
      const look=act==='fly'?1:-1;
      ball(x-side*.009+sin(t*.97)*.012,1.243+look*.047,.40,.028,.052,.014,0x16131a,12);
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
    const reach=carry||act==='pour'||act==='give';
    let lift=air?.8:side===-1?wa:0;
    let a=[side*.328,.815,0],b=[side*(.475+.1*lift),.679+.4*lift,-.164*side*stride];
    let h=[side*(.50+.162*lift),.532+.087*abs(stride)+.754*lift,.109-.345*side*stride];
    if(reach){
      b=[side*.43,.69,.32];h=[side*.155,act==='pour'&&side===1?1.01:.74,.601]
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
  if(carry&&act!=='pour')berry(0,.89,.655,1.15);
  if(act==='pour')can(0,.74,.695,.76);
}
function companion(){
  origin(mate.x,mate.y,mate.z,mate.a,.98);edge=1;
  const n=0x826b63,face=0xc9afa1;
  for(let i of [-1,1])ball(.18*i,.075,.09+i*mate.step,.155,.078,.185,black,8);
  lathe(0,0,0,[[.07,0],[.1,.24],[.24,.47],[.46,.51],[.73,.442],[1.16,.395],[1.42,.395],[1.605,.273],[1.682,0]],n,21);
  ball(0,.645,.24,.31,.507,.249,face,14);
  ball(0,1.146,.23,.331,.325,.28,face,15);
  lathe(0,0,0,[[1.31,.453],[1.44,.423],[1.58,.346],[1.68,.22],[1.725,0]],n,22);
  for(let i=-6;i<=6;i++){
    const u=i*.36;
    tube([sin(u)*.46,1.319,cos(u)*.46],[sin(u)*.379,1.53,cos(u)*.379],.008,.005,0x39271e)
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
function hill(){
  edge=2;origin(home.x,0,home.z);
  lathe(0,0,0,[[0,1.54],[.22,1.26],[.73,.95],[1.05,.65],[1.08,.479],[.83,.444],[.822,0]],0xa66940,36,(j,a,col)=>j>4?0x301b18:col);
  const R=rand(63),palette=[0x8c4a2e,0x995839,0xbc8253,0x744024,0xb87449];
  for(let i=0;i<209;i++){
    const a=i*2.3999,h=R()*1.08,r=1.48-h*.77+R()*.044,w=.062+R()*.096;
    let x=r*cos(a),z=r*sin(a);
    if((x*sn+z*cs)<-.37)continue;
    ball(x,h,z,w,w*.84,w,palette[floor(R()*5)],6)
  }
  for(let i=0;i<42;i++){
    const a=i*2.39,w=.03+.061*R();
    ball(.644*cos(a),1.069,.644*sin(a),w,w,w,0x88512f,6)
  }
}
function winged(){
  const f=.24+.91*abs(cos(t*10));
  origin(butterfly.x,butterfly.y,butterfly.z,yaw+.3,.89);edge=1;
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
