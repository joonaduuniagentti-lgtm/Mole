'use strict';
const PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,sqrt,hypot}=Math;
const clamp=(n,l=0,h=1)=>max(l,min(n,h)),mix=(a,b,t)=>a+(b-a)*t;
const ease=n=>(n=clamp(n),n*n*(3-2*n));
const arc=n=>sin(PI*clamp(n));
const ink='#201819',coat='#19171b',belly='#70696a',rose='#cb7771',ivory='#fff9ed';
let c;
const paths=new Map();
function line(d,f=null,s=ink,w=1.6){
  if(typeof d=='string'){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    d=paths.get(d);
  }
  if(f){c.fillStyle=f;c.fill(d)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(d)}
}
function curve(a,s=ink,w=1.6){
  c.beginPath();c.moveTo(a[0],a[1]);
  if(a.length===8)c.bezierCurveTo(...a.slice(2));
  else if(a.length===6)c.quadraticCurveTo(...a.slice(2));
  else for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
  c.strokeStyle=s;c.lineWidth=w;c.stroke();
}
function oval(x,y,a,b,f,s=null,w=1,r=0){
  c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function local(x=0,y=0,r=0,sx=1,sy=sx){
  c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);
}
function end(){c.restore()}
function shadow(x,y,w,h=6){oval(x,y,w,h,'#33210f42')}
function hand(x,y,r=0,s=1,mirror=1,f=rose){
  local(x,y,r,s*mirror,s);
  line('M-8 -3 Q-2 -6 9 -3 C15 -1 19 10 18 14 Q17 19 13 16 C14 23 9 25 6 22 C6 28 -1 28 -3 23 Q-5 27 -9 24 Q-14 20 -15 12 Q-23 13 -19 6 Q-15 -1 -8 -3Z',f,ink,1.45);
  line('M-3 23 Q-7 17 -7 12 M6 22 Q4 14 2 11 M13 16 Q12 11 9 8',null,'#502f31',1.25);
  end()
}
function limb(x,y,tx,ty,bend,w=18,f=coat){
  const a=[x,y,(x+tx)/2+bend,(y+ty)/2+abs(bend)*.6,tx,ty];
  curve(a,'#170f14',w+2.6);curve(a,f,w)
}
function foot(x,y,r,far){
  local(x,y,r);
  line('M-14 -11 Q-6 -20 7 -14 L13 -6 Q16 0 7 0 L-11 0 Q-16 -2 -14 -11',coat);
  line('M-5 -1 C-5 -8 3 -12 7 -12 C12 -12 21 -9 21 -3 Q20 0 17 0Z',far?'#995955':rose,ink,1.35);
  line('M15 0 Q16 -5 13 -7 M9 0 Q10 -4 8 -6',null,'#603834',1.1);end()
}
function fruit(x,y,s=1,r=0){
  local(x,y,r,s);
  line('M-5 -14 Q-21 -23 -16 -25 L-6 -23 Q-10 -38 -3 -33 L2 -24 Q9 -37 11 -29 L9 -22 Q24 -27 13 -16 L6 -12Z','#406037',ink,1.4);
  line('M0 -18 C24 -23 25 -2 13 11 Q-1 27 -13 11 C-25 -5 -20 -21 0 -18Z','#e64022','#782615',1.55);
  for(let [a,b] of [[-12,-6],[-4,-11],[6,-10],[13,-4],[-6,0],[4,-1],[0,9],[8,6]])oval(a,b,1.55,2.4,'#ffde81');
  end()
}
function kettle(x,y,r){
  local(x,y,r);
  line('M-26 -21 C-29 -75 29 -77 28 -20 L19 -19 C19 -66 -20 -60 -18 -18Z','#294983',ink,2);
  line('M-28 -27 L28 -27 L28 3 L66 -34 L76 -25 L28 19 L25 25 Q0 32 -26 26Z','#264784',ink,2);
  line('M65 -26 L54 -47 Q80 -48 88 -18 L72 -17Z','#34538d',ink,2);
  oval(71,-34,22,4,'#7291c2',ink,1.5,.72);
  for(let i=-1;i<=1;i++)oval(71+i*9,-34+i*7,1.4,1.4,ink);
  line('M-22 -22 H22 L14 -9 Q0 -11 -22 -22','#4d72ad',null);
  end()
}
function face(p,side,lean){
  const center=10+side*12,tilt=p.tilt||0;
  local(center,-103,tilt);
  const shut=p.closed;
  for(let i of [-1,1]){
    let x=i*(9.6-side*1.6), y=-13+i*side;
    if(shut)curve([x-5,y+2,x,y+(p.sleep?7:-4),x+5,y+2],ivory,1.8);
    else {
      let w=5.8-side*(i===1?1.5:.2);
      local(x,y,-.04+i*.09+side*.14);
      oval(0,0,w,11.8,ivory,'#130f14',1);
      oval(clamp((p.look??.3)*3-i*.9,-w+1.5,w-1.6),clamp(5+(p.gaze||0)*6,-5,7),2.6,5.1,'#1c151b');
      end()
    }
  }
  local(side*12,4,-.17*side);
  line('M-11 0 Q-8 9 0 7 Q8 6 10 -1 Q0 -6 -11 0Z','#211619',null);
  oval(0,0,8.2,4.4,'#f03716','#180f10',1.6);
  oval(-2,-1.7,2.9,.8,'#ff9b53');
  if(p.oh)oval(0,14,2.9,4,ink);
  else if(!p.sleep){
    if(p.smile)line('M-10 10 Q-1 17 7 10 Q-1 30 -10 10Z','#422126',ink,1.2);
    else curve([-8,10,-3,19,6,11],ink,1.45);
  }
  for(let i of [-1,1]){
    const len=i<0?1:1-side*.32;
    curve([i*5,4,i*17*len,6,i*28*len,14],ink,1.25);
    curve([i*4,5,i*15*len,11,i*20*len,22],ink,1.25)
  }
  end();end()
}
const strides=[
  [22,0,-.12,-20,-2,.35,0,0],
  [13,0,0,-14,-9,.76,-4,0],
  [0,0,0,3,-13,.33,1,1],
  [-15,-4,.56,19,-10,-.3,7,3],
  [-21,-7,.6,25,-5,-.35,6,3]
];
function player(x,y,s,dir,p={}){
  const walking=p.step!=null,phase=p.step||0;
  let [a,b,r,d,e,u,lift]=strides[phase%5];
  if(phase>=5)[a,b,r,d,e,u]=[d,e,u,a,b,r];
  const jump=p.jump||0,wave=p.wave||0,reach=p.reach||0,duck=p.duck||0;
  const side=(walking||jump||reach||p.pour!=null||p.carry) ? .94 : p.side||0;
  const lean=walking?.065:0, breathe=sin(p.t*3)*1.3;
  local(x,y,0,s*dir,s);
  if(!p.peek){
    if(walking){foot(a,b,r,true);foot(d,e,u,false)}
    else if(jump){foot(22,-6,-.42,true);foot(-24,-3,.55,false)}
    else{foot(14,-1,0,true);foot(-19,0,0,false)}
  }
  local(0,-(walking?lift:0),lean+duck*.45+(p.tilt||0)*.26,1+duck*.18,1-duck*.31+breathe*.006);
  const swing=walking?cos((phase+1)*TAU/10):0;
  let fx=47+9*side+reach*14,fy=-61-22*side;
  if(walking){fx=32+21*swing;fy=-68-13*abs(swing)}
  if(jump){fx=63;fy=-102}
  if(p.carry){fx=63;fy=-66}
  if(p.pour!=null){fx=64;fy=-116}
  if(!p.peek){
    limb(20,-79,fx,fy,10,17);
    hand(fx,fy,side?-1:-.42,.84,-1)
  }
  line('M-37 -110 C-40 -139 -23 -155 -2 -155 C21 -156 36 -138 36 -112 C35 -89 36 -80 42 -68 C58 -34 39 -5 6 -7 C-32 -6 -51 -22 -49 -50 C-48 -69 -35 -80 -37 -110Z',coat,'#100e11',1.85);
  local(6+side*13,0,0,1-side*.33,1);
  line('M-16 -86 C-16 -101 -11 -105 4 -104 C22 -103 26 -98 28 -85 C30 -70 43 -57 36 -35 C31 -17 13 -13 -3 -15 C-29 -19 -33 -42 -26 -60 Q-17 -75 -16 -86Z',belly,'#191419',1.4);
  end();
  for(let i=0;i<3;i++){
    let q=sin(p.t*5+i*.5)*2-lean*65;
    curve([-4+i*5,-154,-6+i*5+q*.5,-170,-16+i*13+q,-177-(i===1?4:0)],ink,1.75)
  }
  face(p,side,lean);
  if(!p.peek){
    let hx=-47,hy=-56,rot=.36;
    if(walking){
      hx=-22-swing*37;hy=-56-abs(swing)*10;
      rot=swing*1.12
    }
    if(jump){hx=-64;hy=-101;rot=2}
    if(wave){hx=-49-11*wave;hy-=66*wave;rot=.35+wave*(2.62+sin(p.t*14)*.45)}
    if(reach){hx=mix(hx,43,reach);hy-=30*reach;rot-=1.7*reach}
    if(p.carry){
      hx=44;hy=-59;rot=-1.42;
      fruit(59,-77,1.04,.1)
    }
    if(p.pour!=null){
      local(69,-77,p.pour*.76);
      kettle(0,0,0);
      hand(1,-55,-.28,.92);
      end();hx=51;hy=-49;rot=-1.22;
    }
    const root=-23-side*4;
    limb(root,-78,hx,hy,-8,19);
    oval(root+1,-79,10.2,12,coat);
    hand(hx,hy,rot,.96);
  }
  end();end()
}
