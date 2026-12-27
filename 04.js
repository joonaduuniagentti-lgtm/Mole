'use strict';
const PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,sqrt,hypot}=Math;
const clamp=(n,l=0,h=1)=>max(l,min(n,h)),mix=(a,b,t)=>a+(b-a)*t;
const ease=n=>(n=clamp(n),n*n*(3-2*n));
const arc=n=>n>0&&n<1?sin(PI*n):0;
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
      oval(clamp((p.look??.3)*2.1-i*.52,-w+1.5,w-1.6),clamp(5+(p.gaze||0)*6,-5,7),2.6,5.1,'#1c151b');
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
  if(p.sleep){fx=24;fy=-66}
  if(p.carry){fx=63;fy=-66}
  if(p.pour!=null){fx=80+22*p.pour;fy=-122}
  if(!p.peek){
    limb(20,-79,fx,fy,10,17);
    if(p.pour==null)hand(fx,fy,side?-1:-.42,.84,-1)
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
    if(p.sleep){hx=7;hy=-60;rot=-1.38}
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

function friend(x,y,t,p={}){
  const swing=p.step||0, brown='#887069',cream='#c7a99a';
  local(x,y,0,p.dir||1,1);
  shadow(0,0,49);
  local(0,-abs(swing)*7,-.04+.07*swing+p.nod*.13,1.15,1.15+sin(t*3)*.008);
  line('M-42 -16 Q-39 -2 -32 0 H-6 Q-9 -13 -18 -14Z',ink);
  local(17*swing,-abs(swing)*5,-swing*.04);
  line('M-2 -14 L4 0 H32 Q30 -12 16 -14',ink); end();
  line('M-51 -60 C-38 -99 -55 -157 0 -163 Q42 -167 52 -126 L38 -123 C28 -88 60 -66 43 -28 C25 14 -68 7 -51 -60Z',brown,ink,1.9);
  line('M38 -123 Q24 -118 8 -118 C-3 -119 -5 -111 -9 -113 C-25 -125 -27 -100 -13 -102 C-31 -66 -35 -9 12 -11 Q59 -14 42 -71 L34 -100 Q50 -102 56 -114 Q43 -111 37 -112Z',cream,null);
  line('M38 -124 Q35 -115 37 -112 L56 -114 Q51 -104 37 -101 C34 -82 51 -68 46 -44',null,ink,1.65);
  oval(54,-113,5,3.8,ink,null,0,-.22);
  for(let i=0;i<14;i++){
    let a=-.42-i*.188;
    curve([2+51*cos(a),-115+48*sin(a),1+(i%2?40:38)*cos(a),-114+36*sin(a)],'#3e2a24',1.45)
  }
  for(let i=0;i<11;i++){
    let a=i/10,xx=-43-10*sin(a*PI)+max(0,a-.75)*77, yy=-103+i*8.9;
    curve([xx,yy,xx+9,yy+3-10*a],'#3e2a24',1.4);
  }
  if(p.closed)line('M12 -109 Q15 -104 19 -109 M26 -111 Q29 -107 32 -112',null,ink,1.8);
  else {oval(16,-109,2.4,4,ink);oval(29,-111,2.15,3.8,ink)}
  if(p.eat)oval(29,-97,4.7,4.5,'#4e261f',ink);
  else line('M17 -98 Q26 -88 34 -100 Q29 -86 22 -91Z',ink,ink,1);
  if(p.eat||p.hold){
    limb(27,-73,61,-85,8,14,brown);
    fruit(56,-83-11*p.nod,.91,-.26);
  }
  let tx=p.eat||p.hold?42:p.wave?55:0,ty=p.eat||p.hold?-68-12*p.nod:p.wave?-86:-45;
  limb(-20,-79,tx,ty,-4,18,brown);
  hand(tx,ty,p.eat||p.hold?-2.25:p.wave?-2.6:-.32,.68,-1,cream);
  end();end()
}
function fly(x,y,t,dir,s=1){
  local(x,y,sin(t*6)*.14,s*dir,s);
  const a=.5+.5*sin(t*24);
  for(let i of [1,-1]){
    local(-2,1,-.28+(i>0?1-a:a)*1.1,i===1?.82:1,i===1?.91:1);
    line('M1 0 C-21 -10 -54 -14 -54 0 C-56 15 -13 21 1 0Z','#f0a421',ink,1.7);
    oval(-38,5,2,1.65,ink);
    line('M0 2 C-28 7 -63 6 -60 -10 C-58 -30 -38 -57 -24 -54 C-11 -52 -3 -20 0 2Z',i===1?'#e7a312':'#ffc62b',ink,2);
    oval(-31,-22,2.75,2.4,ink);end()
  }
  line('M-2 0 Q-8 12 -24 9 L-14 3Z','#594033');
  line('M-13 6 Q-15 17 -8 16 M-7 6 L-2 13 L3 11 M-2 1 Q13 9 22 -6',null,ink,3.5);
  oval(5,-7,11,12,ink);
  oval(8,-4,8,7,'#ebc4a0');
  for(let i=0;i<2;i++){
    oval(7+i*6,-10,3.6,5.5,ivory,ink,1.25);
    oval(8+i*6,-9,1.7,2.7,ink);
    curve([6+i*5,-17,13+i*11,-27+i*7,24+i*11,-32+i*9],ink,1.3);
    oval(24+i*11,-32+i*9,1.7,1.7,ink)
  }
  curve([5,-3,8,1,13,-4],ink,1.1);oval(15,-6,2.8,2,ink);
  end()
}
function rng(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function mound(){
  const R=rng(391);
  const soil=['#75402a','#975532','#a26240','#8a492c','#b5794c','#673522','#814730'];
  const layer=document.createElement('canvas');
  layer.width=840;layer.height=356;
  const old=c;c=layer.getContext('2d');c.scale(2,2);c.translate(210,144);
  oval(0,2,171,13,'#64452a35');
  line('M-170 0 C-104 -5 -95 -117 -53 -116 L56 -115 C105 -114 95 -23 169 0 Q124 16 -170 0Z','#b07446',null);
  function pebble(x,y,r){
    local(x,y,R()*1.1-.55,1,.75+R()*.33);
    oval(0,0,r,r,soil[Math.floor(R()*soil.length)]);
    oval(-r*.15,-r*.25,r*.65,r*.52,'#ffd29634');
    for(let i=0;i<6;i++)oval((R()-.5)*r*1.3,(R()-.5)*r*1.3,R()*1.6,.6,R()>.4?'#461e162b':'#ffd99366');
    end()
  }
  for(let j=0;j<12;j++){
    const w=58+j*6.2+j*j*.35;
    for(let x=-w;x<w;x+=8+R()*7){
      pebble(x+R()*4,-112+j*10.6+R()*6,5+R()*6)
    }
  }
  for(let i=0;i<220;i++)pebble((R()-.5)*375,R()*23-2,1.1+R()*3.4);
  for(let i=0;i<7400;i++){
    const v=R();
    oval((R()-.5)*(99+v*176),v*121-110,R()*1.5,R()*1.8,R()>.5?'#ffdab51f':'#43201425')
  }
  c=old;
  return layer
}
function flower(x,y,h,col,t,amount,seed){
  let g=ease(amount*1.7),bud=ease((amount-.36)*1.8),b=sin(t*1.8+seed)*4+sin(seed*22)*10;
  local(x,y);
  const top=-15-h*g;
  curve([0,0,b*.25,top*.65,b,top],'#344822',3.3);
  for(let i of [-1,1]){
    local(0,-4-h*g*(i>0?.2:.31),.35*i,i*(.73+.27*g),.65+g*.35);
    line('M0 0 Q-8 -21 19 -37 Q21 -15 0 0','#466431','#384724',1.1);
    curve([1,0,8,-23,15,-30],'#9da355',1);end()
  }
  local(b,top,0,.53+bud*.47,.52+bud*.5);
  line('M0 3 Q-15 -4 -10 -15 L-4 -9 L0 -19 L5 -10 L11 -14 Q11 -2 0 3','#365029','#364221',1.2);
  if(bud>0){
    local(0,-12*bud,t*.05+seed,bud);
    for(let i=0;i<7;i++){
      c.rotate(TAU/7);
      line('M-1 -3 Q-12 -16 0 -25 Q13 -16 2 -2',col,'#8b383667',1)
    }
    oval(0,0,9,9,'#ffb527');
    oval(0,0,4,4,'#792e23');end()
  }
  end();end()
}
