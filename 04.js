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
let fidelity=1,W,H,F,pixels,depth,frame,cy,cp,sp,camX,camY,camZ,sn,cs,yaw=0,pitch=.193,dist=5.1;
let ground,sky,bark,lightMap,distancePaint,mesh,ox=0,oz=0,oy=0,os=0,oc=1,sc=1,edge=0;
function place(x=0,y=0,z=0,a=0,s=1){
  ox=x;oy=y;oz=z;os=sin(a)*s;oc=cos(a)*s;sc=s
}
function viewpoint(p){
  sn=sin(yaw);cs=cos(yaw);
  // Keep the viewing radius while lifting the camera over an obstructed sightline.
  let reach=dist;
  const radius=dist/cos(pitch);
  if(!inside)for(const o of trees){
    const x=o.x-p.x,z=o.z-p.z,along=x*sn+z*cs,side=abs(x*cs-z*sn);
    const r=o.r*1.14+.15;
    if(along<=0||along>dist+r+1||side>=r+1)continue;
    const edge=along-sqrt(max(0,(r+.46)**2-side*side));
    const sideClear=clip((side-r+.15)/1.15),behind=clip(1-along/1.26);
    const s=max(sideClear,behind);
    const horizontal=mix(max(.24,edge),dist,s*s*(3-2*s));
    reach=min(reach,horizontal)
  }
  cp=reach/radius;sp=sqrt(max(0,1-cp*cp));
  camX=p.x+sn*reach;camZ=p.z+cs*reach;camY=1.09+radius*sp;
  cy=H*(inside?.633:.49)
}
function project(x,y,z){
  const dx=x-camX,dz=z-camZ,dy=y-camY,d=-dx*sn-dz*cs;
  const w=d*cp-dy*sp;
  const inv=1/(w||1e-8),q=F*inv;
  return [W*.5+(dx*cs-dz*sn)*q,cy-(d*sp+dy*cp)*q,inv]
}
function groundPoint(u,v){
  let a=(u-W*.5)/F,b=(cy-v)/F;
  const k=camY/max(.025,sp-b*cp),d=(cp+b*sp)*k;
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
  return project(ox+x*oc+z*os,oy+y*sc,oz+z*oc-x*os)
}
function resolution(){
  const w=screenArea.clientWidth,h=screenArea.clientHeight;
  const ratio=min(window.devicePixelRatio||1,1220/w,745/h)*fidelity;
  W=canvas.width=Math.round(w*ratio);H=canvas.height=Math.round(h*ratio);
  F=min(H*1.075,W*1.38);frame=c.createImageData(W,H);
  pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(W*H);
  distancePaint=new Uint32Array(W*H);mesh=new Uint8Array(W*H)
}
function samplePhoto(img,x,y,w,h,dw,dh){
  const layer=document.createElement('canvas');layer.width=dw;layer.height=dh;
  let ctx=layer.getContext('2d');ctx.drawImage(img,x,y,w,h,0,0,dw,dh);
  return new Uint32Array(ctx.getImageData(0,0,dw,dh).data.buffer)
}
function prepare(){
  sky=samplePhoto(horizonArt,0,0,2116,743,2048,512);
  bark=samplePhoto(field,3,7,192,303,256,512);
  const a=samplePhoto(field,848,515,333,102,256,128);
  const b=samplePhoto(field,1307,516,351,92,256,128);
  ground=new Uint32Array(512*512);
  const R=rand(9228);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    let u=x<256?x:511-x,v=(y&255)<128?y&127:127-(y&127);
    const i=u+v*256;
    let col=blend(a[i],b[i],.5+.25*sin(x*.073)+.24*cos(y*.078));
    ground[x+y*512]=blend(col,color(0x587e3b),.22+.081*sin(y*.05+x*.02)+.095*R())
  }
}
function landscape(){
  depth.fill(0);mesh.fill(0);
  const horizon=cy-F*sp/cp;
  const low=clip(ceil(horizon+F*camY/(21*cp*cp)),0,H);
  const start=1024-yaw*2048/PI;
  const uMap=new Int32Array(W);
  for(let x=0;x<W;x++){
    let u=floor(start+Math.atan((x-W*.5)*cp/F)*2048/PI)&4095;
    uMap[x]=u>=2048?4095-u:u
  }
  for(let y=0;y<low;y++){
    let v=clip(floor(389+(y-horizon)*cp*cp*652/F),0,511)*2048;
    for(let x=0,i=y*W;x<W;x++,i++)pixels[i]=sky[v+uMap[x]]
  }
  for(let y=0;y<H;y++){
    const b=(cy-y)/F;
    if(sp-b*cp<=0)continue;
    const d=camY/(sp-b*cp),q=1/d,forward=(cp+b*sp)*d;
    if(d>39&&y<low)continue;
    const incX=cs*d/F,incZ=-sn*d/F;
    let x=camX-forward*sn-W*.5*incX,z=camZ-forward*cs-W*.5*incZ;
    const fog=clip((d-9)/20)*.39,fade=y<low?clip((d-22)/15):0;
    for(let u=0,i=y*W;u<W;u++,i++,x+=incX,z+=incZ){
      const offset=(floor(x*50)&511)+((floor(z*48)&511)<<9);
      let col=ground[offset];
      if(abs(z-pool.z)<4.34&&abs(x-pool.x)<5.8){
        col=water[(256+floor((x-pool.x)*44))+((192+floor((z-pool.z)*44))<<9)]||col
      }
      if(abs(x)<36&&abs(z)<36){
        const shade=lightMap[(1024+floor(x*28))+((1024+floor(z*28))<<11)];
        if(shade)col=blend(col,0xff382e0d,shade/255)
      }
      if(fog)col=blend(col,0xffbbd0d5,fog);
      if(fade)col=blend(col,pixels[i],fade);
      pixels[i]=col;depth[i]=q-.00025
    }
  }
  distancePaint.set(pixels)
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
    for(let i=y*W+left,end=y*W+right;i<end;i++,q+=step){
      if(q>depth[i]){pixels[i]=col;depth[i]=q;mesh[i]=edge}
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
        quad(prev[i],prev[next],row[next],row[i],tint(rgb,1-amount*f))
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
    if(i)quad(oldA,oldB,v,u,tint(col,.944+.05*S));
    oldA=u;oldB=v
  }
}
function stroke(path,r,col){
  for(let i=1;i<path.length;i++)tube(path[i-1],path[i],r,r,col,5)
}
function shade(x,z,w,d,opacity=.24){
  const a=project(x,0,z),b=project(x+w,0,z),q=a[2];
  if(q<=0||q>1.7)return;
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
function inkEdges(bake=false){
  for(let i=W+1;i<pixels.length-W-1;i++){
    if(mesh[i]===2){
      if(bake)mesh[i]=3;
      const n=((Math.imul(i^(i>>>5),0x6abdef2b)>>>28)-8)*.003;
      const f=clip((.125-depth[i])*5.8,0,.47);
      let painted=blend(f?blend(pixels[i],0xffccb9a7,f):pixels[i],n>0?0xffefe8cf:0xff20201b,abs(n));
      if(depth[i]<.04545)painted=blend(painted,distancePaint[i],clip((1/depth[i]-22)/10));
      pixels[i]=painted;
      continue
    }
    if(mesh[i]!==1)continue;
    const q=depth[i],e=q*q*.075;
    if(q-depth[i-1]>e||q-depth[i+1]>e||q-depth[i-W]>e||q-depth[i+W]>e)pixels[i]=0xff19131c
  }
}

// Perspective-correct paint coordinates are carried as u/z and v/z.
function woodPoint(x,y,z,u,v){
  const p=vertex(x,y,z);
  p.push(u*p[2],v*p[2]);return p
}
function woodFace(a,b,d,k,fog,surface=bark){
  if(a[2]<=0||b[2]<=0||d[2]<=0||max(a[2],b[2],d[2])>8){
    if(a[2]>0&&a[2]<=8||b[2]>0&&b[2]<=8||d[2]>0&&d[2]<=8)clipped(a,b,d,(u,v,w)=>woodFace(u,v,w,k,fog,surface));
    return
  }
  if(a[1]>b[1])[a,b]=[b,a];
  if(b[1]>d[1])[b,d]=[d,b];
  if(a[1]>b[1])[a,b]=[b,a];
  const top=max(0,ceil(a[1])),bot=min(H,ceil(d[1]));
  if(top>=bot||min(a[0],b[0],d[0])>=W||max(a[0],b[0],d[0])<0)return;
  const dh=1/(d[1]-a[1]);
  const glaze=k<1?0xff170e17:0xff7aabd8,opacity=abs(1-k);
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
    for(let i=y*W+left,end=y*W+right;i<end;i++,q+=dq,u+=du,v+=dv){
      if(q<=depth[i])continue;
      let x=floor(u/q)&511,j=floor(v/q)&1023;
      let col=blend(surface[(x<256?x:511-x)+((j<512?j:1023-j)<<8)],glaze,opacity);
      pixels[i]=fog?blend(col,0xffb7b9a2,fog):col;depth[i]=q;mesh[i]=2
    }
  }
}
