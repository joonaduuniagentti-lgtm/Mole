'use strict';
const {ceil,sin,cos,hypot,floor,max,min,abs,atan2,sqrt,PI}=Math,TAU=PI*2;
const clip=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,k)=>a+(b-a)*k;
function rand(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function color(v){return (0xff000000|((v&255)<<16)|(v&65280)|(v>>>16))>>>0}
function tint(v,k){
  return 0xff000000|((min(255,(v>>16)*k)|0))|((min(255,(v>>8&255)*k)|0)<<8)|((min(255,(v&255)*k)|0)<<16)
}
function blend(a,b,f){
  return 0xff000000|mix(a&255,b&255,f)|((mix(a>>8&255,b>>8&255,f)|0)<<8)|((mix(a>>16&255,b>>16&255,f)|0)<<16)
}
let fidelity=1,W,H,F,baseF,pixels,depth,frame,cy,cp,sp,camX,camY,camZ,sn,cs,yaw=0,pitch=.09,dist=6.18;
let meshWords;
let ground,sky,bark,lightMap,distancePaint,mesh,ox=0,oz=0,oy=0,os=0,oc=1,sc=1,edge=0;
function place(x=0,y=0,z=0,a=0,s=1){
  ox=x;oy=y;oz=z;os=sin(a)*s;oc=cos(a)*s;sc=s
}
// Keep controls in the player's requested frame. Ease only the correction,
// on simulation ticks, so extra draws and pointer picking never move the camera.
let viewYaw=0,reach=5.1,gardenView=0;
const boom={roof:Infinity,rise:0,lag:0,side:0,pull:0,turn:0,previous:0,hold:0,ceiling:.74,wait:0};
function clearBoom(){
  boom.roof=Infinity;boom.rise=0;boom.lag=boom.side=boom.pull=boom.turn=boom.hold=0;boom.previous=yaw;boom.ceiling=.74;boom.wait=0
}
// Take over the current view once at the start of a gesture. Repeated
// pointer events must not add the obstacle correction to the user's yaw.
function takeOrbit(){
  if(!boom.turn){yaw+=boom.side+boom.lag;boom.previous=yaw;boom.side=boom.lag=0}
  boom.turn=.16
}
function dampView(from,to,rate,speed,dt){
  const step=speed*dt;
  return abs(from-to)<.00015?to:from+clip((to-from)*(1-Math.exp(-rate*dt)),-step,step)
}
const nearby=[];
const closestArm=2.24;
const barkRadius=o=>o.r*(o.spruce?1.09:1.16);
// Sweep a disc from the target to the lens. With a soft shoulder the
// camera starts to shorten before the ray becomes tangent to the trunk.
function freeArm(s,c,soft,dx=0,dz=0){
  let free=dist;
  for(const o of nearby){
    const x=o.x-you.x-dx,z=o.z-you.z-dz,d=x*s+z*c;
    if(d<=0)continue;
    const r=barkRadius(o)+.255,w=abs(x*c-z*s);
    if(w>r+soft)continue;
    const end=d-r+.42*min(w,r)**2/r;
    const k=soft?ease((r+soft-w)/soft):1;
    free=min(free,mix(dist,max(closestArm,end),k))
  }
  return free
}
function advanceBoom(dt,vx=0,vz=0){
  const b=boom;
  const spin=yaw-b.previous;
  b.previous=yaw;
  const turning=abs(spin)>.00025||recenter||orbitRate||panTail;
  b.turn=turning?.15:max(0,b.turn-dt);
  nearby.length=0;
  const R=dist+4;
  for(const o of trees){
    const x=o.x-you.x,z=o.z-you.z;
    if(x*x+z*z<R*R)nearby.push(o)
  }
  // Prefer an open corridor on either side. Test the end of the arm as
  // well as the segment. Penalise crossing a trunk to reach a similar gap.
  let best=Infinity,goal=0;
  const n=nearby.length?24:0;
  const span=b.turn?.085:.66;
  for(let i=-n;i<=n;i++){
    const a=span*i/24,s=sin(yaw+a),c=cos(yaw+a);
    let margin=2;
    for(const o of nearby){
      const x=o.x-you.x,z=o.z-you.z,d=x*s+z*c;
      if(d<=0)continue;
      const side=x*c-z*s,back=max(0,d-dist);
      margin=min(margin,sqrt(side*side+back*back)-barkRadius(o))
    }
    const blocked=max(0,(turning?.68:.84)-margin);
    const cost=a*a+.66*(a-b.side)**2+blocked*(1.9+.38*blocked);
    if(cost<best){best=cost;goal=a}
  }
  const last=yaw-spin+b.side+b.lag;
  b.side=dampView(b.side,goal,goal?14:7,b.turn?.76:1.55,dt);
  const want=yaw+b.side;
  let actual=want+dampView(b.lag,0,10,1.56,dt);
  let s=sin(actual),c=cos(actual);
  const hard=freeArm(s,c,0);
  let desired=min(freeArm(s,c,.29),freeArm(sin(want),cos(want),.29));
  // A closing gap gives the lens no free tangent on either side. Begin
  // folding earlier here, leaving an open single-trunk pass unchanged.
  if(nearby.length>1){
    let left=Infinity,right=Infinity;
    for(const o of nearby){
      const x=o.x-you.x,z=o.z-you.z,d=x*s+z*c;
      if(d<=0||d>dist)continue;
      const side=x*c-z*s,margin=abs(side)-barkRadius(o);
      if(side<0)left=min(left,margin);else right=min(right,margin)
    }
    const tight=ease((1.05-max(left,right))/.37);
    if(tight)desired=min(desired,freeArm(s,c,.29+.30*tight))
  }
  // Anticipate a continuing orbit. Release slowly through narrow openings.
  const rate=clip(spin/max(dt,.0001),-3.6,3.6);
  if(rate||abs(b.side)>.48||abs(goal-b.side)>.28){
    for(let i=1;i<=4;i++){
      const time=i*.06;
      const ahead=yaw+b.side+clip(goal-b.side,-time,time)+rate*time;
      const limit=freeArm(sin(ahead),cos(ahead),.33,vx*time,vz*time);
      desired=min(desired,limit+max(0,time-.09)*7)
    }
  }
  // Check whether a gap between two trunks is about to close. Look
  // ahead along the actual walk and allow either side to stay open.
  if((vx||vz)&&nearby.length>1){
    for(let i=1;i<=5;i++){
      const time=i*.067;
      let space=0;
      for(let j=-2;j<=2&&space<dist;j++){
        const a=actual+time*.72*j;
        space=max(space,freeArm(sin(a),cos(a),.24,time*vx,time*vz))
      }
      desired=min(desired,space+max(0,time-.08)*6)
    }
  }
  // Once a sweep catches a tangent, pay down the remaining clearance
  // at a bounded speed. Do not stall at an asymptotic contact point.
  if(abs(b.lag)>.005)desired=max(closestArm,min(desired,hard-.44));
  // On low walks into the bushes the lens can pass through the hedgehog.
  // Leave the orbit alone and ease the arm in until the companion is behind it.
  const mx=mate.x-you.x,mz=mate.z-you.z,along=mx*s+mz*c;
  if(along>closestArm-.8&&along<dist+1.6){
    const side=abs(mx*c-mz*s),height=1.09+elevation(you.x,you.z)-elevation(mate.x,mate.z)+along*Math.tan(min(pitch,b.ceiling));
    const weight=ease((1.36-side)/.65)*ease((hedgehogHeight+.78-height)/.73)
      *ease((along-closestArm+.8)/1.1);
    desired=min(desired,mix(dist,max(closestArm,along-1.23),weight))
  }
  const pull=dist-desired;
  if(pull>=b.pull&&pull>.02)b.hold=.10;
  else b.hold=max(0,b.hold-dt);
  if(hard<dist-b.pull)b.pull+=min(8.6*dt,dist-hard-b.pull);
  else if(pull>=b.pull||!b.hold)b.pull=dampView(b.pull,pull,pull>b.pull?17:5.8,pull>b.pull?8.6:4.7,dt);

  // At a sudden turn into a nearby obstacle, let the lens glide up
  // to the tangent while the arm is folding. Catch up after clearing it.
  b.pull=clip(b.pull,0,dist-closestArm);
  if(dist-b.pull>hard){
    const fits=a=>freeArm(sin(a),cos(a),0)>=dist-b.pull;
    const delta=last-actual;
    // While strafing, the old angle may already intersect the trunk.
    // Slide along its silhouette instead of snapping to minimum length.
    let safe=last;
    if((vx||vz)&&!fits(last)){
      for(let i=1;i<=6;i++){
        const step=i*dt*.94;
        if(fits(last+step)){safe=last+step;break}
        if(fits(last-step)){safe=last-step;break}
      }
    }
    if(abs(delta)<1.15&&fits(safe)){
      let ok=safe,stop=actual;
      for(let i=0;i<8;i++){
        const mid=(ok+stop)*.5;
        if(fits(mid))ok=mid;else stop=mid
      }
      actual=ok;s=sin(ok);c=cos(ok)
    }else b.pull=dist-hard
  }
  b.lag=actual-want;
  const rise=brushTilt(you,s,c,dist-b.pull);
  b.rise=rise>=b.rise?rise:dampView(b.rise,rise,7,1.95,dt);
  // Duck immediately for clearance. Recover gently, without peeking
  // up through each brief opening in the canopy during a fast pan.
  const limit=canopyTilt(you,s,c,max(closestArm,dist-b.pull));
  if(limit<pitch&&limit<=b.ceiling){
    b.ceiling=limit;b.wait=.16
  }else if(b.wait>0)b.wait=max(0,b.wait-dt);
  else b.ceiling=dampView(b.ceiling,.74,5,.52,dt);

  // A turn can put a bush under the lens and a bough above it at once.
  // Anticipate that short passage on simulation ticks. The actual view
  // still enforces the hard stop even if a gesture reverses direction.
  const arm=dist-b.pull;
  let ceiling=arm;
  if(nearby.length&&(rate||b.rise)){
    for(let i=0;i<=(rate?6:0);i++){
      const time=i*.04,a=actual+rate*time,u=sin(a),v=cos(a);
      const lift=max(brushTilt(you,u,v,arm),b.rise*Math.exp(-time*3));
      if(!lift)continue;
      ceiling=min(ceiling,roofArm(you,u,v,lift+min(.06,time*.55),arm)+time*5)
    }
  }
  b.roof=dampView(min(b.roof,arm),ceiling,35,ceiling<b.roof?14:5,dt)
}
function canopyTilt(p,sn,cs,reach){
  // Fit under a canopy from below. Test the entire boom, not just its end.
  // Leave the selected inclination untouched whenever the low view fits.
  let tilt=pitch;
  const base=elevation(p.x,p.z),slope=Math.tan(pitch),high=base+reach*slope;
  for(const o of trees){
    if(!o.ceiling)continue;
    if(high<=o.low+(o.base||0)-1.47)continue;
    const dx=o.x-p.x,dz=o.z-p.z,edge=o.crown+reach+3.5;
    if(dx*dx+dz*dz>edge*edge)continue;
    for(const shape of o.ceiling){
      if(high<=shape.h)continue;
      const x=shape.x-p.x,z=shape.z-p.z,along=x*sn+z*cs,side=x*cs-z*sn;
      const extra=along-clip(along,0,reach);
      const gap=sqrt(side*side+extra*extra)-shape.r;
      if(gap>3.5)continue;
      // The line may climb again once it has passed the crown.
      const far=min(reach,along+shape.r+.45);
      if(far<=0||base+far*slope<=shape.h)continue;
      const cap=atan2(max(.02,shape.h-base),far);
      const target=mix(cap,pitch,ease((gap-.4)/3.1));
      // Round the handover where two boughs constrain the same ray.
      const band=min(.045,pitch-tilt,pitch-target);
      const overlap=band-abs(target-tilt);
      tilt=min(tilt,target)-(overlap>0?overlap*overlap/(4*band):0)
    }
  }
  // Several overlapping caps can round below horizontal on a crest.
  // Keep the rise positive for the arm-length calculation below.
  return max(.002,tilt)
}
// Look over the rounded shoulders of shrubs between the subject and lens.
// Radii and heights follow the rows of the painted dome, in units of o.h.
const shoulder=[[.6,.33],[.56,.5],[.49,.64],[.4,.75],[.29,.83],[.16,.89]];
function brushTilt(p,s,c,arm){
  const base=elevation(p.x,p.z);
  let angle=0;
  for(const o of scrub){
    const x=o.x-p.x,z=o.z-p.z,d=x*s+z*c,side=abs(x*c-z*s);
    if(d<=0||side>o.r+.62||d>arm+o.r+.55)continue;
    const h=o.h*(o.kind==='lime'?.89:1);
    for(const [width,y] of shoulder){
      const r=width*o.h;
      if(side>=r+.96)continue;
      // Smooth the tangent so a camera pan does not snap at the rim.
      const u=min(side/r,1);
      const front=d-r*(1-.5*u*u-.12*u**4)+1.48*max(0,side-r);
      const weight=ease((hypot(x,z)-o.h*.52-.76)/2.54)*ease((r+.96-side)/1.07)*ease((arm+.85-front)/1.4)*ease(d/.94);
      angle=max(angle,weight*atan2(y*h+(o.base||0)-.78-base,max(.36,front)))
    }
  }
  return min(angle,1.31)
}
// Shorten a raised boom under overhanging boughs.
function roofArm(p,s,c,tilt,arm){
  const slope=Math.tan(tilt),base=elevation(p.x,p.z);
  let length=arm;
  for(const o of trees){
    if(!o.ceiling||o.low+(o.base||0)-1.47>=base+arm*slope)continue;
    const edge=o.crown+arm+1.6;
    if((p.x-o.x)**2+(p.z-o.z)**2>edge*edge)continue;
    for(const q of o.ceiling){
      if(q.h>=base+arm*slope)continue;
      const x=q.x-p.x,z=q.z-p.z,d=x*s+z*c,side=x*c-z*s;
      // Only the section above this bough's underside can intersect it.
      // Measure clearance to that segment, including both rounded ends,
      // so rotating past the near end releases the arm continuously.
      const start=max(0,(q.h-base)/slope);
      const gap=hypot(side,d-clip(d,start,arm))-q.r;
      if(gap<1.6)length=min(length,mix(start,arm,ease((gap-.25)/1.35)))
    }
  }
  return max(2.8*cos(tilt),length)
}

function viewpoint(p){
  viewYaw=yaw+(inside?0:boom.side+boom.lag);
  sn=sin(viewYaw);cs=cos(viewYaw);
  reach=inside?dist:max(closestArm,dist-boom.pull);
  const base=inside?0:elevation(p.x,p.z);
  let raise=0,tilt=inside?pitch:min(boom.ceiling,canopyTilt(p,sn,cs,reach));
  if(!inside){
    const rise=max(boom.rise,brushTilt(p,sn,cs,reach));
    if(rise>tilt){
      const length=reach/cos(tilt);
      reach=min(length*cos(rise),roofArm(p,sn,cs,rise,reach));
      raise=ease((rise-tilt)/.23);tilt=rise
    }
    reach=min(reach,boom.roof)
  }
  // Let the thicket hide the subject. Only lift the lens itself out
  // of foliage, without rotating to the other side of the bush.
  if(!inside){
    const x=p.x+sn*reach,z=p.z+cs*reach;
    for(const o of scrub){
      if(abs(o.x-x)>o.r+2.4||abs(o.z-z)>o.r+2.4)continue;
      const d=hypot(o.x-x,o.z-z);
      const lift=(o.h*.88+(o.base||0)-.66-base)*ease((o.h*.52+2.75-d)/2.75);
      if(lift>0)tilt=max(tilt,atan2(lift,reach))
    }
  }
  // Keep the entire boom above rising ground, even looking downhill
  // from the far side of the crest at the lowest manual pitch.
  if(!inside)for(let k=1;k<=10;k++){
    const d=k*reach*.1,h=elevation(p.x+sn*d,p.z+cs*d)-base;
    if(h>.33)tilt=max(tilt,atan2(h-.33,d))
  }
  cp=cos(tilt);sp=sin(tilt);
  // Keep a real increase in subject size as the camera moves in.
  // Limit magnification only at close range and leave headroom for a jump.
  const tight=ease((3.86-reach)/1.62);
  const safe=3.48+tight*(.10+1.25*ease(((p.y||0)-.12)/1.06)+1.2*sp);
  F=baseF*min(1,reach/safe);
  if(raise){
    const length=reach/cp;
    F=mix(F,baseF*min(1,length/(3.8+1.35*ease(((p.y||0)-.12)/1.06))),raise)
  }
  // On a tall phone, follow the arc from the can to the flowers.
  // Shift the actual lens so ground and touch coordinates stay in register.
  const pan=inside?0:gardenView*ease((1.31-W/H)/.62)*
    clip(((patch.x-p.x)*cs-(patch.z-p.z)*sn)*.48,-.89,.89);
  camX=p.x+sn*reach+cs*pan;camZ=p.z+cs*reach-sn*pan;camY=base+1.09+reach*sp/cp;
  // A soft framing margin for jumps at close zoom. Slide the image down
  // a little without moving the lens into a bough or changing its angle.
  const follow=inside?0:.24*ease((5.28-reach)/1.45)*ease(((p.y||0)-.12)/1.06);
  // A low look across the meadow includes more of the tall crowns.
  const lift=.135*ease((.39-pitch)/.344)*ease((reach-3.85)/1.53);
  cy=H*(inside?.633:.49+follow+lift)
}
// A trunk beyond a shortened arm cannot hide the player. Cut away
// only an obstruction within the closest playable framing distance.
function barkOpacity(o){
  const x=o.x-you.x,z=o.z-you.z,u=x*sn+z*cs;
  if(u<=0)return 1;
  const side=x*cs-z*sn,behind=max(0,u-reach);
  const gap=sqrt(side*side+behind*behind)-barkRadius(o);
  return ease((gap-.045)/.205)
}
function project(x,y,z){
  return worldPoint(x,y+elevation(x,z),z)
}
function worldPoint(x,y,z){
  const dx=x-camX,dz=z-camZ,dy=y-camY,d=-dx*sn-dz*cs;
  const w=d*cp-dy*sp;
  const inv=1/(w||1e-8),q=F*inv;
  return [W*.5+(dx*cs-dz*sn)*q,cy-(d*sp+dy*cp)*q,inv]
}
function groundDepth(u,v,range){
  const a=(u-W*.5)/F,b=(cy-v)/F;
  const fall=sp-b*cp,dx=a*cs-(cp+b*sp)*sn,dz=-a*sn-(cp+b*sp)*cs;
  // First intersection wins. A tap on the near brow must not land on
  // the far bank, even when the brow is higher than the horizon.
  // Cross x, z and diagonal grid lines in depth order. Between two
  // crossings the height difference is linear, even at grazing angles.
  const next=(x,v)=>abs(v)<1e-10?Infinity:((v>0?floor(x*2)+1:ceil(x*2)-1)*.5-x)/v;
  let tx=next(camX,dx),tz=next(camZ,dz),td=next(camX-camZ,dx-dz);
  const sx=.5/abs(dx),sz=.5/abs(dz),sd=.5/abs(dx-dz);
  let lo=0,gap=camY-elevation(camX,camZ);
  const end=min(fall>0?camY/fall:Infinity,range);
  while(lo<end){
    const hi=min(end,tx,tz,td);
    const y=camY-fall*hi-elevation(camX+dx*hi,camZ+dz*hi);
    if(y<=1e-9){
      return mix(lo,hi,clip(gap/(gap-y||1e-12)))
    }
    if(tx===hi)tx+=sx;
    if(tz===hi)tz+=sz;
    if(td===hi)td+=sd;
    lo=hi;gap=y
  }
  return Infinity
}
function groundPoint(u,v){
  const a=(u-W*.5)/F,b=(cy-v)/F;
  const hit=groundDepth(u,v,148);
  const k=hit===Infinity?camY/max(.025,sp-b*cp):hit;
  const d=(cp+b*sp)*k;
  return {x:camX+a*k*cs-d*sn,z:camZ-a*k*sn-d*cs}
}
let posing=false,leanSin=0,leanCos=1,tiltSin=0,tiltCos=1,pivotY=0,pivotZ=0,whole=false;
function pose(bend=0,tilt=0,y=.38,z=0,rigid=false){
  posing=!!(bend||tilt);leanSin=sin(bend);leanCos=cos(bend);
  tiltSin=sin(tilt);tiltCos=cos(tilt);pivotY=y;pivotZ=z;whole=rigid
}
let rig=null;
function vertex(x,y,z){
  if(rig)return rig(x,y,z);
  if(posing){
    const l=whole?1:clip((y-.11)*3.2);
    const v=y-pivotY,w=z-pivotZ,b=v*leanCos-w*leanSin,u=x;
    x=mix(x,x*tiltCos-b*tiltSin,l);
    y=mix(y,pivotY+b*tiltCos+u*tiltSin,l);
    z=mix(z,pivotZ+v*leanSin+w*leanCos,l)
  }
  return worldPoint(ox+x*oc+z*os,oy+y*sc,oz+z*oc-x*os)
}
function resolution(){
  const w=screenArea.clientWidth,h=screenArea.clientHeight;
  const ratio=min(window.devicePixelRatio||1,1344/w,854/h)*fidelity;
  W=canvas.width=Math.round(w*ratio);H=canvas.height=Math.round(h*ratio);
  baseF=F=min(H*1.098,W*1.535);frame=c.createImageData(W,H);
  pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(W*H);
  distancePaint=new Uint32Array(W*H);mesh=new Uint8Array(W*H);
  meshWords=new Uint32Array(mesh.buffer,0,(W*H)>>>2)
}
function samplePhoto(img,x,y,w,h,dw,dh){
  const layer=document.createElement('canvas');layer.width=dw;layer.height=dh;
  let ctx=layer.getContext('2d');ctx.drawImage(img,x,y,w,h,0,0,dw,dh);
  return new Uint32Array(ctx.getImageData(0,0,dw,dh).data.buffer)
}
// Fixed pigment on the ground. Periodic lattices keep every edge of the wash seamless.
function wash(size,seed){
  const next=rand(seed),grid=Float32Array.from({length:size*size},()=>next()-.5),mask=size-1;
  return (x,y)=>{
    const i=floor(x),j=floor(y),u=x-i,v=y-j,a=i&mask,b=(i+1)&mask;
    const c=(j&mask)*size,d=((j+1)&mask)*size,t=u*u*(3-2*u);
    return mix(mix(grid[c+a],grid[c+b],t),mix(grid[d+a],grid[d+b],t),v*v*(3-2*v))
  }
}
function meadow(){
  const R=rand(9228),drift=wash(8,782),moss=wash(32,316),grain=wash(128,18);
  const a=samplePhoto(field,848,515,333,102,256,128);
  const lawn=new Uint32Array(1024*1024);
  for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
    const g=grain(x/8,y/8),m=moss(x/32+g*.3,y/32),w=drift(x/128+m*.38,y/128+g*.24);
    const v=clip(.53+.45*w+.25*m+.1*g+.113*(R()-.5));
    const col=v<.5?blend(0xff345427,0xff529080,v*2):blend(0xff529080,0xff96cdcf,v*2-1);
    const u=floor(x+m*47)&511,j=floor(y+w*55)&255;
    lawn[x+y*1024]=blend(col,a[(u<256?u:511-u)+(j<128?j:255-j)*256],.12)
  }
  // Stagger groups of short, tapering dry brush marks and leave some paper bare.
  for(let i=0;i<2577;i++){
    const x=R()*1024,y=R()*1024,dark=R()<.58,ink=dark?0xff253f1b:0xff9ee4eb;
    const curl=R()-.6,len=3+R()**2*14,amount=.09+R()*.29;
    const count=3+floor(R()*7);
    for(let j=0;j<count;j++){
      const u=x+j*(1.9+len*.15),v=y+2*R()+1.6*sin(j*.7),h=len*(.55+.58*R());
      const slope=curl+(j/count-.5)*.82,alpha=amount*(.48+.65*R());
      for(let k=0;k<h;k++){
        const f=k/h,cx=u+k*(slope+.21*f),r=(.71+len*.075)*(1-f*f);
        for(let l=floor(cx-r);l<=cx+r+1;l++){
          const idx=(l&1023)+((floor(v-k)&1023)<<10);
          lawn[idx]=blend(lawn[idx],ink,clip(r+.48-abs(l-cx))*alpha*(1-f*.47))
        }
      }
    }
  }
  return lawn
}
// Integer channel interpolation for the inner raster loops. Inputs are packed ABGR.
function lerp8(a,b,t){
  const mask=0xff00ff,rb=a&mask,g=a&65280;
  return 0xff000000|((rb+(Math.imul((b&mask)-rb,t)>>8))&mask)|((g+(Math.imul((b&65280)-g,t)>>8))&65280)
}
function sampleGround(map,x,y,mask,power){
  const i=floor(x),j=floor(y),u=i&mask,v=(i+1)&mask,a=(j&mask)<<power,b=((j+1)&mask)<<power;
  const f=((x-i)*256)|0;
  return lerp8(lerp8(map[a+u],map[a+v],f),lerp8(map[b+u],map[b+v],f),((y-j)*256)|0)
}
function reducePaint(src,n){
  const dest=new Uint32Array(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*4*n+x*2;
    dest[y*n+x]=lerp8(lerp8(src[i],src[i+1],128),lerp8(src[i+2*n],src[i+2*n+1],128),128)
  }
  return dest
}
let middleGrass,farGrass;
// Wrap each wash once around the trunk. Vertical strokes bend with knots;
// short, cool marks gather near the roots. All pigment is baked at startup.
const woods=[];
function woodWash(seed,palette){
  const next=rand(seed),rag=wash(32,seed+7),cloud=wash(8,seed+48);
  const surface=new Uint32Array(512*512),pigments=palette.map(color);
  const vein=Float32Array.from({length:512},(_,x)=>17*sin(x*TAU/512));
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const f=cloud(x/64,y/64),g=rag(x/16,y/16);
    const src=bark[(x>>1)+(y<<8)];
    const ink=blend(pigments[0],pigments[1],clip(.46+f*.79+g*.27));
    surface[(y<<9)+x]=blend(ink,src,.12)
  }
  for(let k=0;k<335;k++){
    const start=next()*512,top=floor(next()*512),length=22+floor(288*next());
    const width=k<66?5+next()*16:k<174?1+next()*4:.6+next()*1.25;
    const hue=pigments[k<66?k%2:2+k%3],power=.21+next()*.48;
    const phase=floor(next()*512);
    for(let i=0;i<length;i++){
      const y=(top+i)&511,v=i/length;
      const u=start+.48*vein[(y*2+phase)&511]+11*cloud(start/64,y/64)+4*rag(start/16,y/16);
      const w=width*(.69+.38*sin(phase+.061*i))*sin(v*PI);
      for(let x=floor(u-w);x<=u+w;x++){
        const j=(y<<9)+(x&511);
        surface[j]=blend(surface[j],hue,power*clip((w-abs(x-u)+.66)*.75)*(.68+.32*next()))
      }
    }
  }
  for(let i=0;i<145;i++){
    const x0=next()*512,y0=i<53?next()*512:472+next()*49,rad=2+next()*15;
    const ink=pigments[i%2+5];
    for(let k=0;k<14;k++){
      const u=x0+rad*(next()-.5),v=y0+rad*(next()-.5),r=next()*3.4+.68;
      for(let y=floor(v-r);y<v+r;y++)for(let x=floor(u-r);x<u+r;x++){
        if(y<0||y>=512)continue;
        const j=(y<<9)+(x&511),a=1-((x-u)**2+(y-v)**2*1.52)/(r*r);
        if(a>0)surface[j]=blend(surface[j],ink,(.29+.5*next())*a)
      }
    }
  }
  return surface
}

// Both edge spruces run off the top of the panorama. Finish each one
// once, then use only the unobstructed central sky above the treetops.
function extendSky(strip){
  const out=new Uint32Array(2048*(512+144));
  out.set(strip);
  for(let y=1;y<=144;y++){
    const row=abs((y+54)%108-54);
    for(let x=0;x<2048;x++){
      const u=x<512?1024-x:x>1535?3071-x:x;
      let ink=strip[2048*row+u];
      const centre=x<1024?106:1963,dx=x-centre;
      if(y<55&&abs(dx)<110){
        // Narrow the cut ends into two small tiers and a fine leader.
        const level=y<=18?0:y<=32?1:2;
        const k=level===0?.53:level===1?.32:.16;
        const sy=level===0?(18-y)*1.31:level===1?(32-y)*1.68:0;
        const radius=level===2?6*(55-y)/23:100*k;
        if(abs(dx)<radius){
          const sample=strip[floor(sy)*2048+centre+Math.round(dx/k)];
          ink=lerp8(ink,sample,floor(256*clip(radius-abs(dx))))
        }
      }
      out[(511+y)*2048+x]=ink
    }
  }
  return out
}
function prepare(){
  sky=extendSky(samplePhoto(horizonArt,0,0,2116,743,2048,512));
  bark=samplePhoto(field,3,7,192,303,256,512);
  woods[1]=woodWash(492,[0x433434,0x866756,0x342527,0xbc8665,0x674745,0x90a076,0x577052]);
  paper();ground=meadow();
  middleGrass=reducePaint(ground,512);farGrass=reducePaint(middleGrass,256)
}
// A half-unit lattice shared by rendering, soles and picking. The diagonal
// from (0,0) to (1,1) is identical in the sampler and in the depth pass.
const landC=192,landN=landC*2+1,relief=new Float32Array(landN*landN),slopes=[],ridgeScreen=[];
let reliefDepth,reliefPass=false;
function elevation(x,z){
  if(abs(x)>=landC*.5||abs(z)>=landC*.5)return 0;
  const u=x*2+landC,v=z*2+landC,i=floor(u),j=floor(v),a=u-i,b=v-j,p=i+landN*j;
  return (1-max(a,b))*relief[p]+abs(a-b)*relief[p+(a>b?1:landN)]+min(a,b)*relief[p+landN+1]
}
function shapeLand(){
  // Rounded shoulders leave hollows under the spruce canopy. Farther
  // from home the rides run between glacial ridges and mossy banks.
  const broad=wash(32,893),moss=wash(128,715),hill=wash(16,1231);
  const hills=[
    [-7,-11.7,7.36,5.64,1.99,.18],[6.88,-9.6,6.37,5.14,1.45,-.27],
    [1.32,-16.9,10.36,6.48,1.49,-.47],[-6.3,-24.3,9,10.7,2.52,.46],
    [12,-20.4,8.85,10.4,2.68,-.31],[14,2,7.19,7.96,2.42,.34],
    [8.8,11,8.22,7.64,1.65,.45],[.56,16.75,9.42,8.93,2.12,-.16],
    [-8.7,9.64,8.86,5.2,1.63,.43],[-16.72,5.8,6.7,7.3,1.9,-.15],
    [-16.1,-13.6,6.78,4.38,1.68,.42]
  ];
  const reserve=trees.filter(t=>!t.spruce&&!t.kind);
  for(let j=0;j<landN;j++)for(let i=0;i<landN;i++){
    const x=(i-landC)*.5,z=(j-landC)*.5,d=hypot(x,z);
    if(d<5.75||d>94)continue;
    const bank=poolDist(x,z);
    if(bank<1.28)continue;
    const k=hill(x/28,z/28),v=broad(x/12+1.6*k,z/14),s=moss(x/5,z/5);
    let h=0;
    if(d<37)for(const [u,w,a,b,y,tilt] of hills){
      const f=1-((x-u+tilt*(z-w))/a)**2-((z-w)/b)**2;
      if(f>0)h+=f*f*y
    }
    const inner=h+.27*s+.47*v;
    const back=1.95+4.46*k+2.18*v+.49*s;
    let height=mix(inner,back,ease((d-17)/12));
    let clear=min(ease((d-5.8)/3.76),ease((bank-1.28)/1.07),ease((94-d)/13),
      ease((hypot(x+18.47,z+6.39)-5)/5.5));
    for(const o of reserve){
      if(abs(x-o.x)>17||abs(z-o.z)>17)continue;
      clear=min(clear,ease((hypot(x-o.x,z-o.z)-4.5)/8.2))
    }
    if(z< -6&&z> -35)height*=1-.78*ease((4.8-abs(x-walkLine(z)))/4.3)*ease((-z-6)/6)*ease((35+z)/8);
    if(x<-4&&x>-18)height*=1-.91*ease((4.28-abs(z-.31*x))/3.35);
    relief[i+j*landN]=max(0,height)*clear
  }
  for(const sign of [1,-1]){
    for(let n=landN+1;n<relief.length-landN-1;n++){
      const i=sign>0?n:relief.length-1-n;
      if(relief[i]>0)relief[i]=min(relief[i],
        .139+min(relief[i-sign],relief[i-sign*landN]),
        .196+min(relief[i-sign*(landN-1)],relief[i-sign*(landN+1)]))
    }
  }
  for(let pass=0;pass<4;pass++){
    const prev=relief.slice();
    for(let i=landN;i<prev.length-landN;i++)if(prev[i]>0){
      const mean=(prev[i-1]+prev[i+1]+prev[i-landN]+prev[i+landN])*.25;
      relief[i]=min(prev[i]*1.18,mix(prev[i],mean,.77))
    }
  }
  liftRefugeRoot();
  // Sample the remote land on a coarser triangle lattice. Populate its
  // interior from those exact triangles so the soles and ray tests match.
  for(let j=0;j<landN-1;j+=4)for(let i=0;i<landN-1;i+=4){
    const x=abs(i+2-landC),z=abs(j+2-landC),p=i+landN*j;
    const high=x<48&&z<48;
    for(let v=0;v<=4;v++)for(let u=0;u<=4;u++){
      if(high&&abs(j+v-landC)!==48&&abs(i+u-landC)!==48)continue;
      const a=u*.25,b=v*.25;
      relief[p+u+landN*v]=(1-max(a,b))*relief[p]+abs(a-b)*relief[p+(a>b?4:landN*4)]+min(a,b)*relief[p+4+landN*4]
    }
  }
  for(let j=0;j<landN-1;j+=16)for(let i=0;i<landN-1;i+=16){
    const x=(i-landC)*.5+4,z=(j-landC)*.5+4;
    const step=max(abs(x),abs(z))<24?1:4;
    let indices=[],vertices=[],high=0;
    for(let v=j;v<j+16;v+=step)for(let u=i;u<i+16;u+=step){
      const k=u+v*landN,l=k+step,m=k+step*landN,n=m+step;
      if(!(relief[k]||relief[l]||relief[m]||relief[n]))continue;
      indices.push(k,l,n,m);
      for(const q of [k,l,n,m]){
        high=max(high,relief[q]);
        if(!ridgeScreen[q])ridgeScreen[q]=[0.,0.,0.];
        vertices.push(q)
      }
    }
    if(indices.length)slopes.push({x,z,high,indices,vertices:[...new Set(vertices)]})
  }
  for(const bed of [plants,shrubs,rocks,bells,spires,docks,ferns,shrooms,lace,trees,scrub])
    for(const o of bed)o.base=elevation(o.x,o.z);
  for(const o of trees)if(o.ceiling)for(const q of o.ceiling)q.h+=o.base;
}
function drawRelief(){
  if(!reliefDepth||reliefDepth.length!==W*H)reliefDepth=new Float32Array(W*H);
  else reliefDepth.fill(0);
  reliefPass=true;
  for(const chunk of slopes){
    const x=chunk.x-camX,z=chunk.z-camZ,d=-x*sn-z*cs;
    if(!firVisible(d,x*cs-z*sn,5.67,0,chunk.high))continue;
    for(const i of chunk.vertices){
      const p=ridgeScreen[i];
      const dx=(i%landN-landC)*.5-camX,dz=(floor(i/landN)-landC)*.5-camZ;
      const dy=relief[i]-camY,l=-dx*sn-dz*cs,q=1/(l*cp-dy*sp||1e-8);
      p[0]=W*.5+(dx*cs-dz*sn)*F*q;p[1]=cy-(l*sp+dy*cp)*F*q;p[2]=q
    }
    const ids=chunk.indices;
    for(let i=0;i<ids.length;i+=4){
      const a=ridgeScreen[ids[i]],b=ridgeScreen[ids[i+1]],h=ridgeScreen[ids[i+2]],e=ridgeScreen[ids[i+3]];
      if(a[2]<0&&b[2]<0&&h[2]<0&&e[2]<0)continue;
      tri(a,b,h,0);tri(a,h,e,0)
    }
  }
  reliefPass=false
}
let skyColumns;
function landscape(){
  const horizon=cy-F*sp/cp;
  const low=clip(ceil(horizon+F*camY/(21*cp*cp)),0,H);
  const start=1024-viewYaw*2048/PI;
  if(!skyColumns||skyColumns.length!==W)skyColumns=new Int32Array(W);
  const uMap=skyColumns;
  for(let x=0;x<W;x++){
    let u=floor(start+Math.atan((x-W*.5)*cp/F)*2048/PI)&4095;
    uMap[x]=u>=2048?4095-u:u
  }
  for(let y=0;y<low;y++){
    // Only the clear wash repeats on a tall screen, never a branch.
    const row=floor(389+(y-horizon)*cp*cp*652/F);
    const v=(row< -144?575+abs((-row-144)%160-80):row<0?511-row:min(511,row))*2048;
    const blue=floor(107*ease((405-row)/255)+66*ease((70-row)/300));
    for(let x=0,i=y*W;x<W;x++,i++){
      if(depth[i]&&mesh[i]<16)continue;
      const paint=sky[v+uMap[x]];
      distancePaint[i]=blue?lerp8(paint,0xffce8858,blue):paint;
      if(!depth[i])pixels[i]=distancePaint[i]
    }
  }
  drawRelief();
  const lakeVisible=abs(camX-pool.x)<84&&abs(camZ-pool.z)<80&&visible(pool,15,2,64);
  if(lakeVisible)mirrorBanks();
  for(let y=0;y<H;y++){
    const b=(cy-y)/F,fall=sp-b*cp,ray=cp+b*sp;
    const flat=max(0,fall/camY),base=1/(flat||1e-9);
    const lakeRow=lakeVisible&&flat>0&&base<56;
    const ry=lakeRow?min(249,184*fall/max(.01,ray)):0,rx=lakeRow?184/(F*max(.01,ray)):0;
    const waterWeight=lakeRow?floor(256*ease((56-base)/15)):0;
    const incX=cs/F,incZ=-sn/F;
    let dx=-ray*sn-W*.5*incX,dz=-ray*cs-W*.5*incZ;
    for(let u=0,i=y*W;u<W;u++,i++,dx+=incX,dz+=incZ){
      const q=max(flat,reliefDepth[i]);
      if(q<1/treeFar&&y<low)continue;
      const front=depth[i];
      if(front&&front>=q-.00025&&mesh[i]<16)continue;
      const d=q===flat?base:1/q,x=camX+dx*d,z=camZ+dz*d;
      const footprint=d*d*60/(camY*F);
      const lod=footprint<1.6?0:footprint<4?1:2;
      const map=lod===0?ground:lod===1?middleGrass:farGrass,scale=60>>lod;
      let col=sampleGround(map,x*scale,z*scale,1023>>lod,10-lod);
      if(abs(x)<32&&abs(z)<32){
        const a=x*8+256,b=z*8+256,u=floor(a),v=floor(b),j=u+(v<<9);
        const light=q<.062||u>=511||v>=511?sunWash[j]:
          mix(mix(sunWash[j],sunWash[j+1],a-u),mix(sunWash[j+512],sunWash[j+513],a-u),b-v)|0;
        col=light<0?lerp8(col,0xff475f27,-light):lerp8(col,0xff9fe2f3,light)
      }
      if(lakeRow&&abs(z-pool.z)<11.99&&abs(x-pool.x)<15.99){
        const idx=(512+floor((x-pool.x)*32))+((384+floor((z-pool.z)*32))<<10);
        if(water[idx]){
          const wet=lakePaint(idx,col,256+(u-W*.5)*rx,ry);
          col=waterWeight===256?wet:lerp8(col,wet,waterWeight)
        }
      }
      if(abs(x)<shadeExtent&&abs(z)<shadeExtent){
        const a=1024+x*shadeScale*2,b=1024+z*shadeScale*2,u=floor(a),v=floor(b),j=u+(v<<11);
        const shade=q<.065||u>2046||v>2046?lightMap[j]:
          mix(mix(lightMap[j],lightMap[j+1],a-u),mix(lightMap[j+2048],lightMap[j+2049],a-u),b-v)|0;
        if(shade)col=lerp8(col,0xff303611,shade)
      }
      if(abs(x)<90&&abs(z)<90){
        const a=x*8+768,b=z*8+768,u=floor(a),v=floor(b),j=u+v*1536;
        const f=q<.064?sunFlecks[j]:mix(mix(sunFlecks[j],sunFlecks[j+1],a-u),mix(sunFlecks[j+1536],sunFlecks[j+1537],a-u),b-v)|0;
        if(f)col=f<0?lerp8(col,0xff3a2f10,-f):lerp8(col,f<104?0xff61bbbc:0xff68b0d5,f)
      }
      const fog=clip((d-13)/54)*.43;
      if(fog)col=lerp8(col,0xffadb996,(fog*256)|0);
      if(y<low&&d>56)col=blend(col,distancePaint[i],ease((d-56)/(treeFar-56)));
      if(front>=q-.00025){distancePaint[i]=col;continue}
      mesh[i]=0;pixels[i]=col;depth[i]=q-.00025
    }
  }
}
// Scan conversion uses reciprocal camera depth for visibility.
// Clip faces crossing the camera plane, preserving their projected paint coordinates.
function clipped(a,b,d,paint){
  const poly=[];
  let last=d,z=1/last[2];
  for(const p of [a,b,d]){
    const w=1/p[2];
    if((z>=.125)!==(w>=.125)){
      const s=(.125-z)/(w-z);
      const q=[mix(last[0]*z,p[0]*w,s)*8,mix(last[1]*z,p[1]*w,s)*8,8];
      if(p.length>3)q.push(mix(last[3]*z,p[3]*w,s)*8,mix(last[4]*z,p[4]*w,s)*8);
      poly.push(q)
    }
    if(w>=.125)poly.push(p);
    last=p;z=w
  }
  for(let i=2;i<poly.length;i++)paint(poly[0],poly[i-1],poly[i])
}
function tri(a,b,d,col){
  if(recording){recording.push(a,b,d,col);return}
  if(a[2]<0||b[2]<0||d[2]<0||a[2]>8||b[2]>8||d[2]>8){
    if(a[2]>0&&a[2]<=8||b[2]>0&&b[2]<=8||d[2]>0&&d[2]<=8)clipped(a,b,d,(u,v,w)=>tri(u,v,w,col));
    return
  }
  let k;
  if(a[1]>b[1]){k=b;b=a;a=k}
  if(b[1]>d[1]){k=b;b=d;d=k}
  if(a[1]>b[1]){k=b;b=a;a=k}
  const top=max(0,ceil(a[1])),bot=min(H,ceil(d[1]));
  if(top>=bot||min(a[0],b[0],d[0])>=W||max(a[0],b[0],d[0])<0)return;
  const dh=1/(d[1]-a[1]),dx=(d[0]-a[0])*dh,dq=(d[2]-a[2])*dh;
  for(let y=top;y<bot;y++){
    const v=y<b[1]?a:b,w=y<b[1]?b:d;
    let t=(y-v[1])/(w[1]-v[1]);
    let l=a[0]+dx*(y-a[1]),r=v[0]+(w[0]-v[0])*t;
    let q=a[2]+dq*(y-a[1]),j=v[2]+(w[2]-v[2])*t;
    if(l>r){k=r;r=l;l=k;k=q;q=j;j=k}
    const left=max(0,ceil(l)),right=min(W,ceil(r));
    if(left>=right)continue;
    const step=(j-q)/(r-l);q+=step*(left-l);
    if(reliefPass){
      for(let i=y*W+left,end=y*W+right;i<end;i++,q+=step)if(q>reliefDepth[i])reliefDepth[i]=q;
      continue
    }
    if(glazeBark){
      for(let i=y*W+left,end=y*W+right;i<end;i++,q+=step)if(q>depth[i]){
        if(mesh[i]!==glazeBark)distancePaint[i]=pixels[i];
        pixels[i]=lerp8(distancePaint[i],col,barkWeight);mesh[i]=glazeBark;depth[i]=q
      }
      continue
    }
    for(let i=y*W+left,end=y*W+right;i<end;i++,q+=step){
      if(q>depth[i]){pixels[i]=col;depth[i]=q;mesh[i]=treeInk?(treeInk+(edge===5?1:0)):edge}
    }
  }
}
function quad(a,b,d,e,col){tri(a,b,d,col);tri(a,d,e,col)}
function lathe(x,y,z,profile,col,n=20,detail=null,amount=.13){
  let prev;
  for(let j=0;j<profile.length;j++){
    const [h,r,s=r,u=0]=profile[j],row=[];
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      row.push(vertex(x+r*sin(a),y+h,z+s*cos(a)+u))
    }
    if(j){
      for(let i=0;i<n;i++){
        const next=(i+1)%n,ang=(i+.5)*TAU/n;
        const f=.5-.39*sin(ang)-.18*cos(ang);
        const rgb=detail?detail(j,ang,col):col;
        quad(prev[i],prev[next],row[next],row[i],tint(rgb,1-amount*f*(edge===1?.26:1)))
      }
    }
    prev=row
  }
}
const sphereCache=new Map();
function ball(x,y,z,w,h,d,col,n=10){
  let p=sphereCache.get(n);
  if(!p){
    p=[];for(let i=0;i<=ceil(n*.55);i++){let a=PI*(i/ceil(n*.55)-.5);p.push([sin(a),cos(a)])}
    sphereCache.set(n,p)
  }
  lathe(x,y,z,p.map(([a,b])=>[a*h,w*b,d*b]),col,n)
}
function tube(a,b,r,s,col,n=7){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=hypot(x,y,z)||1;
  let l=hypot(x,z),ux=l?z/l:1,uz=l?-x/l:0;
  let vx=y*uz/len,vy=(z*ux-x*uz)/len,vz=-y*ux/len;
  let oldA,oldB;
  for(let i=0;i<=n;i++){
    const k=TAU*i/n,C=cos(k),S=sin(k),dx=ux*C+vx*S,dy=vy*S,dz=uz*C+vz*S;
    const u=vertex(a[0]+dx*r,a[1]+dy*r,a[2]+dz*r);
    const v=vertex(b[0]+dx*s,b[1]+dy*s,b[2]+dz*s);
    if(i)quad(oldA,oldB,v,u,tint(col,edge===1?.995:.944+.05*S));
    oldA=u;oldB=v
  }
}
function stroke(path,r,col){
  for(let i=1;i<path.length;i++)tube(path[i-1],path[i],r,r,col,5)
}
function shade(x,z,w,d,opacity=.24){
  const a=project(x,0,z),q=a[2];
  if(q<=0||q>1.7)return;
  // Test the footprint against the rendered ground in world space.
  // A screen-space oval would float off a sloping bank.
  if(!inside&&abs(x)<92&&abs(z)<92){
    const s=F*q*max(w,d)*1.6;
    for(let j=max(0,floor(a[1]-s));j<=min(H-1,a[1]+s);j++){
      const b=(cy-j)/F,ray=cp+b*sp;
      for(let u=max(0,floor(a[0]-s));u<=min(W-1,a[0]+s);u++){
        const i=j*W+u;
        if(mesh[i]||!depth[i])continue;
        const k=1/(depth[i]+.00025),l=(u-W*.5)/F;
        const X=(camX-x+(l*cs-ray*sn)*k)/w,Z=(camZ-z-(l*sn+ray*cs)*k)/d;
        const r=1-X*X-Z*Z;
        if(r>0)pixels[i]=blend(pixels[i],0xff132411,opacity*ease(r))
      }
    }
    return
  }
  const size=F*q*w,ht=F*q*q*camY*d;
  if(size<1||ht<.4)return;
  for(let j=max(0,floor(a[1]-ht));j<=min(H-1,a[1]+ht);j++){
    const r=size*sqrt(max(0,1-((j-a[1])/ht)**2));
    for(let u=max(0,floor(a[0]-r));u<=min(W-1,a[0]+r);u++){
      let i=j*W+u;
      if(!mesh[i])pixels[i]=blend(pixels[i],0xff132411,opacity*min(1,(r*r-(u-a[0])**2)/(size*size*.49)))
    }
  }
}
// 1 = animated cel, 2 = painted scenery, 3 = already glazed, 4 = resolved hero, 5 = fir,
// 8 = resolved hedgehog, 12 = outlined flower. Actor part numbers live only in the supersampled layer.
const fibre=new Int8Array(256*256);
function paper(){
  const R=rand(131),pulp=wash(64,822),bloom=wash(16,903);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    fibre[x+(y<<8)]=floor(27*(R()-.5)+35*pulp(x/4,y/4)+47*bloom(x/16,y/16))
  }
}
function inkEdges(bake=false,forest=false){
  const inv=1/F;
  const offsetU=(camX+.38*camZ+.22*camY)*76,offsetV=(camY-.58*camZ+.22*camX)*76;
  const du=(cs-.38*sn)*76*inv,dv=(.58*sn+.22*cs)*76*inv;
  // Carry the distance wash to the frame boundary, including the first row.
  for(let y=0;y<H;y++){
    const v=(cy-y)*inv,forward=cp+v*sp,height=v*cp-sp;
    const u0=(.22*height-forward*(sn+.38*cs))*76-(y*W+W*.5)*du;
    const v0=(height+forward*(.58*cs-.22*sn))*76-(y*W+W*.5)*dv;
    for(let i=y*W,end=(y+1)*W;i<end;i++){
      // Skip groups of four untouched background samples in the full-size pass.
      if((i&3)===0&&i+3<end){
        const bits=meshWords[i>>>2];
        if(bake ? bits===0 : !(((bits^(bits>>>1))&0x01010101)|(bits&0x08080808))){i+=3;continue}
      }
      const id=mesh[i];
      if(!id||id===3||id===4)continue;
      const q=depth[i];
      let col=pixels[i];
      // Resolved hedgehog and outlined props share the meadow's fade.
      const cel=id===1||id===8;
      if(id===1||id===12){
        const e=q*q*(id===12?.08:.094);
        const gap=q-min(i>y*W?depth[i-1]:q,i+1<end?depth[i+1]:q,
          y>0?depth[i-W]:q,y+1<H?depth[i+W]:q);
        if(gap>e)col=lerp8(col,id===12?0xff392231:0xff1a131f,id===12?185:218);
        if(id===1){
          // Close the contact line at the feet and the base of grounded props.
          if(gap<=e){
            if(i===y*W||i+1===end||mesh[i+W]!==1||mesh[i-1]!==1||mesh[i+1]!==1||mesh[i-W]!==1)
              col=lerp8(col,0xff1a131f,183);
            else if((col&255)>157&&min(pixels[i+1]&255,pixels[i+W]&255)<136)
              col=lerp8(col,0xff241930,125)
          }
        }
      }
      if(cel){
        if(!bake&&!inside&&q<1/22){
          if(q<=1/propFar){
            col=frozen.paint[i];mesh[i]=frozen.mesh[i];depth[i]=frozen.depth[i]
          }else col=lerp8(col,frozen.paint[i],(256*(1/q-22)/(propFar-22))|0)
        }
        pixels[i]=col;continue
      }
      if(bake)mesh[i]=3;
      // The tree pass borrows tags 16..255 for a shared distance wash.
      // The low bit preserves the different tint of spruce needles.
      // An outer spray may be much nearer than the trunk. Keep its
      // pigment and depth tint as the whole tree starts to fade.
      const faded=forest&&id>=16,needle=id===5||faded&&(id&1),d=1/q;
      if(needle&&d<32){
        // Two scales of broken pigment along the bough, in world space.
        const U=offsetU+(u0+i*du)*d,V=offsetV+(v0+i*dv)*d;
        const mark=fibre[(floor(U*.52)&255)+((floor(V*1.14)&255)<<8)]+
          fibre[(floor(U*.14)&255)+((floor(V*.29)&255)<<8)];
        col=lerp8(col,mark>0?0xff558c7d:0xff231808,(abs(mark)*clip((32-d)/19)*1.85)|0)
      }else if(d<12){
        // Reconstruct two oblique axes from the depth buffer. Pigment stays on the
        // surface through pans, zoom, camera lifts and render scale changes.
        const n=fibre[(floor(offsetU+(u0+i*du)*d)&255)+((floor(offsetV+(v0+i*dv)*d)&255)<<8)];
        const a=abs(n)*clip((12-d)/6);
        col=lerp8(col,n>0?0xffc9e6db:0xff162207,(a*(id===12?.61:1.55))|0)
      }
      // Let the first and second rows read separately in the forest.
      const f=forest?clip((d-9)/68)*(needle?146:139)/256:clip((d-9)/30)*.36;
      if(f)col=lerp8(col,forest?0xffccaf94:0xffacb9a2,(256*f)|0);
      if(faded)col=lerp8(col,distancePaint[i],Math.round(((id-16)>>1)*256/120));
      else if(!forest&&d>22){
        const wash=clip((d-22)/(propFar-22));
        col=lerp8(col,bake?distancePaint[i]:frozen.paint[i],(wash*256)|0)
      }
      pixels[i]=col
    }
  }
}
// A small coverage filter across both sides of the contour. Work from the original
// pixels so ink cannot bleed along a scan line. The sky and ground stay intact.
let proof;
function soften(background){
  const len=W*H;
  if(!proof||proof.length<len)proof=new Uint32Array(len);
  proof.set(pixels);
  for(let y=1;y<H-1;y++){
    for(let i=y*W+1,end=i+W-2;i<end;i++){
      // Skip groups of four untouched background samples in the full-size pass.
      if((i&3)===0&&i+3<end){
        const bits=meshWords[i>>>2];
        if(background ? bits===0 : !((bits^(bits>>>1))&0x05050505)){i+=3;continue}
      }
      const id=mesh[i];
      if(background){if(id!==3)continue}
      else if(id===0||id===3)continue;
      if(id===1){
        // A little pigment beyond the inner contour. Blend from the proof,
        // never from a pixel already affected by a neighbouring ink stroke.
        const ink=proof[i];
        if(mesh[i-1]===0||mesh[i-1]===3)pixels[i-1]=lerp8(proof[i-1],ink,47);
        if(mesh[i+1]===0||mesh[i+1]===3)pixels[i+1]=lerp8(proof[i+1],ink,47);
        if(mesh[i-W]===0||mesh[i-W]===3)pixels[i-W]=lerp8(proof[i-W],ink,47);
        if(mesh[i+W]===0||mesh[i+W]===3)pixels[i+W]=lerp8(proof[i+W],ink,47)
      }
      const c=proof[i],g=c&65280;
      const a=proof[i-1],b=proof[i+1],u=proof[i-W],v=proof[i+W];
      const l=abs(g-(a&65280)),r=abs(g-(b&65280)),t=abs(g-(u&65280)),d=abs(g-(v&65280));
      if((l|r|t|d)<4096)continue;
      const x=max(l,r),z=max(t,d),step=min(x,z),contrast=max(x,z);
      if(contrast<4608)continue;
      const k=id===4||id===8?46:id===1?102:88;
      // Minimize loss of density in one-pixel contours, especially finger seams.
      const amount=min(l,r)>7800||min(t,d)>7800?k>>1:step>4200?k:k>>1;
      const horizontal=l>r?a:b,vertical=t>d?u:v;
      pixels[i]=lerp8(c,lerp8(horizontal,vertical,128),amount)
    }
  }
}
function finish(){
  soften(false);c.putImageData(frame,0,0)
}

// Perspective-correct paint coordinates are carried as u/z and v/z.
function woodPoint(x,y,z,u,v){
  const p=vertex(x,y,z);
  p.push(u*p[2],v*p[2]);return p
}
function woodFace(a,b,d,k,fog,surface,offset=0){
  if(a[2]<=0||b[2]<=0||d[2]<=0||max(a[2],b[2],d[2])>8){
    if(a[2]>0&&a[2]<=8||b[2]>0&&b[2]<=8||d[2]>0&&d[2]<=8)clipped(a,b,d,(u,v,w)=>woodFace(u,v,w,k,fog,surface,offset));
    return
  }
  // Most of the outer whorls never reach a scanline.
  if(a[1]<0&&b[1]<0&&d[1]<0||a[1]>=H&&b[1]>=H&&d[1]>=H)return;
  let aux;
  if(a[1]>b[1]){aux=a;a=b;b=aux}
  if(b[1]>d[1]){aux=b;b=d;d=aux}
  if(a[1]>b[1]){aux=a;a=b;b=aux}
  const top=max(0,ceil(a[1])),bot=min(H,ceil(d[1]));
  if(top>=bot||min(a[0],b[0],d[0])>=W||max(a[0],b[0],d[0])<0)return;
  const dh=1/(d[1]-a[1]);
  const cutout=surface===firProfiles;
  const glaze=k<1?0xff170e17:0xff7aabd8,opacity=(abs(1-k)*256)|0,mist=(fog*256)|0;
  for(let y=top;y<bot;y++){
    const m=y<b[1]?a:b,n=y<b[1]?b:d;
    const t=(y-m[1])/(n[1]-m[1]),s=(y-a[1])*dh;
    const l=mix(a[0],d[0],s),r=mix(m[0],n[0],t);
    const left=max(0,ceil(min(l,r))),right=min(W,ceil(max(l,r)));
    if(left>=right)continue;
    const inv=1/(r-l);
    let q=mix(a[2],d[2],s),u=mix(a[3],d[3],s),v=mix(a[4],d[4],s);
    const dq=(mix(m[2],n[2],t)-q)*inv,du=(mix(m[3],n[3],t)-u)*inv,dv=(mix(m[4],n[4],t)-v)*inv;
    q+=(left-l)*dq;u+=(left-l)*du;v+=(left-l)*dv;
    if(cutout){
      for(let i=y*W+left,end=y*W+right;i<end;i++,q+=dq,u+=du,v+=dv){
        if(q<=depth[i])continue;
        // The core is solid. Discard gaps between sprays before writing depth.
        if(v>0&&v*255>q*surface[offset+((u/q)|0)])continue;
        pixels[i]=k;depth[i]=q;mesh[i]=treeInk?treeInk+1:5
      }
      continue
    }
    for(let i=y*W+left,end=y*W+right;i<end;i++,q+=dq,u+=du,v+=dv){
      if(q<=depth[i])continue;
      const D=1/q,U=u*D,V=v*D;
      let pigment;
      if(surface===oakFringe){
        pigment=surface[((floor(V)&511)<<9)+(floor(U)&511)];
        if(!(pigment&0x80000000))continue
      }else if(surface!==loam) pigment=sampleGround(surface,U,V,511,9);
      else {
        const x=floor(U),j=floor(V),a=x&511,b=j&1023;
        const s=a<256?a:511-a,t=b<512?b:1023-b;
        const h=a===255||a===511?0:a<256?1:-1,l=b===511||b===1023?0:b<512?256:-256;
        const off=s+(t<<8),f=((U-x)*256)|0;
        pigment=lerp8(lerp8(surface[off],surface[off+h],f),lerp8(surface[off+l],surface[off+h+l],f),((V-j)*256)|0)
      }
      let col=lerp8(pigment,glaze,opacity);
      // Spruce bark enters the green shade of the lowest whorl. Use the
      // vertical bark coordinate so the wash also follows clipped faces.
      if(offset===-1&&V<376)col=lerp8(col,0xff192a0c,(206*ease((376-V)/143))|0);
      if(offset===-2&&V<332)col=lerp8(col,0xff223119,(245*ease((332-V)/112))|0);
      if(glazeBark){
        // Resolve just the nearest surface of each stem. Do not accumulate
        // opacity at the joins between roots and trunk or on its back faces.
        if(mesh[i]!==glazeBark)distancePaint[i]=pixels[i];
        pixels[i]=lerp8(distancePaint[i],col,barkWeight);mesh[i]=glazeBark
      }else{
        pixels[i]=mist?lerp8(col,0xffb7b9a2,mist):col;mesh[i]=treeInk||2
      }
      depth[i]=q
    }
  }
}
