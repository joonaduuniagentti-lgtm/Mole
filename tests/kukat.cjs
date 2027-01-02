// Run from the repository with Node and @napi-rs/canvas (tested with 0.1.100).
// No modified game exports, network, snapshots or browser globals needed.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {loadImage,createCanvas}=require('@napi-rs/canvas');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const files=[...read('index.html').matchAll(/src="(\d+.js)\?v=(\d+)"/g)];
assert.equal(files.length,3);
assert.equal(new Set(files.map(x=>x[2])).size,1,'mixed script versions');
assert.equal(read('MUUTOKSET.md').match(/^## v(\d+)\b/m)?.[1],files[0][2],'update the release notes');
const game=files.map(x=>read(x[1])).join('\n').split('Promise.all([field.decode')[0]
  .replace(/const field=new Image\(\).*\nfield.src=.*/,'const [field,room,horizonArt]=fields;');
assert.doesNotMatch(game,/\b(openSight|foregroundHeight|bellOpacity|glazeBark|friendOpacity|refugeScreen|barkOpacity)\b/);

function checks(){
  prepare();resolution();populate();ready=true;mute=true;viewpoint(you);
  const approx=(a,b,eps=1e-5)=>assert(Math.abs(a-b)<eps,a+' vs '+b);
  const tick=(n=1)=>{while(n-->0)update(1/60)};
  const press=code=>listeners.keydown({code,target:{tagName:'CANVAS'},preventDefault(){}});
  const releaseKey=code=>listeners.keyup({code});
  const pointer=(type,pointerType,x,y)=>listeners[type]({type,pointerType,pointerId:1,clientX:x,clientY:y,preventDefault(){}});
  const count=id=>mesh.reduce((n,k)=>n+(k===id),0);
  const step=(x,z)=>{
    const a=you.x,b=you.z;you.x=x;you.z=z;
    t+=1/60;sway(1/60,a,b,mate.x,mate.z)
  };
  const walk=(o,u,v,n)=>{for(let i=1;i<=n;i++)step(o.x+.02,o.z+mix(u,v,i/n))};
  const restore=o=>{
    for(let i=0;i<150;i++)step(o.x,o.z-4);
    assert(!o.flex&&!yielding.has(o),'stem should settle after release')
  };
  for(const p of [...plants,...garden])assert(flowerPrint.has(p.col),'unlisted flower');
  assert.deepEqual([...new Set(herbs.map(o=>o.id))].sort(),[-1,0,1,2,3,4,5,6,7]);
  const homeView={...you};
  draw();assert(count(4)>500&&count(12)>100);
  if(W>H){press('KeyW');tick(14);releaseKey('KeyW')}
  else{pointer('pointerdown','touch',50,460);pointer('pointermove','touch',50,370);tick(14);pointer('pointerup','touch',50,370)}
  assert(you.z<homeView.z-.3);tick(3);
  Object.assign(you,homeView);
  // Inspect the actual radius and mesh height submitted for one plant while
  // rotating the camera. Normal changes in perspective are allowed.
  const test=herbs.find(o=>o.id===0&&o.x>1);
  const initial=test.h,bud=test.motif.buds[0],oldPrint=bloomPrint,oldStamp=stamp;
  let samples=0;
  stamp=(shape,o,a,ink,h=o.h)=>{
    if(o===test)approx(h,initial);
    return oldStamp(shape,o,a,ink,h)
  };
  bloomPrint=(point,r,id,...args)=>{
    approx(r,initial*bud.r);samples++;
    return oldPrint(point,r,id,...args)
  };
  function sample(){
    depth.fill(0);mesh.fill(0);movingHerbs.length=0;movingHerbs.push(test);
    viewpoint(you);drawHerbs(true)
  }
  for(const a of [0,.5,PI,-1.7]){
    yaw=a;pitch=.078;clearBoom();
    you.x=test.x-.65*sin(a);you.z=test.z-.65*cos(a);sample()
  }
  assert.equal(samples,4);
  yaw=0;pitch=.52;you.a=PI;clearBoom();
  walk(test,1.3,0,50);walk(test,0,0,50);
  assert(test.flex?.flat>.98);sample();assert.equal(samples,5);
  const root=bentPoint(test,test.x,0,test.z),rest=project(test.x,0,test.z);
  root.forEach((v,i)=>approx(v,rest[i]));
  const tip=bentPoint(test,test.x,test.h,test.z);
  const delta=1/tip[2]-1/root[2];
  const side=((tip[0]-W/2)/tip[2]-(root[0]-W/2)/root[2])/F;
  const up=((cy-tip[1])/tip[2]-(cy-root[1])/root[2])/F;
  assert(hypot(delta,side,up)>.97*initial,'length lost underfoot');
  const held=test.flex.angle;walk(test,0,0,40);approx(test.flex.angle,held);
  walk(test,0,-1.5,26);assert((test.flex?.angle||0)<.24);
  restore(test);approx(test.h,initial);stamp=oldStamp;bloomPrint=oldPrint;
  // All flower sources, including the small woodland plants, share release.
  wet=t-3;
  const types=[...Array.from({length:8},(_,id)=>herbs.find(o=>o.id===id)),bells[0],
    plants[0],garden[0],spires[0],lace[0],woodBeds.find(o=>o.variant&&hypot(o.x,o.z)<19)];
  for(const o of types){
    const {x,z,h}=o;
    walk(o,1.2,0,32);walk(o,0,0,24);
    assert(o.flex?.angle>.8,'no contact at '+[x,z]);assert(onStem(o,o.flex,{x,z,r:.17}));
    restore(o);assert.deepEqual([o.x,o.z,o.h],[x,z,h])
  }
  const oldMate={...mate};
  Object.assign(mate,{x:test.x,z:test.z});
  for(let i=0;i<30;i++)step(0,0);
  assert(test.flex?.flat>.95,'hedgehog contact');Object.assign(mate,oldMate);restore(test);
  // Test through a real overlapping pose. Sample only pixels owned by the
  // doorbell, with the player *behind* it, and invoke normal event handlers.
  let poses=0;
  for(const a of [-PI/2,-PI,-3*PI/4])for(const d of [.94,1.9,3.8]){
    yaw=a;pitch=.118;dist=6.18;clearBoom();
    Object.assign(you,{x:bellRoot.x-d*sin(a),z:bellRoot.z-d*cos(a)});
    const pos={...you};limit(you);approx(length2(you,pos),0);
    for(let i=0;i<36;i++)advanceBoom(1/60);
    draw();
    let hit=null;
    for(let j=0;j<3&&!hit;j++){
      const b=bellAnchor(j),tip=bellTips[j];
      const [x,y]=project(b.x+.038*sin(tip.a),b.y-.18,b.z+.038*cos(tip.a));
      if(x>=0&&x<W&&y>=0&&y<H&&mesh[floor(y)*W+floor(x)]===12&&targetAt(x,y)==='bell')hit=[x,y]
    }
    assert(hit,'no solid, tappable cup '+[a,d,W,H]);poses++;
    if(d===.94&&a===-PI/2){
      pointer('pointerdown',W>H?'mouse':'touch',...hit);
      pointer('pointerup',W>H?'mouse':'touch',...hit);
      assert.equal(bellMotion.hit,t);assert(bellMotion.speed>0);
      t+=.5;press('KeyE');releaseKey('KeyE');assert.equal(bellMotion.hit,t);
      for(let j=0;j<14;j++)updateHomeBell(1/60,true);
      assert(abs(bellMotion.x)>.01);draw();assert(count(12)>100);
      Object.assign(bellMotion,{x:0,z:0,vx:0,vz:0,speed:0,dip:0,rest:0})
    }
  }
  Object.assign(you,homeView);yaw=0;dist=6.18;pitch=.09;clearBoom();wet=-1;
  select('pot');tick(260);assert.equal(gardenGrowth(),1,'watering');draw();
  console.log(W+' × '+H+' OK | '+types.length+' bends, both walkers, '+poses+' doorbell views, E, pointer, watering');
}

async function run(){
  const fields=await Promise.all(['01','02','07'].map(p=>loadImage(path.join(__dirname,'..',p+'.webp'))));
  for(const [clientWidth,clientHeight] of [[720,480],[360,660]]){
    const listeners={},on=(name,fn)=>listeners[name]=fn;
    const main={clientWidth,clientHeight,addEventListener:on,classList:{add(){},remove(){}}};
    const cv=createCanvas(1,1);
    cv.addEventListener=on;cv.focus=cv.setPointerCapture=()=>{};
    cv.getBoundingClientRect=()=>({left:0,top:0,width:clientWidth,height:clientHeight});
    const document={...main,querySelector:s=>s==='canvas'?cv:main,createElement:()=>createCanvas(1,1),getElementById:()=>({...main,setAttribute(){}})};
    new Function('fields','window','document','listeners','assert',game+'\n('+checks.toString()+')()')(fields,main,document,listeners,assert)
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
