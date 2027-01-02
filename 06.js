'use strict';
let trees=[],plants=[],shrooms=[],rocks=[],shrubs=[];
const leaves=[0x47612f,0x325133,0x36592d,0x607139],colors=[0x7771bd,0xfffcdd,0xf5bd29,0xee6066,0xc45c84,0x839dd8];
const docks=[],ferns=[],bells=[],bounds=76,treeOrder=[];
// Keep the fixed skyline and its light map independent of the viewing range.
const propFar=37,skyline=79,shadeExtent=bounds+skyline,shadeScale=512/shadeExtent;
const treeClear=67,treeFar=172;
let treeInk=0;
// Far meshes keep the same forks, whorls and painted surfaces, with fewer
// facets around small limbs. The threshold is independent of camera yaw.
function distant(o){return (o.x-camX)**2+(o.z-camZ)**2>43*43}
// Plan the open meadow by the shore first. Beyond the first irregular
// fringe the gaps depend on crown size and on the density of each stand.
function spruce(x,z,h,turn,seed,lift=0){
  trees.push({x,z,h,turn,seed,lift,r:h*(.038+.006*sin(seed)),spruce:true})
}
const pool={x:6,z:-46,rx:12.4,rz:8.6};
function poolDist(x,z){
  const u=(x-pool.x)/pool.rx,v=(z-pool.z)/pool.rz;
  return u*u+v*v+.117*sin(x*.53+z*.27)+.058*cos(z*.91-x*.24)
    +.024*sin(x*1.35+z*.71)+.011*cos(z*2.86+x*1.93)
}
function populate(){
  // Three old trees at separate glades. Keep their roots, all the limbs
  // and a little grass around the silhouette clear of neighbouring trees.
  const root=rand(2216);
  for(const [x,z,r] of [[-39.4,-12.5,1.77],[43,-29,1.90],[2,54,1.82]]){
    const a=atan2(-x,-z),seed=root()*57;
    trees.push({x,z,r,h:oakScale*r,seed});
    for(let i=0;i<6;i++){
      const b=a+.34+i*.91,d=r*1.26+root()*.62;
      ferns.push({x:x+d*sin(b),z:z+d*cos(b),a:b,h:.62+root()*.62})
    }
  }
  // An uneven sunny bowl between two old stands. The pair shorter than
  // the others frame the opening of the path, not the player.
  const pine=rand(481);
  for(const [x,z,h,turn,lift] of [
    [-9.2,-6.55,27.7,.26,.23],[-13.7,-9.6,20.8,-1.7,.06],
    [-8.26,-14.5,19.5,.41,.13],[-4.5,-19.7,14.4,-.54,.06],
    [8.74,-14,21.7,.83,.08],[11.3,-8.07,30.1,-.22,.18],
    [14.2,-2.8,20.1,.08,.54],[10.9,5.7,24.6,.47,.12],[7.1,10.87,17.4,.11,.08],
    [3.38,15.2,25.9,-1.1,.83],[-3.3,12,23.1,.23,.09],[-7.7,13.7,14.7,.38,.16],
    [-13.12,8.85,27.5,1.42,.09],[-10.6,1.48,20,-.26,.11],
    [-16.7,-8.28,24,.21],[-13.74,-17.35,21.8,-.81,.95],[-11.3,-26.6,24.5,.13,1.12],
    [7.5,-23.4,17.1,-.15],[15.6,-18.3,25.4,.62],[18.8,-8.4,20.7,-.36,.71],
    [21.3,.3,26.8,1.2],[15.5,7.8,23.2,.32,.88],[12.5,15.4,20.2,-.81],
    [4.1,21.5,19.5,-.05],[-6.3,18.3,26.8,.24],[-14.3,14.4,22.4,.15],
    [-18.2,5.1,25.7,.76],[-20.8,-.87,19.8,-.46,1.06],[-21.45,-13.6,19.2,.6],
    [-20.3,-20.3,26.8,.62],[-6.2,-30.8,18.3,-.08],[9.1,-31.2,21.4,.09],
    [16,-28.3,27.1,.38],[25.8,-14.5,23.8,-.68],[24.6,10.6,26.6,-.54],
    [17.4,25.6,19.1,.15],[-1.4,26.7,21.4,.35],[-13.7,23.5,25.8,.8],
    [-23.8,12.4,23.3,.55],[-.65,-27.1,12.3,.18,.01],
    [-3.23,-15.58,10.18,-.22,0]
  ])spruce(x,z,h,turn,pine()*57,lift);
  // A low fern at selected roots, independent of the meadow seed.
  const fernSeed=rand(6218);
  for(const o of trees)if(o.spruce&&fernSeed()>.25){
    const a=atan2(-o.x,-o.z)+1.55*(fernSeed()-.5),d=o.r*(1.04+fernSeed()*.28);
    ferns.push({x:o.x+d*sin(a),z:o.z+d*cos(a),a,h:.52+fernSeed()*.39})
  }
  const R=rand(2852955803); // Keep the opening flower pattern independent of the trees.
  const clear=(x,z)=>trees.every(o=>hypot(x-o.x,z-o.z)>o.r*1.33)&&hypot(x-home.x,z-home.z)>1.65;
  for(let i=0;i<86;i++){
    const a=R()*TAU,r=3.3+R()*10,x=sin(a)*r,z=cos(a)*r;
    if(!clear(x,z)||abs(x)<1.9&&z>0&&z<7||hypot(x-pot.x,z-pot.z)<1.1||hypot(x-fruit.x,z-fruit.z)<1.35)continue;
    plants.push({x,z,h:.38+R()*.72,col:colors[i%6],n:3+floor(R()*3),a})
  }
  for(let i=0;i<200;i++){
    let a=R()*TAU,r=1.5+R()*11;
    if(hypot(sin(a)*r,cos(a)*r-1.55)<.75)continue;
    shrubs.push({x:sin(a)*r,z:cos(a)*r,h:.08+R()*.29,a})
  }
  for(let i=0;i<63;i++){
    let a=R()*TAU,r=1.7+R()*11;
    rocks.push({x:sin(a)*r,z:cos(a)*r,h:.025+R()*.091})
  }
  for(let [x,z,h] of [[-3.41,1.99,1.22],[4.42,-.49,1.35],[-5.7,1.85,1.42],[3.77,5.91,1.11],[-1.42,-5.56,1.32],[-4.82,5.3,1.64],[7.3,-1.34,1.61],[1.33,-7.2,1.26],[-3.91,-3.73,1.13],[-5.41,-5.31,1.33],[5.18,7.77,1.41]]){
    bells.push({x,z,h,a:R()*TAU})
  }
  for(let i=0;i<77;i++){
    const a=R()*TAU,r=10+R()*7,x=r*sin(a),z=r*cos(a);
    if(clear(x,z))plants.push({x,z,h:.48+R()*.84,col:colors[floor(R()*6)],n:3,a})
  }
  outskirts(clear);
  const brush=rand(9201);
  for(const [x,z,h] of [[-1.95,3.87,1.37],[1.94,3.94,1.45],[4.12,-.17,.73],
      [-3.61,-2.62,1.31],[-2.77,-14.37,1.13],[2.83,-15.31,.91]]){
    docks.push({x,z,h,a:brush()*TAU})
  }
  for(const o of ferns)if(brush()<.47&&clear(o.x,o.z)&&poolDist(o.x,o.z)>1.21){
    docks.push({...o,h:o.h*1.39})
  }
  for(let i=0;i<520;i++){
    const a=brush()*TAU,d=1+brush()*21,x=sin(a)*d,z=cos(a)*d;
    if(clear(x,z)&&poolDist(x,z)>1.1&&hypot(x,z-1.55)>.72)shrubs.push({x,z,h:.073+brush()*.15,a})
  }
  shrubs=shrubs.filter(o=>poolDist(o.x,o.z)>1.02&&length2(o,home)>1.48&&hypot(o.x,o.z-1.55)>.61);
  botany(clear);
  // A low fringe leaves the lip of the burrow readable from either side.
  for(const [x,z,h,a] of [[-1.6,.08,.56,2],[-1.42,.51,.28,1],[-1.26,.98,.18,3],
      [.83,1.32,.19,4],[1.08,-1.25,.39,0],[-.31,-1.46,.24,1]]){
    shrubs.push({x:home.x+x,z:home.z+z,h,a})
  }
  docks.push({x:home.x-1.58,z:home.z+.65,h:.73,a:2.07});
  shrubs.push({x:home.x+.78,z:home.z+1.37,h:.33,a:.52});
  plants.push({x:home.x+.87,z:home.z+1.39,h:.32,a:2.3,n:3,col:colors[2]});
  plants.push({x:home.x-1.46,z:home.z+.89,h:.44,a:.64,n:3,col:colors[1]});
  wildBeds();
  rootClusters();
  copses();
  // From the low doorway the eye follows an empty strip to the ridge.
  // The brush is darkest outside that patch of sun. Group species in
  // islands to give them a scale, a direction and a place to return to.
  const seeded=rand(7023),ink=wash(32,9811);
  function prune(group,keep){
    let i=0;
    for(const o of group)if(keep(o))group[i++]=o;
    group.length=i
  }
  const inWood=o=>hypot(o.x,o.z)>19.8&&hypot(o.x+19.2,o.z+6.6)>6.4;
  for(const group of [plants,ferns,spires,bells,docks,shrubs,rocks]){
    prune(group,o=>{
      const w=ink(o.x/5,o.z/5);
      if(group===rocks)return seeded()<.17;
      if(group===shrubs){
        if(!inWood(o))o.h*=.82;
        return seeded()<(inWood(o)?.77:.14)+.49*w
      }
      if(!inWood(o))return false;
      if(group===ferns||group===docks)return true;
      if(w<-.025||seeded()>.8)return false;
      if(group===plants){
        o.h*=.86;
        const tint=ink(o.x/8+9,o.z/8-5);
        o.col=colors[tint<-.19?3:tint<-.08?0:tint<.07?1:tint<.19?5:2]
      }
      return true
    })
  }
  function sow(group,...tufts){
    for(const [x,z,h,a=seeded()*TAU] of tufts)group.push({x,z,h,a})
  }
  function drift(x,z,h,col,count=4,width=h*.96,turn=0){
    for(let i=0;i<count;i++){
      const b=2.38*i+turn,d=width*sqrt(i/count),j=seeded();
      const p={x:x+d*cos(b),z:z+d*sin(b)*.64,h:h*(1-.46*i/count)*(.83+.27*j),a:TAU*seeded()};
      if(poolDist(p.x,p.z)<1.17||length2(p,home)<1.46)continue;
      plants.push({...p,col:colors[col],n:3+floor(3*seeded())});
      if(j>.49)shrubs.push({...p,h:p.h*.58,a:b})
    }
  }
  // Ribwort, yarrow and an arc of maidenhair close to the lens.
  sow(docks,[-2.44,3.83,1.65,.5],[-1.79,4.14,1.22,1.36],[-1.05,3.8,.85,.14],
    [2.78,4.39,1.68,1.9],[-3.88,.18,.72,2.1],[-5.36,-4.15,2.18,1.19],
    [-6.2,-4.76,2.45,.9],[4.83,-3.14,1.68,1.8],[5.22,.7,1.1],[6.1,-.28,1.32]);
  sow(spires,[-2.11,3.33,1.63,1.74],[-1.38,3.4,.91,.6],[5,-3.51,2.21,1.7],
    [-5.21,-4.6,2.21,.25],[7.34,1.89,1.55],[-7.46,3.34,1.42]);
  sow(ferns,[2.38,3.34,1.08,1.73],[1.84,4.08,.97,.08],[1.13,4.31,.74,1.86],
    [3.88,-1.62,.92],[5.5,-4,1.54],[-4.08,.67,.91],[-4.52,.83,.78]);
  drift(-2.01,2.92,.91,1,3,.42);
  drift(-1.11,3.13,.53,1,2,.38);
  drift(2.62,3.04,.92,3,2,.54);
  drift(-1.41,.63,.28,2,2,.25);
  drift(-3.52,.12,.43,1,2,.25,.35);
  drift(-5.57,-.25,1.12,1,3,.62);
  drift(4.05,-2.52,1.51,3,4,.91,.36);
  drift(3.71,-1.66,.86,4,4,.77);
  drift(5.42,-.15,.84,1,3);
  drift(4.24,.38,.55,2,3);
  drift(7.46,2.21,1.33,1);drift(-6.48,3.88,1.23,0);
  // A low white crest on one side, then a slope of little gold heads.
  drift(-7.3,-9.27,.65,1,5,1.67);drift(-8.97,-8.7,.74,0,3);
  drift(6.76,-10.78,.78,2,6,1.89);drift(8.97,-10.69,.67,2,3);
  drift(6.47,-8.56,.54,1,3,.96);
  drift(-11.92,-13.72,.87,3,3);drift(-10.84,-13,1.13,4,3);
  drift(-10.1,-.94,.76,5,4,1.32);drift(-11.84,-1.88,.78,1,3);
  drift(3.47,-14.92,.86,4,4);drift(4.15,-15.86,.68,2,3);
  drift(-4,-15.83,.56,1,4,1.32);drift(-5.96,-17.32,.68,3);
  sow(bells,[-6.3,3.39,1.57],[7.43,4.17,1.45],[-12.56,-.56,.91],[-9.64,-13.6,1.42],
    [4.67,-15.09,1.26],[6.06,-16.9,1.67],[12.68,-7.77,1.44]);
  sow(ferns,[-8.37,-7.31,1.14],[8.95,-7.68,1.18],[-9.78,-13.34,1.22],[-10.19,-.4,1.34],
    [3.43,-14.29,.83],[-11.87,4.04,1.41],[-13.78,-9.6,.89],[-15.72,-2.25,1.36],
    [-16.96,-1.86,1.13],[-20.48,-2.36,.97],[-20.95,-3.56,.64]);
  sow(docks,[-4.05,-14.96,1.56],[2.43,-14.67,1.37],[-5.44,-17.22,1.11],
    [-10.91,-14.04,1.62],[6.39,-16.53,1.43],[-15.68,-2.97,1.13],[-21.08,-4.61,.91]);
  sow(spires,[4.31,-14.63,1.43],[-4.7,-16.05,1.82],[-11.22,-14.24,1.97]);
  // Each walk away from the pool passes small discrete colonies.
  for(let i=0;i<22;i++){
    const a=TAU*(i+.33)/22,x=sin(a)*(12+seeded()*6.9),z=cos(a)*(11+seeded()*6.8);
    if(z<0&&x<10||abs(z)<4.4)continue;
    drift(x,z,1.01+seeded()*.48,i%6,4,1.49);
    drift(x+1.34,z+.65,.75,i%3+1,3,.96);
    sow(ferns,[x-.5,z+.63,1.29]);sow(docks,[x+1.15,z-.64,1.14]);
    if(i%2)sow(spires,[x+.38,z-.4,1.76]);
    else sow(bells,[x-.65,z-.38,1.57]);
  }
  sow(shrubs,[-1.14,1.45,.181],[-1.04,1.36,.139],[.56,2.94,.229],[.73,2.99,.141],
    [-.62,3.49,.182],[-.76,3.43,.243],[1.06,.87,.13],[-2.97,.65,.29],[-3.17,.69,.32],
    [-3.34,.62,.18],[2.46,.21,.21],[2.29,.17,.19],[2.64,.15,.37],[2.61,.3,.2],
    [-.56,-1.23,.23],[-.46,-1.18,.18],[1.67,-2.44,.22],[1.94,-2.57,.14]);
  sow(rocks,[.79,2.77,.052],[.51,2.62,.038],[-2.86,.45,.074],[-2.64,.54,.041],[-.71,.15,.127],
    [-.55,.09,.062],[2.59,.07,.092],[-.66,3.53,.038]);
  for(const [x,z,h,gold] of [[-1.85,3.52,1.19],[-2.64,3.34,.88],[-1.33,3.59,.88],
      [-5.64,-3.6,2.12],[-4.1,-4.04,1.75,1],[4.15,-3.96,2.02,1],[5.37,-2.61,1.58],
      [-11.4,-12.49,1.58],[-12.36,-.57,1.23],[-16.1,-10.16,1.87],
      [3.42,-15.18,1.32],[-3.61,-15.66,1.46,1],[-5.29,-18.95,1.1],
      [7.73,2.65,1.68],[-6.43,5.11,1.55,1],[-7.27,5.03,1.92],
      [3.84,8.24,1.83],[8.93,6.43,1.53,1]]){
    lace.push({x,z,h,gold,a:seeded()*TAU})
  }
  // Shade under the western branches, from the roots into the light.
  for(const f of ferns)if(f.z>2&&f.x<3||f.x< -16)f.ink=true;
  sow(ferns,[1.39,4.52,1.01,2.1],[-10.74,5.27,1.25],[-18.82,-2.31,.86]);
  for(const [x,z,h,a] of [[-22.53,-7.59,1.21,4.17],[-21.74,-6.49,1.09,4.3],
    [-21.46,-6.74,.65,2.5],[-19.19,-9.63,1.07,.42],[-21.68,-7.1,.84,3.48]]){
    ferns.push({x,z,h,a,ink:true});
  }
  for(const [x,z] of [[-18.42,-4.85],[-17.13,-6.49],[-16.36,-7.72],[-19.8,-7.6],[-20.11,-7.99],
    [-20.72,-6.17],[-19.83,-5.7],[-18.04,-8.32],[-18.68,-5.35],[-20.81,-7.31],[-21.18,-8.74]]){
    for(let k=0;k<5;k++)shrubs.push({x:x+.15*seeded()+k*.084,z:z+.31*seeded(),h:.12+seeded()*.241,a:3*seeded()})
  }
  drift(-20.96,-6.22,.63,0,2,.61);
  drift(-17.7,-8.03,.48,1,3,.59);
  sow(ferns,[-4.42,-9.41,1.04,3.8],[-4.13,-9.35,1.17,3.3]);
  drift(-4.3,-9.07,.72,3,3,.44);
  drift(-3.29,-10.51,.64,2,2,.56);
  drift(-8.66,-15.07,.63,2,3,.58);
  sow(docks,[-3.29,-9.85,1.31,1.96]);

  for(let i=scrub.length-1;i>=0;i--){
    const b=scrub[i];
    if((b.z<-29&&b.z>-37&&b.x>-2.25&&b.x<4.2)||hypot(b.x+8.1,b.z+10.7)<1.65+.54*b.h)scrub.splice(i,1)
  }
  forestFloor();
  treeOrder.push(...trees);
  paintSoil();shore();clearUnderstory();shapeLand();wildMargins();meadowLight();plantBeds();groundLight();paintWalk();paths()
}
// Lay out small drifts with distinct heights and shared hues. Preserve open
// ground in the clearing and on the approaches to the can and berry bush.
const spires=[];
function botany(clear){
  const next=rand(57197);
  const free=(x,z)=>clear(x,z)&&poolDist(x,z)>1.18&&hypot(x-pot.x,z-pot.z)>1.12&&
    hypot(x-fruit.x,z-fruit.z)>1.26&&!(abs(x)<1.9&&z>0&&z<7);
  for(const [x,z,h] of [[-4.95,-1.62,1.66],[3.86,-2.36,1.49],[-4.5,-8.7,1.85],
      [3.47,6.6,1.41],[-3.63,-14.5,1.52],[3.78,-14.1,1.37],[-2.8,-22.3,1.6]]){
    spires.push({x,z,h,a:next()*TAU})
  }
  for(const [x,z,h,a] of [[-2.27,3.55,.72,1.7],[2.28,3.5,.83,-1.58],
      [-3.34,-2.17,1.06,2.4],[2.07,-14.86,.69,.8]]){
    ferns.push({x,z,h,a})
  }
  const drift=wash(16,785);
  for(const o of plants){
    const patch=drift(o.x*.32,o.z*.32);
    if(abs(patch)>.15&&next()<.7)o.col=patch>0?colors[1]:colors[4];
    o.h*=.88+.23*next();
    o.n=next()<.28?2:o.n;
    o.a+=next()*1.93;
    if(next()<.12&&free(o.x,o.z)&&hypot(o.x,o.z)>7)spires.push({...o,h:o.h*1.52})
  }
  for(const o of shrubs){
    const n=drift(o.x*.52,o.z*.52);
    o.h*=.96+.62*n;
    o.a+=3.1*next()
  }
  for(let i=0;i<93;i++){
    const a=next()*TAU,r=3.65+next()*17,x=r*sin(a),z=r*cos(a);
    if(!free(x,z))continue;
    const h=.29+next()*.41;
    for(let j=0;j<4;j++){
      const b=j*2.39+a,k=.21*sqrt(j),X=x+k*cos(b),Z=z+k*sin(b);
      if(free(X,Z))shrubs.push({x:X,z:Z,h:h*(1-.18*j),a:a+j*.37})
    }
  }
  for(const [x,z,h,a] of [[-2.2,2.97,.47,1.2],[2.12,3,.54,4.6],[-2.98,1.65,.53,5.2],
      [3.52,-.72,.59,2],[-1.96,-14.5,.53,2.1],[2.23,-14.47,.66,4.7]]){
    shrubs.push({x,z,h,a})
  }
}
// Leave broad lanes of short grass between patches. Small satellites echo
// the colour of the parent cluster, including where two banks meet.
function wildBeds(){
  const R=rand(70587);
  const patches=[
    [-4.6,2.4,1.35,1,5],[-5.4,.56,1.23,3,4],[-3.4,-3.18,1.25,5,0],
    [4.1,1.55,1.18,5,1],[5.3,-1.7,1.12,2,1],[3.1,-3.55,1.04,3,4],
    [-7.3,-6.8,1.4,1,4],[-9.2,-4.7,1.37,4,0],[6.4,-7.2,1.36,5,0],
    [10,-11,1.53,1,2],[-12.6,-11.2,1.29,2,3],[-14.5,-14,1.21,2,1],
    [9.5,4.7,1.3,1,5],[-7.6,8.2,1.64,4,3],[-5,10,1.3,2,4],
    [5.5,12,1.46,0,1],[7.8,13.4,1.34,1,2],[-9.7,15.2,1.6,3,2],
    [-14,3.8,1.36,5,1],[15.1,-3.55,1.2,3,4],[12.1,7.6,1.4,2,3]
  ];
  // Low clover and fern fans close the foreground corners. Keep the
  // strip immediately in front of the burrow clear at sitting height.
  for(const [x,z,h,col] of [[-2.25,4.26,.62,3],[-1.88,4.48,.46,4],
      [-2.46,4.55,.47,1],[2.25,4.25,.78,1],[1.84,4.53,.39,5],
      [2.28,4.74,.36,2],[-2.83,3.8,.89,2],[2.8,4.42,.61,1]]){
    plants.push({x,z,h,col:colors[col],a:2.1*x,n:4})
  }
  ferns.push({x:-2.64,z:4.29,a:2.4,h:1.04},{x:2.51,z:4.48,a:1.25,h:.83});
  for(const [x,z,h,first,other] of patches){
    const a=R()*TAU;
    for(let i=0;i<7;i++){
      const b=a+i*2.39,d=.54*sqrt(i),u=x+d*cos(b),v=z+d*.7*sin(b);
      if(hypot(u,v)<3||hypot(u-mate.x,v-mate.z)<1.17||hypot(u-patch.x,v-patch.z)<1.06||
         hypot(u-pot.x,v-pot.z)<1.32||length2({x:u,z:v},home)<2.06)continue;
      plants.push({x:u,z:v,h:h*(.59+.34*R())*(1-.05*i),col:colors[i%4===2?other:first],n:3+i%2,a:b});
      if(i===2||i===6)shrubs.push({x:u+.23,z:v,a:b,h:.51*R()+.23})
    }
    if(abs(x)>5.5)ferns.push({x:x-.85,z:z+.72,a,h:.86*h})
  }
}
const sunWash=new Int16Array(512*512);
// Lay a loose wash of light over the forest humus. The line to the
// pond is made of worn patches, with moss growing across the gaps.
const sunFlecks=new Int16Array(1536*1536);
function paintWalk(){
  const coarse=wash(32,2991),soft=wash(128,5903),brush=wash(512,733),speck=wash(256,3642);
  for(let j=40;j<1496;j++){
    const z=(j-768)*.125,path=walkLine(z);
    const follow=ease((-z-3.1)/3.7)*ease((z+37.8)/3.8);
    for(let i=40;i<1496;i++){
      const x=(i-768)*.125,d2=x*x+z*z;
      if(d2<11||d2>8310)continue;
      if(abs(x-6)<16&&abs(z+46)<12&&poolDist(x,z)<1.17)continue;
      const s=soft(x*.692,z*.89),r=brush(x*2.7+.28*s,z*3.4),c=coarse(x*.215+.5*s,z*.249),f=speck(i*.75,j*.73);
      const h=clip((d2-56)/120);
      const l=.68*c+.62*s+.36*r+.22*f;
      const shafts=ease((l-.018)/.483);
      const lit=h*(-13+47*l+112*shafts);
      let road=0;
      if(follow&&abs(x-path)<2.78){
        const u=x-path+.46*s+.29*r+.16*f;
        road=ease((1.37+.53*c-abs(u))/1.18)*follow;
        road*=clip(.72+.74*coarse(x*.33,z*.43)+.49*s+.64*r+.55*f-.18*ease((.42-abs(u))/.34))
      }
      if(x<-4&&x>-18&&abs(z-x*.31)<2.15){
        const a=ease((-x-4)/3)*ease((x+18)/4);
        road=.83*a*ease((1.27+.54*c+.36*r-abs(z-x*.31+.55*s))/1.2)*clip(.79+.56*s+.87*r+.5*f)
      }
      const k=ease((8310-d2)/1230);
      sunFlecks[i+j*1536]=clip((lit+road*(171+37*f))*k,-63,198)
    }
  }
}
function meadowLight(){
  // Low raking light on the ridges, warmer on the crown. Fix the two
  // broad washes to world coordinates so they never follow the camera.
  const scatter=wash(32,607),cloud=wash(8,999),grain=wash(128,91);
  for(let j=0;j<1024;j+=2)for(let i=0;i<1024;i+=2){
    const x=(i-512)/16,z=(j-512)/16,h=elevation(x,z);
    const slope=(elevation(x+.4,z+.23)-elevation(x-.4,z-.23));
    const s=scatter(i/32,j/32),a=cloud(i/128+s*.43,j/128+s*.46),r=grain(i/8,j/8);
    const d=hypot(x-home.x,z-home.z);
    const skirt=hypot(x,z*.93);
    const glade=ease((20-skirt+3.1*a+1.4*s)/8.6);
    const dapple=ease((.94-abs(x*.51+z*.13-.53+1.4*a+s))/.91);
    const clearing=ease((4.3-hypot((x+19.2)*.74,z+6.6))/2);
    const openings=clearing*(.22+ease((1.37-abs(z-.31*x-.89+1.02*a+.72*s))/1.66));
    const canopy=ease((skirt-11+1.8*s)/9.6)*ease((31.8-skirt)/7);
    const heart=ease((7.3-d+1.7*s)/4.3);
    const rim=ease((d-1.42+.45*r)/.6)*ease((2.61+.7*s-d)/.96);
    const light=glade*(5+107*a+46*s+28*r+26*h-267*slope+19*dapple+39*heart)
        +rim*31-canopy*(114-161*a-88*s-38*r)+105*openings;
    sunWash[(i>>1)+(j<<8)]=clip(light,-188,146)
  }
}
function outskirts(clear){
  const rng=rand(3682);
  for(let i=0;i<123;i++){
    const angle=rng()*TAU,d=14.9+rng()*12.6;
    const px=sin(angle)*d,pz=cos(angle)*d;
    const col=px>10&&pz>0?0xfffcdd:px< -10&&pz<0?0xc45c84:colors[floor(rng()*6)];
    for(let j=0;j<3;j++){
      const a=angle+j*2.36,x=px+cos(a)*rng()*1.27,z=pz+sin(a)*rng()*1.27;
      if(poolDist(x,z)<1.21||!clear(x,z))continue;
      if(j===0&&i%5===0)bells.push({x,z,h:1.02+.56*rng(),a});
      else plants.push({x,z,h:.48+rng()*.68,col,n:3,a})
    }
  }
  for(let i=0;i<472;i++){
    const a=rng()*TAU,d=12+rng()*16,x=d*sin(a),z=d*cos(a);
    if(!clear(x,z)||poolDist(x,z)<1.09)continue;
    if(i%5===0)rocks.push({x,z,h:.035+rng()*.115});
    else shrubs.push({x,z,h:.09+rng()*.32,a})
  }
  for(let i=plants.length-1;i>=0;i--)if(poolDist(plants[i].x,plants[i].z)<1.13)plants.splice(i,1)
}
// Use the spaces between the seven buttress roots. Choose a shoulder of
// the trunk, away from radial paths, narrow gaps and the pond.
function rootClusters(){
  const rng=rand(9031);
  for(const tree of trees){
    if(tree.spruce)continue;
    const facing=angle(tree,{x:0,z:0});
    const group=[.76+.145*rng(),.37+.10*rng(),.28+.07*rng()];
    let best=-Infinity,chosen;
    for(let i=0;i<7;i++){
      const a=tree.seed+(i+.5)*TAU/7;
      const cluster=group.map((h,k)=>{
        const b=a+[0,.215,-.205][k],d=tree.r*1.61+[1.64,1.43,1.35][k];
        return {x:tree.x+d*sin(b),z:tree.z+d*cos(b),h}
      });
      let score=1-abs(cos(a-facing)-.48);
      for(const m of cluster){
        if(poolDist(m.x,m.z)<1.24||hypot(m.x,m.z)>bounds-1||
           length2(m,fruit)<2.7||length2(m,patch)<2.4)score=-Infinity;
        for(const other of trees)if(other!==tree){
          const gap=length2(m,other)-1.22*other.r-.47*m.h;
          if(gap<1.6)score=-Infinity;
          else score-=max(0,3-gap)*.15
        }
      }
      if(score>best){best=score;chosen=cluster}
    }
    if(chosen)shrooms.push(...chosen)
  }
  // Leave the cap outlines readable. In particular a fan of fern leaves
  // used to grow straight out of the largest spotted cap.
  for(const [bed,spread] of [[ferns,.99],[docks,.78],[bells,.61],[spires,.32],[plants,.54],[shrubs,.67]]){
    for(let i=bed.length-1;i>=0;i--){
      const o=bed[i];
      if(shrooms.some(m=>length2(o,m)<.47*m.h+o.h*spread))bed.splice(i,1)
    }
  }
}
// Separate the pigment fixed on the pond bed from the mirrored woodland.
// The signed offsets are painted in world space so turning never slides
// the ripples along the shore. Only the small angular map follows the eye.
const water=new Uint32Array(1024*768),lakeFlow=new Uint32Array(1024*768);
const streaks=[],glimmers=[],pads=[],rushes=[],ripples=[],waterGlass=new Uint32Array(512*256);
let pondGaze={until:-1};
function shore(){
  const R=rand(5473),rim=wash(16,702),brush=wash(32,977);
  const bay=color(0x397b89),day=color(0x8bd1da),algae=color(0x467e66);
  for(let j=25;j<744;j++)for(let i=61;i<964;i++){
    const x=pool.x+(i-512)/32,z=pool.z+(j-384)/32,d=poolDist(x,z);
    if(d>1.17)continue;
    const idx=i+(j<<10),paint=sampleGround(ground,x*60,z*60,1023,10);
    const pulp=brush(x*2.35,z*3.48),k=R()-.5;
    if(d>=1){
      const stripe=d-1;
      const sand=blend(color(0xb39462),color(0xf5d48e),clip(.23+.35*pulp+k*.11));
      const bank=blend(sand,paint,.21+.31*ease(stripe*31));
      water[idx]=stripe<.013?blend(bank,color(0x595c32),.34):bank;
      lakeFlow[idx]=(255*ease((stripe+.016*pulp)/.151))|0;
      continue
    }
    const w=brush(x*.67+2,z*4.87),v=brush(x*1.12,z*11.4),l=rim(x*.54,z*.79);
    const bend=.76*w+.33*v+.45*sin(z*9.7+x*.67+1.93*l);
    const rift=.51*bend+.25*sin(2.23*x+z*28.7+w)+.24*sin(z*17.84+x*.6+3.1*l);
    const clear=clip((1-d+.026*w)*4.2);
    let col=blend(bay,day,clip(.59+.39*l+.066*rift+.044*R()));
    col=blend(col,algae,.63*ease((d-.4)*1.92));
    col=blend(col,color(0xb9a452),clip(.93-clear*1.3+.059*v));
    col=blend(col,paint,.041+.042*R());
    if(d>.966)col=blend(col,color(0xe4e09e),.42*ease((d-.966)/.034));
    water[idx]=col;
    const density=clip(.43+.09*w+.07*l+.032*k,.26,.56)*ease(clear*1.62);
    lakeFlow[idx]=(density*256|0)+((128+3.5*bend+1.73*w+k*.51|0)<<8)+((128+6.6*rift+2.7*v+k*.6|0)<<16)
  }
  // Slim broken pale strokes form families running across the water.
  for(let i=0;i<164;i++){
    const x=138+R()*745,y=110+R()*547;
    for(let j=0;j<4;j++){
      const u=x+R()*48-24,v=y+j*3+R()*4,r=4+R()*(j?11:29);
      const a=j>0?.21+R()*.38:.37+R()*.43;
      const px=pool.x+(u-512)/32,pz=pool.z+(v-384)/32;
      if(poolDist(px,pz)<.83)streaks.push({x:px,z:pz,h:r/32,w:.008+a*.021,
        ink:blend(color(0x538c95),color(0xd1e8c6),.15+.61*a)})
    }
    const u=pool.x+(x-512)/32,v=pool.z+(y-384)/32;
    if(i<96&&poolDist(u,v)<.76)glimmers.push({x:u,z:v,a:TAU*R(),length:.15+R()*.47})
  }
  // Locate real coves along a ray. Broken groups leave open sandy landings.
  function bank(a){
    let u=.8,v=1.18;
    const x=pool.rx*cos(a),z=pool.rz*sin(a);
    for(let j=0;j<10;j++){
      const k=(u+v)*.5;
      if(poolDist(pool.x+x*k,pool.z+z*k)>1)v=k;
      else u=k
    }
    return {x:x*u,z:z*u}
  }
  for(const [a,count,tall] of [[.06,5,1.56],[.51,6,1.54],[.93,5,2.14],[1.455,3,1.69],
      [2.28,5,2.05],[2.52,4,1.4],[2.94,5,1.45],[3.64,6,1.84],[4.05,3,1.31],
      [4.53,7,1.78],[5.41,6,2.26],[5.89,3,1.13]]){
    for(let i=0;i<count;i++){
      const h=tall*(.7+.35*R()),p=bank(a+(i-count*.5)*.064);
      const r=i%2?.925+.066*R():.99+.023*R();
      const x=pool.x+r*p.x,z=pool.z+r*p.z;
      rushes.push({x,z,a:R()*TAU,h,seed:floor(R()*5)});
      if(i%2===0)spires.push({x:pool.x+1.085*p.x,z:pool.z+1.084*p.z,a:R()*TAU,h:h*.81})
    }
  }
  for(let k=0;k<37;k++){
    const a=TAU*R(),p=bank(a);
    for(let j=0;j<3;j++){
      const r=.962+.135*R(),x=pool.x+r*p.x+.52*R(),z=pool.z+r*p.z+.4*R();
      rocks.push({x,z,h:(j?.081:.175)*(.53+R())})
    }
  }
  for(const [x,z,r] of [[-8.73,2.62,.68],[-2.8,-5.56,.63],[8.65,-2.14,.72],
      [7.4,3.98,.59],[1.56,6.18,.69],[-6.46,4.84,.63],[-8.75,-1.34,.63],
      [4.1,-4.41,.63],[.14,5.17,.48],[4.35,5.16,.41],[-6.95,1.08,.46]]){
    const shift=TAU*R();
    for(let i=0;i<7;i++){
      const a=i*2.39+shift,h=r*(i?.37+R()*.44:1),d=i?r*(1.73+i*.089):0;
      const u=pool.x+x+d*cos(a),v=pool.z+z+d*sin(a);
      if(poolDist(u,v)>.856||pads.some(p=>(p.x-u)**2+(p.z-v)**2<(.93*(p.h+h))**2))continue;
      pads.push({x:u,z:v,h,a:a+R(),bloom:!i,cream:R()>.6,seed:floor(R()*4)})
    }
  }
  // Plant ranks of slender leaves and little clusters of kingcups.
  for(let i=0;i<12;i++){
    const p=bank(.51*i+.166);
    for(let j=0;j<4;j++){
      const x=pool.x+p.x*1.17+.81*sin(j*2.32),z=pool.z+p.z*1.17+.71*cos(j*2.32);
      if(poolDist(x,z)<1.07)continue;
      if(!j)docks.push({x,z,a:R()*TAU,h:1.04+R()*.48});
      else plants.push({x,z,a:R()*TAU,h:.65+R()*.49,n:4,col:[0xffdf46,0xfffcdd,0x849fde][i%3]})
    }
  }
}
// Mirror the actual shoreline into a small angular map in horizontal/vertical
// slope coordinates. Project y below the surface. Looking up or down changes
// samples from this map, never the positions of the reflected roots.
function mirrorBanks(){
  const m=waterGlass;
  m.fill(color(0xa6c9dc));
  function brush(x,y,r,h,ink){
    const a=max(0,floor(x-r)),b=min(512,ceil(x+r));
    if(a>=b)return;
    for(let j=max(0,floor(y));j<min(256,ceil(y+h));j++)m.fill(ink,a+(j<<9),b+(j<<9))
  }
  for(let i=treeOrder.length-1;i>=0;i--){
    const o=treeOrder[i],dx=o.x-camX,dz=o.z-camZ,d=-dx*sn-dz*cs,side=dx*cs-dz*sn;
    const r=o.crown||o.h*.26;
    if(d<1||d>68||abs(side)>1.4*d+r)continue;
    const s=184/d,x=256+s*side,v=s*(camY+(o.base||0));
    if(v>255)continue;
    const h=o.h*s,w=s*r,tint=ease((d-7)/61);
    const trunk=blend(color(o.kind==='birch'?0xcbce9c:0x355049),color(0x78a39c),tint);
    const green=blend(color(o.spruce?0x13443b:0x236339),color(0x83a59d),tint);
    brush(x,v,o.r*s,h*.94,trunk);
    if(o.spruce){
      const rows=o.whorls||[];
      for(const row of rows){
        const y=v+s*row.lo;
        if(y>255)break;
        const rad=row.r*s,k=(row.hi-row.lo)*s;
        brush(x,y,rad,max(1,k*.17),green);
        brush(x,y,rad*.66,k*.57,green);
        brush(x,y,rad*.37,k*.99,green)
      }
    }else{
      brush(x,v+h*.46,w*.75,h*.44,green);
      brush(x,v+h*.55,w,h*.23,green)
    }
  }
  for(const o of scrub){
    const dx=o.x-camX,dz=o.z-camZ,d=-dx*sn-dz*cs,side=dx*cs-dz*sn;
    if(d<1||d>42||abs(side)>1.4*d+o.h)continue;
    const s=184/d,x=256+s*side,h=o.h*s;
    brush(x,s*(camY+(o.base||0)),h*.41,h*.83,color(0x3d694b))
  }
  for(const o of rushes){
    const dx=o.x-camX,dz=o.z-camZ,d=-dx*sn-dz*cs,side=dx*cs-dz*sn;
    if(d<1||d>35||abs(side)>1.4*d+o.h)continue;
    const s=184/d,x=256+s*side,h=o.h*s;
    brush(x,camY*s,h*.16,h*.61,color(0x345f32));
    brush(x,camY*s,h*.035,h*.8,color(0x32472e));
    brush(x,camY*s+h*.8,h*.048,h*.2,color(0x60432d))
  }
}
function lakePaint(idx,base,x,y){
  const flow=lakeFlow[idx],mix=flow&255;
  if(flow<256)return lerp8(water[idx],base,mix);
  const u=clip(floor(x)+((flow>>8)&255)-128,0,511);
  const v=clip(floor(y)+(flow>>16)-128,0,255);
  return lerp8(water[idx],waterGlass[u+(v<<9)],mix)
}
// Only roots close to a walker and stems still springing back need simulation.
// Stiffness, reach and maximum bend are in world space, independent of view.
const garden=[],rootGrid=new Map(),yielding=new Set();
// The flowers around the nest. A leaf has a painted midrib, fine veins
// and several creases across its curved surface. Small strokes for the
// heads are painted once. Their centres stay attached to the actual stems.
const herbs=[];
let broadLeaves,petalPaint;
function prepareHerbs(){
  const R=rand(705424),paper=wash(64,293),bristle=wash(128,813);
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d',{willReadFrequently:true});
  // One strip of paint per type of ribbing. Colours are taken from the
  // same palette as the fronds and the shaded side of the meadow.
  broadLeaves=new Uint32Array(512*512);
  const pairs=[
    [0x104730,0x68a556,0xc0cd7a],[0x254828,0xabc068,0xd1d188],
    [0x0d3929,0x537839,0x80a151],[0x0b382d,0x438058,0x96bb85]
  ].map(p=>p.map(color));
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const slot=x>>7,f=((x&127)-63.5)/63.5,s=y/511;
    const a=paper(x*.193,y*.029),b=bristle(x*.31,y*.23),u=abs(f+.022*a);
    const [shade,lit,dry]=pairs[slot];
    const v=s*9.7-u*.96-u*u*.87+.064*a,t=v-floor(v);
    const rib=slot===1||slot===3;
    const band=rib?.43+.095*cos(v*TAU):.39+.238*cos(22*u+1.6*s+.52*a);
    let col=blend(shade,lit,clip(band+.31*a+.20*b+.135*(s-.43)-f*.132));
    const vein=rib?.58*max(0,1-abs(t-.5)*8)*(.98-.5*u):.25*max(0,1-abs(u-.95)*27);
    const stripe=max(0,1-u*(rib?19:16));
    broadLeaves[x+(y<<9)]=blend(col,dry,max(stripe*.68,vein))
  }
  g.lineCap='round';g.lineJoin='round';
  function paint(x,y,w,h,ang,hue){
    g.fillStyle=hue;g.beginPath();g.ellipse(x,y,w,h,ang,0,TAU);g.fill()
  }
  function star(r,n,inset,shade){
    g.fillStyle=shade;g.beginPath();
    for(let i=0;i<2*n;i++){
      const a=i*PI/n,k=r*(i%2?inset:.94+.11*R());
      g.lineTo(sin(a)*k,-cos(a)*k)
    }
    g.closePath();g.fill()
  }
  for(let j=0;j<16;j++){
    const i=j%8;
    g.save();g.translate((j%4)*128+64,(j>>2)*128+64);g.rotate((R()-.5)*.24);
    if(i===0||i===1){
      // A three-lobed scarlet cup or a narrow violet crocus.
      for(let k=-1;k<=1;k++)paint(k*18,-6+abs(k)*3,17,45,k*.48,i?'#392c64':'#a32a1d');
      for(let k=-1;k<=1;k++)paint(k*19,-10+abs(k)*4,16,43,k*.46,i?'#6565b8':'#fa5d32');
      g.beginPath();g.moveTo(-44,-16);
      g.bezierCurveTo(-48,18,-15,47,0,47);g.bezierCurveTo(22,42,45,19,44,-20);
      g.bezierCurveTo(25,-39,8,-21,8,-15);g.bezierCurveTo(-1,-33,-17,-32,-21,-17);
      g.bezierCurveTo(-28,-26,-39,-23,-44,-16);
      g.fillStyle=i?'#3f4196':'#ed331b';g.fill();
      paint(1,2,20,37,.02,i?'#5450aa':'#ff421c');
      for(let k=-1;k<=1;k++){
        if(!i)paint(k*22,-24-5*(1-abs(k)),3.6,4.7,k*.27,'#551c21');
        paint(k*23-4,9,3,18,k*.35,'#ffeaca39')
      }
    }else if(i===2){
      // Many tiny rectangular end-strokes curl around the dandelion.
      star(60,25,.77,'#516228');paint(0,0,52,53,0,'#80551e');
      for(let k=6;k>0;k--){
        const count=k*5+4;
        for(let l=0;l<count;l++){
          const a=(l+.57*k+R()*.16)*TAU/count,r=8*k+R()*2;
          g.save();g.rotate(a);g.fillStyle=['#ffd435','#efaa1a','#ffdf36','#e9a904'][floor(R()*4)];
          g.fillRect(-3.65,-r-6.5,7.3,10.5);
          g.fillStyle='#ffed87';g.fillRect(-3,-r-5.3,5.3,3.8);g.restore()
        }
      }
      paint(0,0,5,5,0,'#f3bb29')
    }else if(i===3){
      // A spray of yellow cups with black tips and olive sepals.
      paint(0,12,53,23,.02,'#41352b');
      for(let k=-2;k<=2;k++){
        paint(19*k,3*k*k-8,11.8,24,k*.48,'#49362b');
        paint(18*k,3*k*k-3,10.8,23,k*.49,'#ffca28')
      }
      paint(0,18,31,9,.03,'#e79b1c');
      for(let k=-1;k<=1;k++)paint(k*11,12+2*abs(k),3,5,k*.24,'#784928')
    }else{
      const n=[5,5,11,5][i-4],thin=i===6;
      const tones=[['#972c4a','#c12946','#e73748','#9c2538'],['#b33b6a','#f571a5','#f993c4','#e26b94'],
        ['#656abb','#d7d4ee','#fffae5','#a498c8'],['#2a4299','#416abe','#6f95e4','#435cb7']][i-4];
      star(50,n,.4,tones[0]);
      for(let k=0;k<n;k++){
        g.save();g.rotate(TAU*(k+.08*R())/n);
        if(i===5){
          g.fillStyle=tones[k%2?1:2];g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-27,-27,1,-57);
          g.quadraticCurveTo(23,-33,0,0);g.fill()
        }else{
          paint(0,-29,thin?6:20,23+R()*6,.02,tones[1]);
          paint(thin?-1:-7,-33,thin?5:12,18+R()*5,-.09,tones[2]);
          paint(thin?1:7,-31,thin?4:11,20+R()*4,.13,tones[2]);
        }
        paint(-2,-18,thin?3:6,13,-.09,tones[3]);g.restore()
      }
      paint(0,0,17,17,.03,i===4?'#76172d':'#886020');
      paint(0,0,13,13,0,i===4?'#fff9e2':'#ffcb37');
      if(!thin)paint(0,0,6,6,0,i===4?'#56202a':'#9f481f');
      if(i===4)for(let k=0;k<5;k++)paint(20*cos(k*TAU/5),20*sin(k*TAU/5),4,4,0,'#521826')
    }
    g.restore()
  }
  petalPaint=new Uint32Array(g.getImageData(0,0,512,512).data.buffer);
  for(let i=0;i<petalPaint.length;i++)if(petalPaint[i]>>>24){
    const c=petalPaint[i],k=.16*paper((i&511)/9,(i>>9)/7)+.095*(R()-.5);
    petalPaint[i]=(c&0xff000000)|(lerp8(c,k>0?0xffdbecff:0xff221424,abs(k)*256)&0xffffff)
  }
}
function bloomPrint(p,r,id,tilt,aspect){
  const q=p[2],d=F*q*r;
  if(q<=0||q>8||d<.8||p[0]<-2*d||p[0]>W+2*d||p[1]<-2*d||p[1]>H+2*d)return;
  // At the limit one brush stroke is more stable than subpixel petals.
  if(d<3.6){
    dabPetal(p[0],p[1],q,.75*d,.75*d*aspect,tilt,color([0xf54b21,0x5d5ab3,0xffcb25,0xf6bd11,0xdb2540,0xf27fac,0xe8dfef,0x5d87e8][id%8]));
    return
  }
  const a=cos(tilt)*64/d,b=sin(tilt)*64/d,D=q+q*q*r*.33;
  const x0=max(0,ceil(p[0]-d)),x1=min(W,ceil(p[0]+d)),v=-b/aspect,w=a/aspect;
  const center=(id%4)*128+64+(((id>>2)*128+64)<<9);
  for(let y=max(0,ceil(p[1]-d)),y1=min(H,ceil(p[1]+d));y<y1;y++){
    let u=(x0-p[0])*a+(y-p[1])*b,t=(x0-p[0])*v+(y-p[1])*w;
    for(let k=y*W+x0,j=y*W+x1;k<j;k++,u+=a,t+=v){
      if(depth[k]>D||abs(u)>63||abs(t)>63)continue;
      const pigment=petalPaint[center+floor(u)+(floor(t)<<9)],alpha=pigment>>>24;
      if(alpha<28)continue;
      pixels[k]=alpha===255?pigment:lerp8(pixels[k],pigment,alpha);
      if(alpha>95){depth[k]=D;mesh[k]=2}
    }
  }
}

// Alternate pairs of folded leaves. A branch and its paint are transformed
// together even while a foot pins the tip flat against uneven ground.
function herbStem(id,form){
  const key='clearing-'+id+'-'+form;
  if(templates.has(key))return templates.get(key);
  const R=rand(702+id*209+form*33),uv=[],buds=[],tips=[],twigs=[];
  const shape=template(key,()=>{
    function blade(start,a,len,rise,w,pattern,roll=0,teeth=0){
      const dx=sin(a),dz=cos(a),slip=(R()-.5)*.51,k=1+.088*(R()-.5);
      const n=teeth?12:len>.43?11:5,c=cos(roll),s=sin(roll);
      const broad=w>.123;
      const bend=.26*(rise+len);
      let prev;
      for(let j=0;j<=n;j++){
        const t=j/n,v=sin(PI*t);
        const width=w*(teeth?(j%2?1:.52)*v**.59:v**.61);
        const mid=start[1]+rise*t+bend*t*(1-t),u=slip*len*t*t,v0=len*t*(.53+.47*t);
        const row=[];
        for(const f of broad?[-1,-.38,0,.38,1]:[-1,0,1]){
          const side=u+f*width*c,d=v0+f*width*.09+.06*abs(f)*teeth*v;
          const y=mid+f*width*s-.24*abs(f)*width+.06*w*sin(15*t+f)*v-.12*abs(f)*teeth*v;
          uv.push(pattern*128+63.5+f*(58.6+.8*sin(t*9)),4+502*t);
          const x=start[0]+d*dx+side*dz,z=start[2]+d*dz-side*dx;
          row.push(vertex(x,y,z));
          if(broad&&f===0&&(j===n||j===n-4))tips.push([x,y,z,j===n?.036:w*.64])
        }
        if(prev)for(let l=1;l<row.length;l++){
          const tint=k*(.92+.085*t+(l>=row.length/2?.042:0));
          quad(prev[l-1],prev[l],row[l],row[l-1],floor(256*tint))
        }
        prev=row
      }
    }
    const root=[0,0,0];
    const head=(point,r,kind,j)=>buds.push({point,r,id:kind+8*(j%2),a:(R()-.5)*.55,b:kind<=1?1:.79+.19*R()});
    const main=(t)=>[.048*t*t*(form?1:-1),t,.043*t*(.3+.7*t)];
    const stemColor=id===3?0x395429:id===2?0x536529:0x163a22;
    const line=(p,q,u,v)=>twigs.push({p,q,u,v});
    const single=id>=0&&id<3,tuft=id>4;
    if(single){
      const spread=id===2?.62:.35;
      for(let j=0;j<(id===2?5:3);j++){
        const len=spread*(.83+.24*R());
        blade(root,2.4*j,len,id===2?.24+.26*R():.53+.24*R(),id===2?.122:.089,id===2?2:0,
              .22*sin(4*j),id===2?1:0)
      }
    }else if(id>=0&&!tuft){
      for(let j=0;j<4;j++){
        const p=main(.092+.131*j);
        for(let side of [-1,1]){
          blade(p,1.58*side+.64*sin(j*4),.195-.022*j,.167-.011*j,.054-.005*j,2,side*.4*sin(j*4.3))
        }
      }
    }
    if(id>=0&&!tuft){
      const r=single?.015:.012;
      for(let j=0;j<5;j++)line(main(j/5),main((j+1)/5),r*(1.16-.11*j),r*(1.05-.11*j));
      head(main(1),[.193,.153,.177,.094,.09][id],id,form)
    }
    if(id===2)for(let j=0;j<12;j++){
      const a=2.4*j,p=main(.95);
      blade(p,a,.15,-.065,.017,2,0)
    }
    if(id===3||id===4){
      for(let j=0;j<(id===3?6:5);j++){
        const a=PI*.5+j*2.85+.28*R(),v=1-(j+1)*.073;
        const p=main(v-.184),r=.184+.104*R(),x=r*sin(a),z=r*cos(a);
        const tip=[p[0]+x,v,p[2]+z];
        const node=[p[0]+x*.64,p[1]+.09,p[2]+z*.64];
        line(p,node,.0092,.0073);line(node,tip,.0073,.0055);
        blade(node,a,.075,.088,.024,2,.1);
        blade(node,a-.88,.045,.112,.028,2,-.18);
        head(tip,(.074+.023*R())*(id===3?1.13:1),id,j)
      }
    }
    if(tuft)for(let j=0;j<(id===5?4:5);j++){
      const r=.31*sqrt(j/4),a=j*2.4,u=r*sin(a),v=r*cos(a),h=1-j*.091;
      const p=[u*.34,h*.56,v*.34],tip=[u,h,v];
      line(root,p,.016,.009);line(p,tip,.009,.006);
      blade(root,a+.65,.32,.32,.058,3,.18);
      blade(p,a-.48,.16,.12,.038,2,.21);
      head(tip,id===6?.138:.154,id,j)
    }
    if(id===3||id===4){
      for(let j=0;j<4;j++)blade(root,j*2.39,.18+.12*R(),.145+.11*R(),.055,j%2?2:0,.51*sin(1.7*j))
    }
    if(id===-1){
      for(let j=0;j<5;j++){
        const r=.31+.44*R(),a=j*2.4;
        blade(root,a,r,1.14-r*.68,.219+.052*R(),j%2?1:3,.38*sin(j*7.7))
      }
    }
    // Draw the leaf surfaces before the stems so a single atlas and
    // transform can serve every leaf, tip and offshoot.
    if(id>=0)for(const {p,q,u,v} of twigs)tube(p,q,u,v,stemColor,4)
  });
  shape.paint=broadLeaves;shape.uv=new Float32Array(uv);shape.buds=buds;shape.tips=tips;
  return shape
}
function clearingPlants(){
  prepareHerbs();
  const rng=rand(77149);
  function put(x,z,h,id,a=rng()*TAU){
    const motif=herbStem(id,floor(rng()*2)),c=cos(a)*h,s=sin(a)*h;
    const touches=[];
    for(const {point:[u,y,v],r} of motif.buds){
      const dx=u*c+v*s,dz=v*c-u*s;
      touches.push([dx*.44,y*h*.54,dz*.44,.013*h],[dx,y*h,dz,r*h*.9])
    }
    for(const [u,y,v,r] of motif.tips)touches.push([u*c+v*s,y*h,v*c-u*s,r*h,.52]);
    herbs.push({x,z,h,a,id,base:elevation(x,z),motif,touches:touches.length?touches:null})
  }
  // The plants of the flower patch form a low scalloped edge. The cups
  // nestle among a few taller star flowers rather than growing in rows.
  function cups(x,z,w,h,ang){
    const a=cos(ang),b=sin(ang);
    for(const [u,v,s,id] of [[-.85,.08,.91,1],[-.64,-.4,1.24,5],[-.31,-.23,1.17,1],[-.66,.25,.83,0],[-.46,.06,.65,0],
       [-.2,.15,1.04,0],[.01,-.21,1.27,5],[.09,.24,.68,1],[.3,.04,.94,0],
       [.57,-.19,1.08,1],[.81,-.15,1.2,5],[.65,.18,.77,0],[.85,.21,.6,1]]){
      put(x+w*(u*a-v*b),z+w*(u*b+v*a),s*h*(.98+.07*rng()),id)
    }
  }
  const sprigs=(id,...sites)=>{for(const p of sites)put(...p.slice(0,3),id,p[3])};
  // Left of the bell: deep green leaves, snow-white florets and a golden globe.
  for(const p of docks)if(p.x<0&&p.x>-2.6&&p.z>3.2&&p.z<4.2)p.h*=.69;
  sprigs(-1,[-1.42,4.23,.99,.32],[-2.23,4.68,1.47,-1.7],[-.86,4.91,.73,-.64]);
  sprigs(2,[-1.58,3.68,1.383,.21],[-.63,4.31,.84,2.21]);
  sprigs(6,[-1.13,4.19,.88],[-1.91,3.29,.96]);
  // To the right an arc of scarlet and indigo in front of the path.
  cups(1.05,4.73,1.04,1.016,-.52);
  sprigs(-1,[2.14,4.51,1.18], [.75,5.21,.95]);
  sprigs(7,[.38,4.91,.73],[2.12,3.64,.88]);
  sprigs(3,[3.33,-3.68,2.38,.17],[4.32,-3.76,3.02,-.26],[-6.93,-3.44,2.81,.49]);
  sprigs(4,[2.54,-4.94,3.08,-.17],[4.28,-2.36,2.32,.08],[-5.34,-3.74,3.32,.17]);
  sprigs(6,[-4.11,-3.88,2.21],[-5.61,-2.06,1.56],[3.47,-3.39,1.29]);
  sprigs(7,[-4.45,-4.95,1.56],[1.78,-5.45,1.35]);
  sprigs(-1,[-4.71,-2.88,1.42],[3.92,-2.63,1.47],[4.87,-2.11,1.91]);
  cups(-3.85,-.16,1.13,.91,-1.06);
  cups(-.52,7.05,1.38,1.07,-.04);
  cups(7.5,2.95,1.49,1.01,2.25);
  for(const [x,z,a] of [[-5.67,3.82,1.1],[4.82,6.51,-1],[-4.3,7.54,.56],
      [6.66,-6.32,2.24],[-4,-7.55,1.27],[7.54,.01,-1.46],[-8.23,-.93,2.3]]){
    put(x,z,2.22+rng()*.82,rng()>.47?3:4,a);
    put(x+cos(a),z+sin(a),1.71+rng()*.45,6,a-1.6);
    put(x-sin(a)*.5,z+cos(a)*.5,1.33+rng()*.31,-1,a);
    put(x-cos(a)*.8,z-sin(a)*.8,.85+rng()*.44,rng()>.5?2:7,a-.54)
  }
}
// Let tall stems make room for the view. A fixed world-space threshold
// can hide the face in the last step up to a plant. Use the actual ray
// through the mole's waist, including on the slope of a hill.
function openSight(o){
  const x=o.x-camX,z=o.z-camZ,d=-x*sn-z*cs;
  if(d< -2||d>reach+.75)return o.h;
  const near=clip(d/reach),pan=(you.x-camX)*cs-(you.z-camZ)*sn;
  const side=abs(x*cs-z*sn-near*pan);
  const spread=o.id<0?.77:o.id<3?.25:.41;
  const across=ease((spread*o.h+.98-side)/.82);
  if(!across)return o.h;
  const low=camY-reach*sp/cp-.69;
  const cap=mix(camY-.18,low,near)-o.base;
  const weight=across*ease((reach+.58-d)/.84)*ease((d+2)/1.7);
  return mix(o.h,clip(cap*.855,.14*o.h,o.h),weight)
}
// Only uncache the backdrop on the first step into a spray. Vegetation
// which is still yielding is drawn over it until the next camera move.
const movingHerbs=[];
function drawHerbs(dynamic=false){
  if(!dynamic)movingHerbs.length=0;
  for(const o of dynamic?movingHerbs:herbs){
    if(!dynamic){
      o.spring.cached=!o.flex;
      if(o.flex){movingHerbs.push(o);continue}
    }
    if(!o.flex&&(!visible(o,o.h*.82,o.h*1.27)||behindTrunk(o,o.h*.82,o.h*1.27)))continue;
    const h=openSight(o);
    stamp(o.motif,o,o.a,2,h);
    const c=cos(o.a)*h,s=sin(o.a)*h;
    for(const {point:[u,y,v],r,id,a,b} of o.motif.buds){
      const x=o.x+u*c+v*s,z=o.z+v*c-u*s;
      const p=o.flex?bentPoint(o,x,y*h,z):worldPoint(x,y*h+o.base,z);
      bloomPrint(p,r*h,id,a+(o.flex?o.flex.angle*(o.flex.nx*cs-o.flex.nz*sn):0),b)
    }
  }
}

function plantBeds(){
  for(let i=0;i<4;i++)garden.push({x:patch.x+cos(i*2.4)*.38,z:patch.z+sin(i*2.4)*.34,
    h:.91+.14*sin(i),col:[0xd95c8e,0x5359a6,0xf44321,0xf56b44][i],n:4,a:i});
  fruit.h=.96;
  function bed(group,spread,rate,lean,cached=true){
    for(const o of group){
      const cell=floor(o.x/3)+64*floor(o.z/3);
      if(!rootGrid.has(cell))rootGrid.set(cell,[]);
      rootGrid.get(cell).push(o);
      const seed=sin(21*o.x+7*o.z);
      o.spring={span:o.h*spread,tips:flowerTips(o,group),grows:group===garden,
        k:rate*(1+.085*seed),lean,cached,side:seed>0?1:-1,
        x:0,z:0,vx:0,vz:0,dx:0,dz:0,load:0,hold:0,pressed:false};
    }
  }
  // Give the main stem a smaller movement than the individual shoots.
  clearingPlants();
  bed(herbs,.55,14,1.08);
  bed(refugeBeds,.7,14,.97);
  bed(scrub,.59,15,.052);
  bed(shrubs,.63,22,1.31);bed(docks,.70,13,.99);bed(ferns,.78,15,.98);
  bed(lace,.39,15,.97);bed(bells,.55,12,1.08);bed(spires,.29,13,1.12);bed(rushes,.42,11,1.04);
  bed(pads,.86,12,.46);bed([fruit],.74,16,.68,false);
  bed(plants,.47,17,1.16,false);bed(garden,.47,17,1.16,false)
}
// Use the same three curved branches for drawing and first contact.
// A bell on the far side of the stalk can't touch the passing animal.
const bellVariant=o=>floor(4*o.a/TAU);
function bellBranch(variant,i){
  const b=2.4*i+.31*variant,r=.36+.029*variant;
  return {b,x:r*sin(b),z:r*cos(b),v:.79-.126*i+.054*sin(variant*5+i)}
}
// Samples are relative to the root: x, height, z, radius and optional load limit.
function flowerTips(o,group){
  const tips=[],h=o.h;
  if(group===herbs)return o.touches;
  if(group===bells){
    const c=cos(o.a),s=sin(o.a);
    for(let i=0;i<3;i++){
      const {x,z,v,b}=bellBranch(bellVariant(o),i);
      const u=(x*c+z*s)*h,w=(z*c-x*s)*h;
      for(let j=1;j<=4;j++){
        const f=j/5;
        tips.push([u*f,(v-.13+.78*f-.505*f*f)*h,w*f,.015*h])
      }
      tips.push([u,(v-.069)*h,w,.137*h],[u,(v+.051)*h,w,.102*h]);
      const leafAngle=o.a+b-.78;
      tips.push([.45*h*sin(leafAngle),.46*h,.45*h*cos(leafAngle),.038*h,.26]);
    }
  }else if(group===plants||group===garden||group===spires){
    const spike=group===spires;
    for(let i=0;i<(spike?3:o.n);i++){
      const a=o.a+i*(spike?2.4:2.39),phase=sin(a*5.31);
      const y=h*(spike?1-i*.16:.719+.237*cos(i*4.44+o.a*.32)+.067*phase);
      const r=h*(spike ? .19 : .41),x=r*sin(a),z=r*cos(a);
      tips.push([x*.42,y*.56,z*.42,.015],[x,y,z,h*(spike ? .05 : .16*(1+.18*phase))])
    }
  }else return null;
  return tips
}
const gardenGrowth=()=>wet<0?0:clip((t-wet)*.9);
// The outer radius only selects candidates. Resolve actual overlap with
// the stalk and each blossom separately. Longer stems need less rotation.
function brushPast(walker,prevX,prevZ,radius,soles){
  const u=walker.x-prevX,v=walker.z-prevZ,speed=hypot(u,v);
  const footY=elevation(walker.x,walker.z)+walker.y-waterLevel(walker),mole=walker===you;
  const cx=floor(walker.x/3),cz=floor(walker.z/3);
  for(let i=cx-2;i<=cx+2;i++)for(let j=cz-2;j<=cz+2;j++){
    const roots=rootGrid.get(i+64*j);
    if(!roots)continue;
    for(const o of roots){
      const b=o.spring,x=o.x-walker.x,z=o.z-walker.z,reach=radius+b.span*1.35+.34;
      if(x*x+z*z>=reach*reach)continue;
      const d=hypot(x,z),height=footY-(o.base||0);
      const side=speed?(x*v-z*u)/speed:0,sign=abs(side)<.045?b.side:Math.sign(side);
      const sx=b.pressed?b.dx:speed?v*sign/speed:d?x/d:b.side;
      const sz=b.pressed?b.dz:speed?-u*sign/speed:d?z/d:0;
      const part=ease((radius+.19-d)/.36);
      let nx=mix(x/max(.001,d),sx,part),nz=mix(z/max(.001,d),sz,part);
      const norm=hypot(nx,nz);
      if(norm>.001){nx/=norm;nz/=norm}else{nx=sx;nz=sz}
      let pressure=ease((radius+.075-d)/.18);
      if(b.tips){
        const growth=b.grows?gardenGrowth():1;
        const along=x*nx+z*nz;
        const maxLean=.82+.14*ease((radius+.13-d)/.155);
        const clearance=ease((radius+.22-d)/.20);
        for(const [dx,y,dz,r,limit=1] of b.tips){
          const h=y*growth-height;
          if(h<=0)continue;
          const girth=mole?max(.30,widthAt(h)):.51;
          const R=girth+r*growth+.029;
          const X=x+dx*growth,Z=z+dz*growth;
          const overlap=R-hypot(X,Z);
          if(overlap<=0&&(!b.pressed||d>radius+.22))continue;
          // Find the angle that brings this part just outside the body.
          // Rotation preserves the component perpendicular to the bend.
          const across=Z*nx-X*nz,u=(dx*nx+dz*nz)*growth,v=y*growth;
          if(abs(across)>=R)continue;
          const edge=sqrt(max(0,R*R-across*across))-along;
          const angle=Math.asin(clip(edge/max(1e-6,hypot(u,v)),-1,1))-atan2(u,v);
          pressure=max(pressure,min(limit,maxLean,angle/b.lean,max(overlap*6,clearance)))
        }
      }else if(o.bush){
        pressure=mole?ease((.53*o.h+1.14-d)/.76):ease((o.r+.16-d)/.16)
      }else pressure=max(pressure,.64*ease((radius+b.span*.76-d)/max(.21,b.span)));
      // A low toe can press the base before the body reaches it.
      for(const foot of soles){
        const distance=hypot(o.x-foot.x,o.z-foot.z);
        pressure=max(pressure,foot.weight*ease((foot.r+.09-distance)/.125))
      }
      pressure*=ease((o.h+.09-height)/min(.26,o.h+.09))*(mole?1-buried:1);
      if(pressure<=b.load)continue;
      if(!b.pressed){b.dx=sx;b.dz=sz;b.pressed=true}
      // Finish bending sideways under the stride before locking the tip.
      if(!b.hold||part>.8){b.tx=nx;b.tz=nz}
      b.load=pressure;b.approach=x*u+z*v>0?speed:0;yielding.add(o)
    }
  }
}
// Reuse the animated feet, including toe roll and lift. A swinging foot
// releases its load even if the body is still beside the fallen stalk.
function footprints(p){
  const mole=p===you,a=mole?acting():null,c=cos(p.a),s=sin(p.a);
  const base=p.y-waterLevel(p),soles=[];
  if(mole&&buried>.8)return soles;
  for(const side of [-1,1]){
    const f=mole?footPose(a,side):friendFoot(side);
    const x=mole?f.x:side*.193,z=mole?f.z+.012*f.c:f.z;
    const low=mole?f.y-max(.162*f.s,-.186*f.s):f.lift;
    const weight=ease(1-(base+low-.018)/.09);
    if(weight>0)soles.push({x:p.x+x*c+z*s,z:p.z+z*c-x*s,r:mole ? .17 : .19,weight})
  }
  return soles
}
function onStem(o,b,foot){
  const x=foot.x-o.x,z=foot.z-o.z;
  const along=x*b.nx+z*b.nz,across=z*b.nx-x*b.nz;
  const s=sin(b.angle),c=cos(b.angle);
  const growth=b.grows?gardenGrowth():1;
  const length=o.h*s*(b.tips ? .85*growth : 1);
  if(hypot(across,along-clip(along,0,length))<foot.r+.026)return true;
  if(!b.tips||!growth)return false;
  // Project the head and branches in their current pose, never the
  // entire upright spread along the full length of the flattened stem.
  for(const [u,y,v,r] of b.tips){
    const tip=(y*s+(u*b.nx+v*b.nz)*c)*growth;
    if(hypot(along-tip,across-(v*b.nx-u*b.nz)*growth)<foot.r+r*growth)return true
  }
  return false
}
function sway(dt,px,pz,mx,mz){
  const paws=footprints(you),otherPaws=footprints(mate);
  brushPast(you,px,pz,.42,paws);brushPast(mate,mx,mz,.51,otherPaws);
  const soles=paws.concat(otherPaws);
  for(const o of yielding){
    const b=o.spring;
    // A passing touch can always relax. Only a laid-down stalk can be
    // pinned. Test the actual pose, not the largest past displacement.
    const pinned=b.flat>.86&&soles.some(f=>f.weight>.52&&onStem(o,b,f));
    b.hold=pinned ? .012 : max(0,b.hold-dt);
    if(b.hold)b.load=1;
    if(!b.load)b.pressed=false;
    const pressing=b.hold>0||(b.load>0&&b.load>=hypot(b.x,b.z));
    // A quicker approach stiffens the response after contact. Keep
    // the same spring on release, even when the walker runs away.
    const rate=3.5+clip((b.approach/max(dt,.00001)-.50)*1.95,0,6);
    const k=b.k*(b.hold?3.5:pressing?rate:1.12),damping=pressing?.91:.58;
    // Exact damped spring step with a gently underdamped release.
    const a=k*damping,w=sqrt(k*k-a*a),decay=Math.exp(-a*dt);
    const c=decay*cos(w*dt),s=decay*sin(w*dt)/w;
    const tx=b.tx*b.load,tz=b.tz*b.load;
    const x=b.x-tx,z=b.z-tz;
    const dx=(c+a*s-1)*x+s*b.vx,dz=(c+a*s-1)*z+s*b.vz;
    b.vx=(c-a*s)*b.vx-s*k*k*x;b.vz=(c-a*s)*b.vz-s*k*k*z;
    b.x+=dx;b.z+=dz;
    if(hypot(x,z)<.00015&&hypot(b.vx,b.vz)<.003){
      b.x=tx;b.z=tz;b.vx=b.vz=0
    }
    const magnitude=hypot(b.x,b.z);
    if(!b.load&&!magnitude)yielding.delete(o);
    // A passing foot can move along the stem even at constant angle.
    const feet=you.x!==px||you.z!==pz||mate.x!==mx||mate.z!==mz||
      you.y!==b.lastY||buried!==b.lastDepth;
    if(b.cached&&(dx||dz||!magnitude||feet||o.bush&&b.heading!==you.a))stored=false;
    b.lastY=you.y;b.lastDepth=buried;if(o.bush)b.heading=you.a;
    b.load=0;
    o.flex=magnitude?b:null;
    if(magnitude){
      b.nx=b.x/magnitude;b.nz=b.z/magnitude;
      b.angle=min(1.43,b.lean*magnitude);
      // Light contact only turns the flower. As the stem lies down
      // fold the whole spray towards the soil, using one compression
      // for all petals regardless of their distance from the walker.
      b.fold=o.bush?0:1.6*ease((magnitude-.74)/.26)/o.h;
      b.flat=o.bush?0:ease((magnitude-.73)/.26)
    }
  }
}
// Rotate around a horizontal axis through the root. The lower stem bends
// progressively. Above the collar the same rotation carries the whole bloom.
function bentPoint(o,x,y,z){
  const b=o.flex;
  if(y<=0)return project(x,y,z);
  if(o.bush){
    // Bend only the patch at the shoulders. The same displacement is
    // applied to the opaque skin, its shoots and the painted leaf tips.
    const slide=y*sin(b.angle)*.39;
    const dx=x-you.x,dz=z-you.z,s=brush.s,c=brush.c;
    const across=dx*c-dz*s,along=dx*s+dz*c;
    const k=ease((1.22-abs(across))/1.02)*ease((1.44-abs(along-.04))/.83)*
      ease(y/.38)*ease((2.06-y)/.89)*min(1,hypot(b.x,b.z))*(1-buried);
    const part=k*.33*across/sqrt(.052+across*across);
    const inset=k*(.57+.046*cos(8*y+5*across))*min(1,o.h*.34);
    const scale=1-inset/(o.h*.52);
    const lift=k*(.095+.056*sin(8*across+3*y)+.24*ease((y-.49)/.72));
    const q=project(o.x+(x-o.x)*scale+b.nx*slide+part*c,y+lift,o.z+(z-o.z)*scale+b.nz*slide-part*s);
    q[5]=k;
    return q
  }
  if(o.bloom!==undefined){
    const sink=b.angle*o.h;
    return project(x+b.nx*sink,max(.002,y-sink*.27),z+b.nz*sink)
  }
  const theta=b.angle*(.52+.48*ease(y/(o.h*.30)));
  const u=(x-o.x)*b.nx+(z-o.z)*b.nz,c=cos(theta),s=sin(theta);
  const shift=y*s-u*(1-c);
  x+=shift*b.nx;z+=shift*b.nz;
  const raised=max(y*.06,y*c-u*s),height=raised/(1+b.fold*raised);
  if(!b.flat)return worldPoint(x,height+(o.base||0),z);
  // Only a deeply bowed plant can be stepped on. Cap its height by a
  // shallow ramp from the sole. A slope of .13 keeps stretch near
  // one percent at the rim. Keep depth between folded layers.
  const a=sqrt((x-you.x)**2+(z-you.z)**2)-.49;
  const m=sqrt((x-mate.x)**2+(z-mate.z)**2)-.59;
  const gap=max(0,min(a+max(0,you.y-.16)+buried,m));
  const contact=.013*clip(height*2.15/o.h)+.13*gap;
  return worldPoint(x,mix(height+(o.base||0),min(height,contact)+elevation(x,z),b.flat),z)
}
function bendRig(o){
  rig=o.flex?(x,y,z)=>bentPoint(o,ox+x*oc+z*os,oy+y*sc,oz+z*oc-x*os):
    o.base?(x,y,z)=>worldPoint(x,y+(y<=0?elevation(x,z):o.base),z):null
}
// Make tall foreground flowers yield to the line of sight. Keep the
// roots fixed, including on an uphill pan. Bushes still conceal the mole.
function foregroundHeight(o){
  const x=o.x-camX,z=o.z-camZ,d=-x*sn-z*cs;
  if(d< -1.7||d>reach-1)return o.h;
  const side=abs(x*cs-z*sn),w=.6*o.h;
  if(side>w+1.04)return o.h;
  const near=ease((3.1-d)/2);
  const width=ease((w+.46+.58*near-side)/.86);
  const k=width*ease((reach-1-d)/1.35)*ease((d+1.7)/1.2);
  const clearance=camY-(o.base||0)-max(0,d)*sp/cp-.44;
  return mix(o.h,clip(clearance*.82,.23*o.h,o.h),k)
}
function flowering(o,growth=1){
  bendRig(o);
  flowers(o.x,o.z,foregroundHeight(o),o.col,o.n,o.a,growth);
  rig=null
}
// Arching blades and two velvet cattails; all three views of the clump
// share the same stem, so the seed heads remain attached when it bows.
function cattails(k,detail){
  const n=detail?9:6;
  for(let i=0;i<n;i++){
    const a=2.4*i+1.3*k,L=.51+.35*(.5+.5*sin(a*4.9));
    const s=sin(a),c=cos(a),ink=i%3===0?0x48753e:i%3===1?0x7d9835:0x32642f;
    let last;
    const steps=detail?6:3;
    for(let j=0;j<=steps;j++){
      const t=j/steps,l=.09+.57*L*t*t,y=L*t*(1.48-.65*t*t);
      const w=j===steps?0:.048*(1-.82*t*t);
      const left=vertex(s*l-c*w,y,c*l+s*w),mid=vertex(s*(l+.012),y,c*(l+.012));
      const right=vertex(s*l+c*w,y,c*l-s*w);
      if(last){
        if(detail){
          quad(last[0],left,mid,last[1],tint(ink,.98+.16*t));
          quad(last[1],mid,right,last[2],tint(ink,.74+.16*t))
        }else quad(last[0],left,right,last[2],color(ink))
      }
      last=[left,mid,right]
    }
  }
  for(let i=0;i<(k===2?1:2);i++){
    const a=3.14*i+k*1.72,s=sin(a),c=cos(a),y=i?.72+.095*cos(k):.96+.06*sin(k);
    const at=v=>[s*(.109+v*.106),v,c*(.109+v*.106)];
    const ink=i?0x723b29:0x8c4122;
    tube(at(0),at(y+.143),.014,.009,0x434d23,4);
    if(detail){
      tube(at(y-.164),at(y-.144),.022,.052,0x5f3225,7);
      tube(at(y-.145),at(y+.057),.052,.049,ink,8);
      tube(at(y+.057),at(y+.075),.049,.021,0xb05d32,7)
    }else tube(at(y-.16),at(y+.075),.057,.05,ink,4)
  }
}
function waterlily(k,bloom,cream,detail){
  const dye=[0x658736,0x6a913b,0x7c9b3b,0x587f38][k];
  const p=vertex(0,.044,0),n=detail?28:17;
  const point=(u,h,r)=>vertex(sin(u)*r,h,cos(u)*r);
  let prev;
  for(let i=0;i<=n;i++){
    const a=.196+5.88*i/n,r=.937+.026*sin(a*6.37+k);
    const y=.049+.024*sin(a*2.7)+.018*cos(a*5+k);
    const top=point(a,y,r);
    const rim=point(a,.035,r*1.04),base=point(a,.017,r*1.087);
    if(i){
      tri(p,prev[0],top,tint(dye,1+.12*sin(2*a+k)+.053*sin(13*a)));
      quad(top,prev[0],prev[1],rim,color(0xb7bd5a));
      quad(rim,prev[1],prev[2],base,color(0x235942));
      if(detail&&i%3===0){
        tri(p,point(a-.049,y+.009,r*.73),point(a,y+.009,r*.9),color(0xa6b64e))
      }
    }
    prev=[top,rim,base]
  }
  if(!bloom)return;
  // Two overlapping whorls of cupped, rosy petals around saffron stamens.
  for(let i=0;i<15;i++){
    const up=i>=9,a=up?TAU*(i+.22)/6:TAU*i/9;
    const r=up?.348:.568,h=(up?.54:.38)+.042*sin(7*a+k);
    const root=vertex(0,.06,0),tip=point(a,h,r);
    const left=point(a-.39,h*.41,r*.61),right=point(a+.39,h*.41,r*.61);
    const heart=point(a,h*.39,r*.42);
    const shade=cream?0xf9cb9b:0xf295a0;
    const pink=cream?0xffefb8:0xffccc7;
    tri(root,left,heart,color(shade));tri(root,right,heart,color(pink));
    tri(left,tip,heart,color(pink));tri(right,tip,heart,color(0xfffcde))
  }
  ball(0,.31,0,.19,.093,.19,0xf5a017,detail?9:5);
  if(detail)for(let i=0;i<9;i++){
    const a=i*TAU/9;
    ball(.14*sin(a),.40,.14*cos(a),.027,.058,.027,0xffdc33,5)
  }
}
function riverside(){
  // Wind catches on the broken edges of the reflected colour. Keep
  // each brush centre fixed to the surface as the viewing angle turns.
  for(const o of streaks){
    if(!visible(o,o.h,.03))continue;
    const dx=o.h*cs,dz=-o.h*sn;
    const x=o.x,z=o.z;
    quad(worldPoint(x-dx,.005,z-dz),worldPoint(x+o.w*sn,.005,z+o.w*cs),
      worldPoint(x+dx,.005,z+dz),worldPoint(x-.23*dx-.52*o.w*sn,.005,z-.23*dz-.52*o.w*cs),o.ink)
  }
  for(const o of rushes){
    if(!visible(o,o.h*.65,o.h*1.18))continue;
    const near=F*project(o.x,0,o.z)[2]*o.h>82;
    stamp(template('reed'+o.seed+near,()=>cattails(o.seed,near)),o,o.a,2,foregroundHeight(o))
  }
  for(const o of pads){
    if(!visible(o,o.h*1.11,o.h*.59))continue;
    const near=F*project(o.x,0,o.z)[2]*o.h>29;
    const id='lily'+o.seed+o.bloom+o.cream+near;
    stamp(template(id,()=>waterlily(o.seed,o.bloom,o.cream,near)),o,o.a)
  }
  rig=null;place()
}
function waterLevel(p){
  if(inside||abs(p.z-pool.z)>10||abs(p.x-pool.x)>14)return 0;
  const d=1-poolDist(p.x,p.z);
  return .18*ease(d*5.25)+.245*ease(d*1.44)
}
function stir(x,z,power=1){
  if(abs(z-pool.z)>10||abs(x-pool.x)>14||poolDist(x,z)>.99)return false;
  ripples.push({x,z,t,power});
  if(ac&&!mute&&ac.currentTime>=nextWater){
    nextWater=ac.currentTime+.62+Math.random()*.37;
    soundCue('water')
  }
  return true
}
function waves(){
  place();edge=2;
  if(!visible(pool,15,3.8,43))return;
  if(!night&&abs(you.z-pool.z)<21&&abs(you.x-pool.x)<25)damselfly();
  for(const o of glimmers){
    const l=sin(t*1.72+o.a),v=(l-.32)*o.length;
    if(v<=0||!visible(o,.83,.05))continue;
    const x=o.x+.13*cos(t*1.72+o.a),z=o.z+.121*l;
    const s=cs*v,c=sn*v,m=.052*l;
    const pt=(a,b)=>vertex(x+a*s+b*m*sn,.008,z-a*c+b*m*cs);
    quad(pt(-1,0),pt(.03,-1),pt(1,0),pt(-.23,.61),color(0xfffee2))
  }
  const rings=(x,z,r,w,phase,col)=>{
    const at=(d,b)=>vertex(x+d*cos(b),.012,z+d*sin(b));
    const keep=poolDist(x,z)<.46?true:false;
    for(let j=0;j<39;j++){
      const a=TAU*j/39;
      if(!keep&&poolDist(x+r*cos(a),z+r*sin(a))>.972)continue;
      const b=a+TAU/39,f=w*(.83+.39*sin(a*3+phase)+.43*sin(a*5+phase*.37));
      if(f<.004)continue;
      quad(at(r,a),at(r+f,a),at(r+f,b),at(r,b),col)
    }
  };
  if(waterLevel(you)>.16&&you.y<.09&&buried<.45){
    rings(you.x,you.z,.427+.041*sin(t*3.1),.018,t*.97,color(0xafe4d9))
  }
  for(const o of ripples){
    const age=t-o.t,r=.105+(1.54-.37*age)*age*o.power;
    const w=.044*(1-age/1.72);
    rings(o.x,o.z,r,w,age*2,color(0xdfefdc));
    if(age>.18&&age<1.38)rings(o.x,o.z,r-.215,w*.64,2-age*1.47,color(0xadd7d9));
    if(age<.41&&o.power>1){
      for(let j=0;j<6;j++){
        const a=j*2.39,d=age*1.16,f=clip(age*(2.5+.26*(j%3)));
        const y=1.07*f*(1-f),h=.039*(1-f);
        ball(o.x+d*sin(a),y,o.z+d*cos(a),h,h*1.62,h,j%2?0xa9dbe3:0xf5f2d1,5)
      }
    }
  }
}
// Pick up the actual moving cel on the surface, even if the camera turns
// while wading. Unproject only the small rectangle below the actor, test
// the shoreline and skip all intervening leaves and rings.
function reflectedMole(){
  if(inside||buried>.93||abs(you.x-pool.x)>16||abs(you.z-pool.z)>12)return;
  const d=(camX-you.x)*sn+(camZ-you.z)*cs-.29;
  const h=F/(d*cp+camY*sp),w=1.16*h;
  const v0=max(0,ceil(cy-(d*sp-camY*cp)*h)),x0=max(0,floor(W*.5-w)),x1=min(W,ceil(W*.5+w));
  for(let y=v0;y<H;y++){
    const b=(cy-y)/F,fall=sp-b*cp,ray=cp+b*sp;
    if(ray<.01||fall<.01)break;
    const rise=d*fall/ray-camY;
    if(rise>2.95)break;
    const dy=rise-camY,q=1/(d*cp-dy*sp);
    const offset=.026*h*sin(14*rise-t*2+.63*sin(rise*42))*(.5+rise);
    const row=floor(cy-F*q*(d*sp+dy*cp)+.03*h*cos(rise*26+t*1.6));
    if(row<0||row>=H)continue;
    const scale=d*q/ray,k=camY/fall,strength=clip(.51-rise*.18+.084*sin(rise*31+t*2),0,.55);
    if(strength<.012)continue;
    for(let x=x0,i=y*W+x;x<x1;x++,i++){
      if(mesh[i])continue;
      const u=floor((x-W*.5)*scale+W*.5+offset);
      if(u<0||u>=W||mesh[row*W+u]!==4)continue;
      const l=(x-W*.5)/F;
      const xx=floor((camX+(l*cs-ray*sn)*k-pool.x)*32)+512;
      const zz=floor((camZ-(l*sn+ray*cs)*k-pool.z)*32)+384;
      if(xx<0||zz<0||xx>1023||zz>767)continue;
      const flow=lakeFlow[xx+(zz<<10)];
      if(flow<256)continue;
      pixels[i]=lerp8(pixels[i],pixels[row*W+u],strength*min(256,2*(flow&255))|0)
    }
  }
}
// A solitary blue damselfly. Pause above a lily, dart low to the next
// flower, bank to turn and lift clear of a passing wader or splash.
function damselfly(){
  const loop=t%17,sign=loop<8.5?1:-1,p=loop%8.5;
  const travel=ease((p-2.85)/4.92),s=sign===1?travel:1-travel;
  const arc=4*travel*(1-travel);
  const x=pool.x+mix(1.56,-6.46,s)+.082*sin(t*3.1);
  const z=pool.z+mix(6.18,4.84,s)-arc*(1.71+sign*.82)+.081*sin(t*2.35);
  const near=1-ease((hypot(you.x-x,you.z-z)-.66)/1.44);
  const startle=t<pondGaze.until?(1-ease(hypot(pondGaze.x-x,pondGaze.z-z)/3))*sin(PI*(pondGaze.until-t)/.86):0;
  const y=.82+.067*sin(4*t)+.145*cos(t*1.35)+arc*(.26+.26*sin(t*3.2))+.97*max(near,startle);
  if(!visible({x,z},.76,y+.42,19))return;
  const a=sign*PI*(.51-ease((p-1.6)/1.65))+.52*sin(t*1.34+.31);
  place(x,y,z,a,.84);
  for(const side of [-1,1])for(const forward of [-1,1]){
    const tilt=.28+.47*sin(42*t+.73*forward)+.21*side*arc;
    const tip=(r,k)=>vertex(side*r*cos(tilt),r*sin(tilt),forward*(.046+r*.32)+k);
    const inner=tip(0,0),outer=tip(.618,.008),vein=tip(.48,0);
    const front=tip(.403,.088),back=tip(.41,-.089);
    const highlight=tip(.556,.063),trail=tip(.54,-.061);
    quad(inner,front,highlight,vein,color(0xc0ebe5));
    quad(inner,back,trail,vein,color(0x7dbcca));
    quad(vein,trail,outer,highlight,color(0xefefc8));
    tri(front,highlight,tip(.44,.053),color(0x2a5457))
  }
  for(let i=0;i<7;i++){
    const tail=k=>[0,.01*k+.002*k*k,-.05-.079*k];
    tube(tail(i),tail(i+1),.027,.023,i%2?0x142a43:0x2384dc,5)
  }
  ball(0,0,0,.063,.071,.128,0x20374d,6);
  ball(0,.039,.127,.12,.08,.096,0x1e5268,6);
  for(const side of [-1,1]){
    ball(side*.073,.06,.153,.066,.067,.053,0x193443,6);
    ball(side*.085,.084,.186,.025,.023,.02,0xfef5c0,4)
  }
  place()
}
function groundLight(){
  lightMap=new Uint8Array(1024*1024);
  const R=rand(453);
  function dab(x,z,r,w,strength){
    const u=x*shadeScale+512,v=z*shadeScale+512;
    r*=shadeScale;w*=shadeScale;
    for(let j=max(0,floor(v-w));j<min(1024,v+w);j++){
      for(let i=max(0,floor(u-r));i<min(1024,u+r);i++){
        const d=((i-u)/r)**2+((j-v)/w)**2;
        if(d>1)continue;
        let k=i+j*1024;
        lightMap[k]=clip(lightMap[k]+strength*(1-d)**2,0,162)
      }
    }
  }
  for(const tree of trees){
    if(tree.kind){
      const w=tree.crown||tree.h;
      dab(tree.x-.22*w,tree.z,w*1.31,w,59);
      dab(tree.x,tree.z,tree.r*2.7,tree.r*2.4,147);
      continue
    }
    const {x,z}=tree,r=tree.spruce?tree.r*1.6:tree.r;
    if(tree.spruce){
      // A cool, dappled pool beneath the sprays, strongest in dense stands.
      const w=tree.crown;
      dab(x-.23*w,z+.1*w,w*1.31,w*1.21,98);
      dab(x,z,tree.r*3.75,tree.r*3.59,147)
    }
    else dab(x-1.2,z+.5,tree.h*.68,tree.h*.49,61);
    dab(x,z,r*3.1,r*2.7,78);
    dab(x,z,r*1.88,r*1.91,111);
    for(let j=0;j<175;j++){
      const angle=R()*TAU,d=r*(1.15+R()*2.2);
      dab(x+d*sin(angle)-.74,z+d*cos(angle)+.19,.25+R()*.92,.28+R()*.81,R()<.37?-52:47)
    }
  }
  for(let o of [...plants,...shrooms,...ferns,...bells,...docks,...spires,...lace,...scrub])dab(o.x,o.z,o.h*.83,o.h*.64,100);
  for(let o of shrubs)dab(o.x,o.z,o.h*1.07,o.h*.85,72);
  for(const p of woodBeds)dab(p.x,p.z,.88*p.h,.85*p.h,135);
  for(const p of herbs)dab(p.x,p.z,.47*p.h,.42*p.h,115);
  dab(bellRoot.x,bellRoot.z,.75,.48,123);
  dab(home.x,home.z,2.43,2.38,164);
  for(let i=0;i<32;i++){
    const a=TAU*i/32;
    dab(home.x+1.43*sin(a)-.11,home.z+1.43*cos(a)+.045,.36+R()*.23,.21+R()*.24,49+R()*38)
  }
  // Broken shade around the sunlit floor. The opening is intentionally asymmetric.
  for(let i=0;i<60;i++){
    const a=i*2.39,d=15.9+R()*7+sin(3*a);
    dab(-1.06+d*sin(a),d*cos(a),1.2+R()*2,1.3+R()*1.7,18+R()*33)
  }
  const smooth=new Uint8Array(2048*2048);
  for(let y=0;y<2046;y++)for(let x=0;x<2046;x++){
    let i=(x>>1)+((y>>1)<<10),s=(x&1)*.5,v=(y&1)*.5;
    smooth[x+(y<<11)]=mix(mix(lightMap[i],lightMap[i+1],s),mix(lightMap[i+1024],lightMap[i+1025],s),v)
  }
  lightMap=smooth
}
function leaf(x,y,z,a,h,w,col){
  const u=sin(a),v=cos(a),slim=h<.28;
  if(slim||(!recording&&abs(camX-(ox+x*oc+z*os))+abs(camZ-(oz+z*oc-x*os))>10)){
    const p=vertex(x,y,z),q=vertex(x+u*h*.82,y+h*.82,z+v*h*.82);
    const mid=vertex(x+u*h*.23,y+h*.58,z+v*h*.23);
    for(let i of [-1,1]){
      const side=vertex(x+u*h*.34+i*v*w,y+h*.58,z+v*h*.34-i*u*w);
      const c=tint(col,i<0?1.13:.94);
      tri(p,mid,side,c);tri(side,mid,q,c)
    }
    return
  }
  let prev;
  const n=5;
  for(let j=0;j<=n;j++){
    const s=j/n,amt=sin(s*PI)**.78,dx=h*(.38*s+.44*s*s);
    const mid=[x+u*dx,y+h*(1.34*s-.52*s*s),z+v*dx];
    const pt=(i)=>vertex(mid[0]+v*i*w*amt,mid[1]-.25*w*abs(i)*amt,mid[2]-u*i*w*amt);
    let row=[pt(-1),pt(-.08),pt(.08),pt(1)];
    if(j){
      for(let i=0;i<3;i++){
        const color=tint(col,[1.12,1.58,.961][i]*(.91+.034*j));
        quad(prev[i],row[i],row[i+1],prev[i+1],color)
      }
    }
    prev=row
  }
}
// Tapering fans of close brush strokes. Each variant keeps the same outer
// silhouette at a distance, thinning the interior strokes as they shrink.
function grass(variant,fine){
  const next=rand(711+variant*723),n=variant%3===0?13:9;
  const green=[0x47632d,0x617731,0x778439,0x3e6034,0x597438,0x727c35][variant%6];
  const lean=(next()-.5)*.51;
  for(let i=0;i<n;i++){
    const u=i/(n-1)*2-1;
    const angle=u*1.18+next()*.27,dx=sin(angle),dz=cos(angle);
    const l=(.74+.32*next())*(1-.35*u*u);
    const b=u*.24,d=(next()-.5)*.49,bend=.38+.44*next(),w=.053+.04*next();
    const col=tint(green,.84+.37*next());
    const hue=tint(green,.69+.13*next()),steps=fine?5:2;
    if(!fine&&i%2)continue;
    let left,right;
    for(let j=0;j<=steps;j++){
      const s=j/steps,r=w*(fine?1:1.55)*(1-s**1.68);
      const f=l*(.16*s+bend*s*s);
      const x=b+dx*f+lean*l*s*s,y=l*(1.16*s-.43*s*s),z=d+dz*f*.66;
      const p=vertex(x-dz*r,y,z+dx*r),q=vertex(x+dz*r,y,z-dx*r);
      if(j)quad(left,p,q,right,j===1?hue:col);
      left=p;right=q
    }
  }
}
function tuft(o){
  const q=project(o.x,0,o.z)[2],apparent=F*q*o.h;
  if(apparent<2)return;
  const variant=abs(floor(o.a*7.7))%18,fine=apparent>23;
  stamp(template('grass'+variant+fine,()=>grass(variant,fine)),o,o.a)
}
// Rounded meadow leaves, with parallel pale veins painted into each fan.
function dock(variant){
  for(let j=0;j<5;j++){
    const a=2.4*j,u=sin(a),v=cos(a),length=.69+.31*sin(j*13+variant*.79)**2;
    const col=[0x497b3b,0x255e39,0x4c7a36,0x295a36,0x376f33][j];
    const pt=(s,f)=>{
      const spread=sin(PI*s)**.55*length*f*.265,forward=length*s*(.37+.289*s);
      return vertex(forward*u+spread*v,length*(1.237*s-(.474+.161*cos(j*1.35))*s*s)-.33*abs(spread),forward*v-spread*u)
    };
    let last;
    for(let i=0;i<=10;i++){
      const s=i/10,points=[-1,-.82,-.67,-.49,-.33,-.076,.054,.31,.49,.695,.84,1].map(f=>pt(s,f));
      for(let k=0;i&&k<points.length-1;k++){
        const shade=[1.05,1.26,.94,1.33,1.01,1.58,.91,1.21,.88,1.16,.90][k]*(.86+s*.24+.05*sin(6.7*i+k));
        quad(last[k],points[k],points[k+1],last[k+1],tint(col,shade))
      }
      last=points
    }
  }
  place()
}
function bluebells(variant,near){
  const blue=[0x9197cd,0x9b85bc,0x8489c9];
  edge=12;
  // Sample the lower arc too, so side stems stay joined as the bell bows.
  for(let i=0;i<5;i++){
    tube([0,i*.176,0],[0,(i+1)*.176,0],.021-i*.0014,.021-(i+1)*.0014,0x274636)
  }
  for(let i=0;i<3;i++){
    const {b,x,z,v}=bellBranch(variant,i),y=v+.17;
    const stem=[];
    for(let k=0;k<=7;k++){
      const s=k/7;
      stem.push([x*s,v-.13+.78*s-.505*s*s,z*s])
    }
    stroke(stem,.014,0x254532);
    for(let j=0;j<3;j++){
      const u=b+j*2.1;
      tube([x,y-.021,z],[x+.106*sin(u),y+.058,z+.106*cos(u)],.028,.002,0x365630,4)
    }
    lathe(x,y,z,[[-.263,.132],[-.22,.119],[-.131,.109],[-.083,.095],[-.046,.072],[-.025,.04],[-.021,0]],blue[i],16,null,.066);
    lathe(x,y,z,[[-.25,0],[-.26,.129]],0x43417b,10);
    for(let j=0;j<7;j++){
      const a=TAU*j/7;
      const side=k=>vertex(x+sin(a+k)*.134,y-.246,z+cos(a+k)*.134);
      tri(side(-.48),side(.48),vertex(x+sin(a)*.161,y-.302,z+cos(a)*.161),tint(blue[i],.98));
      if(near)ball(x+sin(a)*.075,y-.299,z+cos(a)*.075,.012,.022,.012,0x2d233b,4)
    }
    leaf(0,v-.62,0,b,.465,.067,0x416237);
    leaf(0,0,0,b-.78,.57,.118,0x487143)
  }
  place();edge=2
}
// A soft-edged ellipse with a subpixel fringe for the thinnest petals.
function dabPetal(u,v,q,a,b,ang,pigment){
  const C=cos(ang),S=sin(ang);
  const rx=abs(C*a)+abs(S*b)+.68,ry=abs(S*a)+abs(C*b)+.68;
  const start=max(0,ceil(u-rx)),end=min(W,ceil(u+rx));
  const du=C/a,dv=-S/b,fade=min(a,b)*.54;
  for(let y=max(0,ceil(v-ry)),stop=min(H,ceil(v+ry));y<stop;y++){
    let x0=(start-u)*du+(y-v)*S/a,y0=(start-u)*dv+(y-v)*C/b;
    for(let i=y*W+start,last=y*W+end;i<last;i++,x0+=du,y0+=dv){
      if(depth[i]>q+.0001)continue;
      const cover=.53+(1-x0*x0-y0*y0)*fade;
      if(cover<=0)continue;
      pixels[i]=cover>=1?pigment:lerp8(pixels[i],pigment,(cover*256)|0);
      if(cover>.28){depth[i]=q;mesh[i]=2}
    }
  }
}
function petals(x,y,z,r,col,n,theta,tilt){
  const [u,v,base]=vertex(x,y,z),rad=F*base*r,q=base+base*base*r*.69;
  if(base<=0||q>8||rad<.45||u< -2*rad||u>W+2*rad||v< -2*rad||v>H+2*rad)return;
  const daisy=n>7,pink=col===0xc45c84||col===0xee6066;
  const ochre=col===0xf5bd29,cs=cos(tilt),sn=sin(tilt),squash=.82+.155*cos(theta*3.1);
  if(col===0xf44321||col===0xf56b44||col===0x5359a6){
    // Cup-shaped blooms open outwards, exposing the small ochre hearts.
    const blue=col===0x5359a6,lean=tilt*.23;
    dabPetal(u,v+rad*.18,q,rad*.86,rad*.68,lean,color(blue?0x393e89:0xe2411d));
    for(let i=-1;i<=1;i++){
      const dx=rad*(i*.55-.07),dy=rad*(i===0?-.34:-.14);
      dabPetal(u+dx,v+dy+dx*lean,q,rad*.389,rad*.818,lean+i*(blue?.52:.29),tint(col,i===0?1.06:.93));
      if(!blue)dabPetal(u+.64*dx,v-.61*rad+dx*lean,q,rad*.071,rad*.097,lean,color(0x651e26))
    }
    return
  }
  if(rad>1.45)for(let i=0;i<n;i++){
    const a=i*TAU/n+theta+.057*sin(i*8+theta),len=rad*(.58+.066*sin(i*2.1+theta));
    const dx=cos(a),dy=sin(a)*squash;
    dabPetal(u+len*(dx*cs-dy*sn),v+len*(dy*cs+dx*sn),q,len*.89,
      rad*(daisy?.144:.33)*(.95+.099*cos(i*2+theta)),atan2(dy,dx)+tilt,
      tint(col,.955+.054*sin(i*3+theta)))
  }
  const cr=max(.76,rad*(pink?.354:ochre?.415:.303));
  if(pink)dabPetal(u,v,q,cr*1.2,cr*1.17*squash,tilt,color(0x9d3341));
  dabPetal(u,v,q,cr,cr*squash,tilt,color(rad<1.46?col:pink?0xffeed9:ochre?0x985922:0xe9a223));
  if(rad>6){
    dabPetal(u,v,q,cr*.43,cr*.43,0,color(pink?0x692e29:0xae621d));
    if(rad>12)for(let i=0;i<7;i++){
      const a=i*TAU/7+theta;
      dabPetal(u+cr*.72*sin(a),v+cr*.62*cos(a),q,rad*.05,rad*.047,0,color(pink?0xc47055:0xffdd66))
    }
  }
}
// Variable-width ribbons replace polygonal tubes for the fine flexible stems.
function reed(a,b,r,s,col){
  const p=vertex(...a),q=vertex(...b);
  if(p[2]<=0||q[2]<=0||max(p[2],q[2])>8){tube(a,b,r,s,col,4);return}
  const dx=q[0]-p[0],dy=q[1]-p[1],l=sqrt(dx*dx+dy*dy)||1;
  const at=(v,w,k)=>[v[0]+dy/l*w*k,v[1]-dx/l*w*k,v[2]];
  const u=max(.54,F*p[2]*r),v=max(.49,F*q[2]*s);
  quad(at(p,u,-1),at(p,u,1),at(q,v,1),at(q,v,-1),color(col))
}
function flowers(x,z,h,col,n,a,stage=1){
  const breeze=(sin(1.37*t+.49*x+.31*z)*.043+sin(2.33*t+a)*.014)*
    ease((225-(x-camX)**2-(z-camZ)**2)/112);
  const size=F*project(x,0,z)[2]*h,near=size>45;
  for(let i=0;i<n;i++){
    const b=a+i*2.39,phase=sin(b*5.31),length=h*stage;
    const y=length*(.719+.237*cos(i*4.44+a*.32)+.067*phase);
    const dx=sin(b)*length*.41,dz=cos(b)*length*.41;
    const u=x+dx+breeze*y,v=z+dz+.23*breeze*y;
    if(stage>.07){
      const base=[x+dx*.17,0,z+dz*.17],tip=[u,y,v];
      if(near){
        const mid=[x+dx*.42+.21*breeze*y,.56*y,z+dz*.42];
        reed(base,mid,.014,.011,0x38582b);
        reed(mid,tip,.011,.008,0x38582b);
        if(h>.65)leaf(...mid,b+.83,.183*length,.041*length,0x496b32)
      }else reed(base,tip,.013,.008,0x476432);
      const daisy=col===0xfffcdd;
      if(stage>.23)petals(u,y,v,h*(daisy?.166:.149)*(1+.18*phase)*clip((stage-.23)*1.5),
        col,daisy?10+i%3:col===0xf5bd29?7:5,b,.67*phase+.86*breeze)
    }
    leaf(x,0,z,b,h*(.41+.09*phase),h*(.07+.019*cos(a+i)),leaves[i%4])
  }
}
function spire(o){
  const {x,z,a}=o,h=foregroundHeight(o);
  for(let j=0;j<3;j++){
    const b=j*2.4+a,dx=h*.19*sin(b),dz=h*.19*cos(b),height=h*(1-j*.16);
    const tip=[x+dx,height,z+dz],base=[x,0,z];
    if(o.flex){
      const mid=[x+dx*.42,height*.42,z+dz*.42];
      reed(base,mid,.016,.013,0x4b682e);reed(mid,tip,.013,.009,0x4b682e)
    }else reed(base,tip,.016,.009,0x4b682e);
    leaf(x,0,z,b,h*.49,h*.083,0x426931);
    leaf(x,0,z,b-.82,h*.39,h*.061,0x507138);
    const q=vertex(...tip)[2],r=F*q*height;
    if(q<=0||q>8||r<4)continue;
    for(let k=0;k<13;k++){
      const s=k/12,w=r*(.019+.012*s),sign=k%2?1:-1;
      const mid=vertex(x+dx*(1-.31*s),height*(1-.31*s),z+dz*(1-.31*s));
      if(mid[2]<=0||mid[2]>8)continue;
      const px=mid[0]+sign*w*.52,py=mid[1];
      dabPetal(px,py,mid[2],w*1.53,w*1.21,.86*sign,color(k%3?0xe994b6:0xc579a0));
      if(w>1.25)dabPetal(px,py,mid[2],w*.45,w*.41,0,color(0x64314e))
    }
  }
}
// Each branch is a folded strip. Its two anchored faces carry a band of
// irregular, rounded brush marks. Generate the cut edges once, in branch
// coordinates, so they cannot turn or change with the camera or render scale.
const firScreen=[];
const firProfiles=new Uint8Array(64*1024);
function paintSprays(){
  const R=rand(9043);
  for(let n=0;n<64;n++){
    const start=n*1024,count=6+floor(n/4);
    for(let j=0;j<count;j++){
      const centre=(j+.33+.35*R())/count;
      const radius=(.25+.102*R())/count;
      const drop=(.60+.39*R())*(.87+.13*cos(j*2.7+n));
      for(let k=max(0,floor((centre-radius)*1024));k<=min(1023,ceil((centre+radius)*1024));k++){
        const s=(k/1024-centre)/radius;
        const v=drop*sqrt(max(0,1-s*s));
        firProfiles[start+k]=max(firProfiles[start+k],floor(255*v))
      }
    }
  }
}
paintSprays();
function xzDistant(o){return o.x*o.x+o.z*o.z>121*121}
function growFir(o){
  const next=rand(floor(o.seed*2304)),whorls=[];
  const phase=next()*TAU;
  // Older, shaded trunks have shed some of their lowest limbs.
  const sapling=o.h<13.7;
  const skirtLift=o.lift+clip((o.h-16)/8)*2.65*next()**1.45-(sapling?.49:0);
  const base=4.98+skirtLift;
  const levels=Math.round(10+(o.h-14)*.47-.43*skirtLift);
  const girth=.326+.033*cos(phase)+.075*sapling;
  const turn=o.turn;
  // Give the skirt its own sweep and a little variation in headroom.
  const skirt=rand(floor(o.seed*8192)+647);
  const joint=3.88+skirt()*.31+skirtLift;
  const dye=[0x12342a,0x203926,0x114033,0x254d38,0x182f24,0x164431][floor(next()*6)];
  o.dye=dye;
  // Beyond the longest camera arm plus the transition, no full mesh
  // is ever visible. Keep only the illustrated crown and its bounds.
  if(xzDistant(o)){
    o.stem=joint+.73;o.low=joint-1.11;
    o.crown=girth*o.h*.98;o.rings=levels+1;return
  }
  // The dense inner sprays join around the trunk. Their irregular lower
  // hem also closes the underside when the player looks up from the roots.
  const heart=rand(floor(o.seed*871)+391),shell=[],faces=[];
  // Tuck a narrow, scalloped core inside the sprays. Stagger its ridges
  // between layers so there is no straight green wall above the trunk.
  const sides=8,rows=12;
  const tip=(x,y,z)=>{shell.push(x,y,z);return shell.length/3-1};
  const baseY=joint-.74;
  const foot=tip(0,baseY,0),top=tip(0,o.h,0);
  let prev;
  for(let j=0;j<rows;j++){
    const v=j/rows,y=mix(baseY,o.h,v),row=[];
    for(let i=0;i<sides;i++){
      const a=i*TAU/sides+phase+.21*(j%2)+.18*(heart()-.5);
      const r=o.h*(.051+.008*heart()+.008*((i+j)%2))*(1-v)**.97;
      row.push(tip(sin(a)*r,y+(heart()-.5)*(j?.47:.32),cos(a)*r))
    }
    for(let i=0;i<sides;i++){
      const k=(i+1)%sides,col=tint(dye,.78+.14*heart());
      if(j)faces.push(prev[i],prev[k],row[i],col,prev[k],row[k],row[i],col);
      else faces.push(foot,row[k],row[i],col);
      if(j===rows-1)faces.push(row[i],row[k],top,col)
    }
    prev=row
  }
  while(firScreen.length<shell.length/3)firScreen.push([0.,0.,0.,0.,0.]);
  o.heart={xyz:new Float32Array(shell),faces:new Int32Array(faces),screen:firScreen,lo:baseY-.16,hi:o.h,r:o.h*.052};
  o.stem=joint+.73;
  o.low=o.heart.lo;o.crown=o.heart.r;
  for(let j=-1;j<levels;j++){
    const lower=j<0,R=lower?skirt:next;
    const f=lower?0:1-(1-j/levels)**1.14;
    const y=lower?joint:mix(base,o.h-.78,f)+.16*(R()-.5);
    // Full-length sprays fan out all the way around each tier. Near the
    // leader they narrow quickly, leaving a short, fine spire.
    const span=girth*o.h*(1-f)**.663*(.945+.091*R());
    const angle=PI*.5+turn+.13*sin(j*1.37+phase)+.14*cos(phase);
    const points=[],strips=[],uv=[];
    function point(x,y,z,u,v){
      points.push(x,y,z);uv.push(u,v);return points.length/3-1
    }
    for(let k=0;k<6;k++){
      const a=angle+k*TAU/6+.14*(R()-.5),sa=sin(a),ca=cos(a);
      const len=span*(.931+.077*R());
      const root=y+.14*(R()-.5),offset=.14*(R()-.5);
      const slope=.286+.038*R(),lift=(lower?.083:.096)+.019*R(),bend=(R()-.5)*.13;
      const thick=min(1.72,span*.345),shade=.84+.25*R()+.086*sa;
      const steps=len>4.65?6:len>2.2?5:4;
      const pos=(u,h,v,s,t)=>point(u*sa+v*ca,h,u*ca-v*sa,s,t);
      const masks=[],inks=[];
      for(let i=0;i<2;i++){
        const row=clip(floor(1+len*2.4+R()*2),0,15)*4+floor(4*R());
        masks.push(row*1024);
        inks.push(tint(dye,shade*(i?.94:1.04)))
      }
      // One centre shared by both sides. Each strip stores only its end
      // index, two pigment colours and two offsets into the brush table.
      for(let i=0;i<=steps;i++){
        const t=i/steps,u=len*t,p=1-t,w=span*(.215+.080*sin(t*PI))*p**1.39;
        const h=root-min(len,j<=0?3.8:5.52)*(slope*(1-p**2.5)-lift*t**4)+offset*t+.008*len*sin(t*TAU+a);
        const v=len*bend*sin(t*PI),m=thick*(.99*p**1.4+.026)*(.96+.085*R())*min(1,p*16);
        const drop=(.39+.46*sqrt(p))*min(1,len/2.95)*min(1,p*6)*(j<=0?.87:1);
        const s=t*1023,under=max(0,s-1023*(drop+.87*m)*.92/len);
        const width=w*1.09+drop*.28;
        // The lowest whorl dips toward the meadow without losing the upswept tips.
        // Ease the sweep into the hem once, in local space.
        const fringe=h-.21*m-drop;
        const scallop=sin(a*3+phase+t*4);
        const low=lower?joint-.99+.157*scallop:base-1.11+.13*scallop;
        const hem=fringe<low+.22?low+.055*clip(1+(fringe-low)/.22,0,2)**2:fringe;
        pos(u,max(h+.66*m,hem),v,s,-.87*m/max(.015,drop));
        pos(u,hem,v-width,under,1);
        pos(u,hem,v+width,under,1)
      }
      strips.push(points.length/3,inks[0],inks[1],masks[0],masks[1])
    }
    const xyz=new Float32Array(points);
    let r=0,lo=Infinity,hi=-Infinity;
    for(let i=0;i<xyz.length;i+=3){
      r=max(r,hypot(xyz[i],xyz[i+2]));lo=min(lo,xyz[i+1]);hi=max(hi,xyz[i+1])
    }
    while(firScreen.length<xyz.length/3)firScreen.push([0.,0.,0.,0.,0.]);
    whorls.push({xyz,uv:new Float32Array(uv),strips:new Int32Array(strips),screen:firScreen,r,lo,hi});
    o.low=min(o.low,lo);o.crown=max(o.crown,r)
  }
  o.whorls=whorls;
  // Bound successive pieces of each low bough in plan, preserving the
  // openings between branches. The whole high crown gets one broad bound.
  const ceiling=[heartBound(o.heart),heartBound({lo:min(...whorls.slice(3).map(row=>row.lo)),r:o.crown})];
  function heartBound({lo,r}){return {x:o.x,z:o.z,r,h:lo-1.09-.38}}
  for(const {xyz,strips} of whorls.slice(0,3)){
    for(let i=0,start=0;i<strips.length;i+=5){
      const end=strips[i]*3;
      for(let j=start;j<end-9;j+=18){
        const stop=min(end,j+27);
        let x=0,z=0,r=0,h=Infinity;
        for(let l=j;l<stop;l+=3){x+=xyz[l];z+=xyz[l+2];h=min(h,xyz[l+1])}
        x*=3/(stop-j);z*=3/(stop-j);
        for(let l=j;l<stop;l+=3)r=max(r,hypot(xyz[l]-x,xyz[l+2]-z));
        ceiling.push({x:o.x+x,z:o.z+z,r,h:h-1.09-.38})
      }
      start=end
    }
  }
  o.ceiling=ceiling
}
// Reject only volumes entirely outside a view plane. The extremes include
// dangling needles and the far side of the tree, even at grazing angles.
function firVisible(d,side,r,lo,hi){
  lo+=groveHeight;hi+=groveHeight;
  const far=(d+r)*cp+(camY-lo)*sp;
  if(far<.125||abs(side)>r+W*.5*far/F)return false;
  const top=F*sp-cy*cp,bottom=F*cp-(H-cy)*sp;
  return d*top+(lo-camY)*(F*cp+cy*sp)<=abs(top)*r&&
    (d+r)*(F*sp+(H-cy)*cp)+((bottom>0?hi:lo)-camY)*bottom>=0
}
// Dark purplish wood, in uneven bands running around lenticels.
// The map repeats horizontally only. Roots reuse thin strips of it.
const spruceSkins=[];
function pineWash(variant){
  const next=rand(702+variant*178);
  const surface=new Uint32Array(512*512);
  const cloud=wash(8,411+variant),grain=wash(32,233+variant),rag=wash(128,177+variant);
  const colors=[
    [0x180f17,0x391c20,0x683733,0x9d6450],
    [0x1e1218,0x362022,0x693830,0xae6d58],
    [0x170f18,0x2d191d,0x543231,0x93594d]
  ][variant].map(color);
  const knots=Array.from({length:14},(_,i)=>[floor(next()*512),56+floor(next()*420),i%2?7+10*next():3+5*next(),.19*(next()-.5)]);
  const bands=new Float32Array(512);
  for(let i=0;i<94;i++){
    const u=floor(next()*512),w=i<37?5+12*next():1+4*next(),s=next()*1.14-.51;
    for(let x=-floor(w);x<=w;x++)bands[(u+x)&511]+=s*(1-abs(x/w))
  }
  for(let y=0;y<512;y++){
    const marks=knots.filter(k=>abs(k[1]-y)<k[2]*4.4);
    for(let x=0;x<512;x++){
      const c=cloud(x/64,y/83),g=grain(x/16,y/16),w=rag(x/4,y/7);
      let u=x+c*24+5.4*g+1.68*w,eye=0;
      for(const K of marks){
        const dz=(y-K[1])/2.42,dx=x-K[0]+dz*K[3],a=K[2];
        if(abs(dx)>a*2.4)continue;
        const q=sqrt(dx*dx+dz*dz)/a;
        if(q<2.1){
          u-=dx*ease((2.1-q)/1.39);
          eye+=(-.58*ease((.8-q)/.36)+.74*ease((.27-abs(q-.94))/.28)-.29*ease((.28-abs(q-1.21))/.25))
        }
      }
      const v=floor(u);
      const vein=mix(bands[v&511],bands[(v+1)&511],u-v);
      const k=clip(.38+.81*vein+eye+.27*c+.213*g+.12*w+.11*(next()-.5),0,1.49);
      const i=k<.5?0:k<1?1:2;
      surface[x+(y<<9)]=blend(colors[i],colors[i+1],2*k-i)
    }
  }
  return surface
}
function firBase(o){
  const {seed,r,stem}=o,uv=[],next=rand(3112+floor(1412*seed));
  const A=24,foot=o.x!==-16.7;
  const p=(x,y,z,u,v)=>{uv.push(u,v);return vertex(x,y,z)};
  const band=(last,row,i,shade)=>{
    if(!i||!last)return;
    const k=clip(floor(255*shade),86,265);
    quad(last[i-1],last[i],row[i],row[i-1],k)
  };
  const id=floor(seed)%3;
  const shape=template('firRoot'+o.x+'_'+o.z,()=>{
    let last;
    for(const [h,w] of [[-.31,1.38],[.13,1.23],[.41,1.074],[.83,.953],[1.68,.884],[.71*stem,.79],[stem,.70]]){
      const row=[],rise=clip(h/1.76);
      for(let j=0;j<=A;j++){
        const a=TAU*j/A,m=sin(5*a+seed+.57*h),f=cos(3*a+seed-1.44*h);
        const R=r*w*(1+(.137-.098*rise)*m+.069*f+.04*cos(9*a+seed+.44*h));
        const dx=R*sin(a)+r*.086*sin(seed+h*1.52),dz=R*cos(a)+r*.09*cos(h*1.61+seed);
        const y=h+(1-rise)*(elevation(o.x+dx,o.z+dz)-o.base)*.86;
        row.push(p(dx,y,dz,512*j/A+seed*3+4*f,488-395*h/stem-4*m));
        band(last,row,j,.79+.091*sin(a)+.082*m+.02*f)
      }
      last=row
    }
    if(!foot)return;
    // Raised ridges split at the flared foot. Their tips run flush
    // with the ground, so the player can step across them.
    for(let j=0;j<5;j++){
      const a=seed+j*TAU/5-.17+.38*next(),sn=sin(a),cs=cos(a);
      const length=r*(1.06+.97*next())+.24+next()*.37;
      const bend=next()*3.8,h=.69+next()*.35,rw=.25+.23*next();
      const u0=next()*512;
      let prev;
      for(let i=0;i<=9;i++){
        const t=i/9,d=r*.71+length*t,offset=r*.21*(sin(t*7+bend)+.33*cos(t*17)-sin(bend));
        const dx=sn*d+cs*offset,dz=cs*d-sn*offset;
        const height=elevation(o.x+dx,o.z+dz)-o.base;
        const crest=h*(r+.18)*(.71*(1-t)**5+.33*(1-t)+.048*sin(bend+t*14))-.054;
        const width=r*rw*(1.31-t)*(1+.18*sin(16*t+bend));
        const row=[];
        for(let k=0;k<=6;k++){
          const side=cos(k*PI/6),dy=(crest+.14)*sin(k*PI/6)-.14;
          row.push(p(dx+cs*side*width,height+dy,dz-sn*side*width,u0+k*9+sin(11*t)*3,195+277*t));
          band(prev,row,k,.55+.46*sin((k-.4)*PI/6)-.16*side)
        }
        prev=row
      }
    }
  });
  shape.paint=spruceSkins[id]||(spruceSkins[id]=pineWash(id));
  shape.uv=new Float32Array(uv);shape.bark=true;
  return shape
}
function fir(o,d,side,mode){
  const {x,z,r,heart}=o;
  if(mode!==2&&firVisible(d,side,heart.r,heart.lo,heart.hi)&&
     !(d>23&&behindTrunk(o,heart.r,heart.hi,heart.lo)))stamp(heart,o,0,5,1);
  const foot=3.68*r+.74;
  if(mode!==1&&firVisible(d,side,foot,-.48,o.stem)&&!behindTrunk(o,foot,o.stem,-.48)){
    if(!o.buttress)o.buttress=firBase(o);
    stamp(o.buttress,o,0,2,1)
  }
  if(mode===2)return;
  for(const tier of o.whorls){
    if(!firVisible(d,side,tier.r,tier.lo,tier.hi))continue;
    if(d>22&&behindTrunk(o,tier.r,tier.hi,tier.lo))continue;
    stamp(tier,o,0,5,1)
  }
}

// Preserve the landmarks first. Fill the space beyond them by woodland type.
const scrub=[];
// A winding stretch of open ground. Distances are in the same units as
// the collision footprints. The path leaves the clearing on the right,
// turns behind a group of young spruces, then comes down to the shore.
function walkLine(z){
  return 1.41+1.79*cos((z+14.2)*.24)+1.91*ease((-z-24)/11)
}
function trailRoom(x,z,pad=0){
  if(z< -6&&z> -39&&abs(x-walkLine(z))<1.53+pad)return true;
  if(z< -28&&z> -39&&abs(x-3)<2.6+pad)return true;
  if(x< -7&&x> -23&&abs(z-.31*x)<1.17+pad)return true;
  return false
}
function oldForest(){
  // Retain broadleaf landmarks in a few pockets. Vary trunk density across
  // the rest of the map, keeping small skylights open amongst older trees.
  const R=rand(134752),crowding=wash(32,1995);
  for(let i=trees.length-1;i>=0;i--){
    const o=trees[i];
    if(poolDist(o.x,o.z)<1.39||trailRoom(o.x,o.z,.55)&&o.z<-27)trees.splice(i,1)
  }
  const openings=[[-30,23,9,7],[37,13,7,10],[-51,-36,8,7],[18,44,6,9],[51,43,9,10],[-29,-42,7,5],[-3,32,8,6]];
  const oaks=trees.filter(t=>!t.kind&&!t.spruce);
  for(let i=0;i<5200;i++){
    const far=i>=3780,a=TAU*R(),d=far?sqrt(78*78+R()*15900):sqrt(14**2+R()*(78**2-14**2));
    const x=d*sin(a),z=d*cos(a);
    if(!far){
      if(poolDist(x,z)<1.39||trailRoom(x,z,.95))continue;
      if(hypot(x+18.45,z+5.73)<5.35||hypot(x-1,z+14)<6.2)continue;
      if(openings.some(([u,v,w,h])=>((x-u)/w)**2+((z-v)/h)**2<1))continue;
      if(oaks.some(o=>hypot(x-o.x,z-o.z)<10.3||hypot(x-o.x-7*sin(o.a),z-o.z-7*cos(o.a))<6))continue
    }
    const age=R(),dense=crowding(x/19,z/19);
    const cut=far?8.1:clip(6.32-5.22*dense,4.35,8.35);
    const young=age<.49;
    let h=young?10.6+7.5*R():20.2+10*R();
    if(z< -19&&z> -37&&abs(x)<4.2)h*=.78;
    if(far)h*=1.08+R()*.33;
    if(trees.some(o=>{
      const room=o.spruce?max(4.14,cut-.6*young+.033*(o.h-23)):o.kind==='stump'?3.74:6.4;
      return (x-o.x)**2+(z-o.z)**2<room*room
    }))continue;
    spruce(x,z,h,R()*TAU,R()*57,young?0:R()*1.27)
  }
  for(const t of trees){
    if(!t.spruce)continue;
    if(t.z>=-82&&t.z< -17&&abs(t.x)<-t.z*.31){
      const h=t.h;
      t.h=min(h, 9.91-.125*(t.z+17)+abs(t.x)*.83);
      t.r*=t.h/h;
    }
  }
  // Old stumps are just inside the open grass.
  for(const t of trees)if(t.kind==='stump'){
    if(t.x>0){t.x=8.32;t.z=-6.93}else{t.x=-8.94;t.z=5.1}
  }
}
function shrubbery(){
  // Tuck shrubs underneath the whorls. Use shorter plants in shade
  // and a handful of taller round bushes about the sunlit edges.
  const R=rand(23445),mass=wash(32,643);
  for(let i=scrub.length-1;i>=0;i--){
    const o=scrub[i];
    if(poolDist(o.x,o.z)<1.34||trailRoom(o.x,o.z,.36*o.h)||hypot(o.x+18.3,o.z+5.46)<4.86)scrub.splice(i,1)
  }
  function plant(x,z,h,kind){
    const from=hypot(x,z);
    if(from<10.35||hypot(x+18.24,z+5.4)<4.7||poolDist(x,z)<1.37||trailRoom(x,z,.37*h))return;
    if(shrooms.some(m=>hypot(x-m.x,z-m.z)<.7*h+.59*m.h))return;
    for(const t of trees){
      if(abs(x-t.x)>10||abs(z-t.z)>10)continue;
      if(hypot(x-t.x,z-t.z)<(t.spruce?1.15*t.r:t.kind?footRadius(t):2.78*t.r)+.54*h+.29)return
    }
    if(scrub.some(t=>(t.x-x)**2+(t.z-z)**2<(.41*(h+t.h))**2))return;
    scrub.push({bush:true,x,z,h,kind,a:TAU*R()})
  }
  for(const [x,z,h,k] of [[-8.76,-10.51,2.38,'star'],[-6.28,-12.1,1.58,'berry'],[-4.37,-11.2,1.84,'star'],
    [-3.74,-14.5,2.18,'lime'],[5.98,-12.27,1.93,'berry'],[8.99,-10.66,2.21,'star'],
    [10.26,2.61,1.53,'berry'],[-6.37,10.36,2.19,'star'],[-9.6,8.23,1.64,'berry'],
    [-13.48,-.77,1.93,'star'],[.7,12.41,1.45,'lime']])plant(x,z,h,k);
  for(let i=0;i<870;i++){
    const a=TAU*R(),d=sqrt(13**2+(85**2-13**2)*R()),x=d*sin(a),z=d*cos(a);
    const w=mass(x/11,z/11);
    if(w<-.085||d<15||d<23&&R()<.52)continue;
    const h=1.02+R()*1.14+.66*w;
    const kind=R()<.62?'star':R()<.76?'berry':'lime';
    plant(x,z,h,kind);
    if(w>.02)plant(x+h*cos(a),z-h*sin(a),h*.67,kind)
  }
}
// Low patches growing into one another at the edge of the rides.
// Each branch has paired dark leaves and one or two terminal flowers.
// Keep the head of every shoot at its own position in the world.
const woodBeds=[];
function wildMargins(){
  const R=rand(432458),shade=wash(32,2957);
  function patch(x,z,h,k,n=3){
    for(let i=0;i<n;i++){
      const a=R()*TAU,r=i===0?0:h*(.74+.23*i);
      const u=x+r*cos(a),v=z+r*sin(a),w=h*(i?.54+.54*R():1);
      if(poolDist(u,v)<1.17||hypot(u,v)<8.6||hypot(u+18.31,v+5.33)<3.74)continue;
      if(trailRoom(u,v,-.74))continue;
      woodBeds.push({x:u,z:v,a,h:w,variant:k})
    }
  }
  for(const tree of trees){
    if(!tree.spruce||tree.x*tree.x+tree.z*tree.z>80*80)continue;
    const a=R()*TAU,near=hypot(tree.x,tree.z)<30;
    const k=shade(tree.x/12,tree.z/9);
    const count=k>0||near?3:2;
    for(let i=0;i<count;i++){
      const b=a+i*2.08,d=tree.r*(i?1.32:1.88)+.18+R()*.38;
      const x=tree.x+d*sin(b),z=tree.z+d*cos(b);
      const h=.55+.47*R()+.28*k;
      patch(x,z,h,i===0&&k>-.06?1:(i===1&&k<.19?2:0),i===0?3:1)
    }
  }
  // Opposite accents on consecutive bends. Leave an unbroken strip
  // of loose soil along the inside of the curves.
  for(const [x,z,h,k,n] of [
    [-3.6,-9,.82,1,5],[2.96,-8.7,.73,0,3],[.03,-12.4,.74,2,4],[.88,-14.5,.57,1,4],
    [5.66,-15.8,.93,2,7],[-2.9,-16.1,.89,0,4],[-.65,-19.2,.92,1,5],[4.15,-19.44,.68,2,5],
    [3.19,-21,.61,1,5],[-2.12,-24.6,.89,2,5],[2.14,-26.3,.74,0,5],[3.58,-28,.91,1,4],
    [-2.84,-33,.99,1,5],[5.87,-30.89,1.14,2,5],[-11.36,-1.33,.88,1,5],
    [-13.84,-5.7,.78,2,6],[9.7,4.2,1.03,1,5],[3.61,12.5,.97,2,4],
    [20,10,.88,1,7],[-42,-17,.79,1,7],[-37,-9.6,.89,2,7]
  ])patch(x,z,h,k,n);
  for(const o of woodBeds)o.base=elevation(o.x,o.z)
}
function paintBed(variant,fine){
  const marks=[];
  const shape=template('lowBed'+variant+fine,()=>{
    const R=rand(872+variant),n=fine?7:4;
    for(let j=0;j<n;j++){
      const a=j*2.401+variant*.4,dx=sin(a),dz=cos(a);
      const b=1-.32*R(),r=.11+.49*R(),h=b-r*.24;
      const at=t=>[dx*r*t*t,h*t,dz*r*t*t];
      const dark=[0x15382a,0x243825,0x18342e][variant];
      const hue=[0x357e57,0x668442,0x40775c][variant];
      const shaft=color(dark),branches=fine?4:2;
      for(let m=0;m<branches;m++){
        const s=(m+1)/branches,u=at(m/branches),v=at(s);
        const point=(p,w)=>vertex(p[0]+dz*w,p[1],p[2]-dx*w);
        quad(point(u,-.023),point(u,.023),point(v,.013),point(v,-.013),shaft);
        const main=m===branches-1,span=(main?.20:.30)*(.85+.26*R());
        const root=at(s*(main?.91:1));
        for(const sign of [-1,1]){
          const tone=blend(color(dark),color(hue),.38+.44*s+.17*R());
          const tip=(t,w)=>{
            const cross=sign*span*t,run=span*(.42*t+.38*w);
            return vertex(root[0]+dz*cross+dx*run,root[1]+span*(.55*t+.42*w+.084*sin(PI*t)),root[2]-dx*cross+dz*run)
          };
          const foot=tip(0,0),end=tip(1,0),left=tip(.46,-.72),right=tip(.46,.69);
          if(fine){
            const hi=tip(.87,.41),lo=tip(.87,-.47);
            quad(foot,left,lo,end,tone);
            quad(foot,right,hi,end,blend(tone,color(0xcadb80),.18));
          }else quad(foot,left,end,right,tone)
        }
      }
      if(variant>0||j===0)marks.push(at(1))
    }
  });
  shape.marks=marks;return shape
}
function drawMargins(){
  const shapes=[];
  for(const p of woodBeds){
    const dx=p.x-camX,dz=p.z-camZ,d=dx*dx+dz*dz;
    if(d>22*22||!visible(p,p.h,p.h*1.13)||behindTrunk(p,p.h,p.h*1.13))continue;
    const fine=d<9*9,id=p.variant,k=2*id+fine;
    const shape=shapes[k]||(shapes[k]=templates.get('lowBed'+id+fine)||paintBed(id,fine));
    const h=p.h*(1-ease((sqrt(d)-14)/8));
    stamp(shape,p,p.a,2,h);
    const s=sin(p.a)*h,c=cos(p.a)*h;
    let j=0;
    for(const [x,y,z] of shape.marks){
      const [u,v,q]=worldPoint(p.x+c*x+s*z,p.base+y*h,p.z+c*z-s*x);
      const r=F*q*h*(id===1?.101:id===2?.083:.064);
      if(r<.61||q>6||u<-r||u>W+r||v<-r||v>H+r)continue;
      const col=id===1?color(0xfff8de):id===2?color(j%2?0xc22338:0xe63436):color(0x293668);
      if(id&&r>2.42){
        for(let l=0;l<5;l++){
          const a=p.a+j+TAU*l/5;
          dabPetal(u+.566*r*cos(a),v+.566*r*sin(a),q,r*.53,r*(id===2?.392:.269),a,col)
        }
        dabPetal(u,v,q,r*.35,r*.316,p.a,color(id===2?0xffeadb:0xfcc016))
      }else{
        dabPetal(u,v,q,r,r,0,col);
        if(!id&&r>2)dabPetal(u-.27*r,v-.36*r,q,.35*r,.24*r,-.76,color(0x757cb3))
      }
      j++
    }
  }
}
function forestFloor(){
  const R=rand(19453),noise=wash(16,2618);
  for(const bed of [plants,shrubs,rocks,bells,spires,docks,ferns,shrooms,lace]){
    let n=0;
    for(const o of bed){
      if(poolDist(o.x,o.z)<1.10)continue;
      if(hypot(o.x,o.z)>11){
        if(trailRoom(o.x,o.z,-.46)&&o.h>.42)continue;
        if(bed===plants&&R()<.53-.9*noise(o.x/11,o.z/11))continue
      }
      bed[n++]=o
    }
    bed.length=n
  }
  // Maidenhair and broad ribwort trace the feet of selected trees.
  for(const o of trees){
    if(!o.spruce||hypot(o.x,o.z)>78)continue;
    const u=R()*TAU,d=o.r+1.56;
    for(let i=0;i<(o.h>17?4:2);i++){
      const a=u+i*.62,x=o.x+d*sin(a),z=o.z+d*cos(a);
      if(hypot(x,z)<9||trailRoom(x,z)||poolDist(x,z)<1.14||hypot(x+18,z+6)<4.86)continue;
      const h=.68+.69*R();
      (i===1?docks:ferns).push({x,z,h,a,ink:true});
      if(i===1&&R()<.31)spires.push({x:x-.45,z:z-.26,h:h*1.35,a})
    }
  }
}

function copses(){
  prepareMaple();
  prepareBushes();
  paintOak();
  for(const o of trees)if(!o.kind&&!o.spruce)growOak(o);
  const next=rand(6143);
  function addTree(kind,x,z,h,form){
    const r=h*({birch:.029,pine:.021,maple:.044,gold:.019,stump:.46})[kind];
    const o={kind,x,z,h,r,a:next()*TAU,variant:floor(2*next())};
    if(form!==undefined)o.variant=form;
    if(kind!=='stump'){
      o.low=h*({pine:.358,birch:.36,gold:.45,maple:.34})[kind];
      o.crown=h*(kind==='gold'?.25:.36);
      o.ceiling=[{x,z,r:o.crown,h:o.low-1.47}]
    }else o.a=atan2(-x,-z)+.17;
    trees.push(o)
  }
  // Only low cuts on the meadow side of the tree line.
  addTree('stump',-10.9,6.6,1.26);
  addTree('stump',10.8,-9.2,1.04);
  const pick=rand(39123),under=rand(71403);
  const glades=[[34,8,10,8],[-9,-47,8,6],[-37,27,10,7],[20,42,6,6],
    [-51,-36,10,8],[42,43,9,13],[15,-58,11,8],[60,-12,8,10]];
  const opening=(x,z)=>glades.some(([u,v,w,h])=>((x-u)/w)**2+((z-v)/h)**2<1)||
    abs(x-4*sin(z*.18))<1.95||abs(z-4.8*sin(x*.21)-2)<1.9;
  const wood=(x,z)=>z<-.53*abs(x)-5?0:x<-.65*abs(z)?1:z>.8*abs(x)?2:3;
  const accents=[['birch','pine','birch'],['pine','maple','birch'],
                 ['maple','gold','birch'],['pine','maple','gold']];
  // The gaps within a copse allow the outer sprays to interleave.
  // Reserve the entire crown of each broadleaf tree at its actual scale.
  const thicket=(x,z)=>((x+44)/25)**2+((z-12)/32)**2<1||
    ((x-39)/22)**2+((z-25)/27)**2<1||((x+31)/20)**2+((z+49)/16)**2<1;
  function room(x,z,kind,h,dense){
    const fir=kind==='spruce',radius=h*(fir?.293:kind==='gold'?.25:.36);
    for(const t of trees){
      let gap;
      if(fir&&t.spruce)gap=max(dense?6.6:8.45,(h+t.h)*(dense?.157:.196));
      else if(t.spruce||t.kind)gap=max(8.7,radius+(t.spruce?.293*t.h:t.crown||t.h)-.7);
      else{
        gap=radius+t.crown+1.5;
        // A clear approach facing the hollow, even at a low camera angle.
        const along=(x-t.x)*sin(t.a)+(z-t.z)*cos(t.a);
        const side=abs((x-t.x)*cos(t.a)-(z-t.z)*sin(t.a));
        if(along>0&&along<25&&side<radius+5.8)return false
      }
      if((x-t.x)**2+(z-t.z)**2<gap*gap)return false
    }
    return true
  }
  // A few light crowns in the second row, with the mixed wood beyond.
  for(const [kind,x,z,h] of [
    ['birch',-29,21,17],['birch',27.5,-4,17.6],['birch',-23.3,-31,20.4],
    ['maple',29,28,21],['maple',-52,16,19],['gold',-8,34,14],
    ['pine',52,8,24],['birch',-50,-41,19.3],['pine',32,-52,26],
    ['birch',19,57,20],['birch',-53,-29,16.1],['maple',-27,-52,20]
  ])if(room(x,z,kind,h,false))addTree(kind,x,z,h);
  // Scatter younger trees among mature ones. The strip behind the pool
  // steps down in height to leave a glimpse of sky from the home mound.
  for(let i=0;i<1540;i++){
    const far=i>=1350,a=TAU*pick(),lo=far?bounds+5:25,hi=far?bounds+skyline-5:bounds-2;
    const d=sqrt(lo*lo+pick()*(hi*hi-lo*lo)),x=d*sin(a),z=d*cos(a);
    if(!far&&opening(x,z))continue;
    const valley=z< -29&&abs(x)<-z*.21;
    const dense=!far&&thicket(x,z);
    const kind=d<30||dense&&pick()<.64||pick()<.665?'spruce':accents[wood(x,z)][floor(3*pick())];
    const age=valley?.59+.18*pick():i%6===2?.61+.16*pick():.87+.28*pick();
    const h=({spruce:25.1,birch:24,pine:27,maple:21,gold:17})[kind]*age;
    if(!room(x,z,kind,h,dense))continue;
    if(kind==='birch'&&abs(x)<3&&z< -40){
      // A low spruce against the open strip of sky. Consume the same two
      // brush seeds so this change cannot move the rest of the wood.
      spruce(x,z,h*.78,next()*TAU,next()*57)
    }else if(kind==='spruce')spruce(x,z,h,pick()*TAU,pick()*57);
    else addTree(kind,x,z,h,kind==='maple'?floor(3*pick()):undefined)
  }
  oldForest();
  for(const [x,z,h] of [[18.3,-53,17.4],[19.9,-51.8,14.4],[-6.94,-49.56,14.7]]){
    if(poolDist(x,z)>1.3&&trees.every(o=>hypot(o.x-x,o.z-z)>o.r+1.3))addTree('birch',x,z,h)
  }
  for(const t of trees)if(hypot(t.x,t.z)>25.5&&hypot(t.x,t.z)<bounds+5){
    const a=under()*TAU;
    for(let i=0;i<3;i++){
      const b=a+i*1.95,d=t.r*1.3+.29+under()*.57;
      const bed=i===1?docks:ferns;
      bed.push({x:t.x+d*sin(b),z:t.z+d*cos(b),a:b,h:.73+.66*under()})
    }
  }

  for(const o of trees)if(o.spruce){
    if(o.h<14.8&&o.seed%3<1.6&&hypot(o.x,o.z)>19){
      o.h*=.777;o.r*=.76
    }
    growFir(o)
  }
  // Distinct shrubs share a low, wide silhouette. Their smaller lobes flex
  // slightly at the edge. Keep the centre line from the burrow to the pond open.
  const bushAngle=rand(1441578189),banks=[],sitesForBrush=[];
  function bank(x,z,h,kind,a){
    // Retain the original seed sites for the surrounding flower drifts.
    // The full leafy outline is fitted after the meadow has been seeded.
    const start=sitesForBrush.length;
    for(let i=0;i<3;i++){
      const d=(i===0?0:i===1?-.53:.51)*h;
      const p={bush:true,x:x+d*cos(a),z:z+d*sin(a),h:h*[1,.70,.53][i],kind,a:TAU*bushAngle()};
      if(poolDist(p.x,p.z)>1.24&&trees.every(t=>length2(t,p)>t.r*1.18+p.h*.23)&&
        shrooms.every(t=>length2(t,p)>.39*t.h+p.h*.39)&&length2(fruit,p)>2.15)sitesForBrush.push(p)
    }
    if(sitesForBrush.length>start)banks.push(sitesForBrush.slice(start))
  }
  bank(-22.35,-14.8,2.48,'star',-.25);bank(-24.6,-1.23,1.75,'star',.46);
  bank(18.14,-16.75,3.76,'berry',.28);bank(20.11,-17.42,2.64,'star',.15);
  bank(-12.55,-19.25,2.96,'star',.54);bank(18.25,.85,3.87,'lime',-.21);
  bank(-9.8,-20.4,1.96,'berry',.7);bank(-4.95,-24.31,1.65,'star',.4);
  bank(3.4,-24.35,1.92,'berry',-.54);bank(16.15,16.21,3.16,'star',1.22);
  bank(-18.9,16.98,3.46,'berry',1.4);bank(-1.35,21.36,3.11,'lime',.24);
  for(const t of trees)if((t.kind&&t.kind!=='stump'||t.spruce&&under()<.27)&&hypot(t.x,t.z)>28&&hypot(t.x,t.z)<bounds+5){
    const a=under()*TAU,d=t.r+2.25,x=t.x+d*sin(a),z=t.z+d*cos(a);
    const h=t.spruce?1.86+under()*1.14:3.8+under()*2.24;
    if(opening(x,z)||hypot(x,z)<21||sitesForBrush.some(p=>length2(p,{x,z})<.47*(p.h+h)))continue;
    bank(x,z,h,['lime','star','berry'][floor(under()*3)],-a)
  }
  // Hand-sized flowers in drifts, with taller spikes around the light gaps.
  const hues=[[1,5,0],[4,1,0],[3,2,1],[5,2,3,1]],field=wash(16,1907);
  const free=(x,z)=>trees.every(t=>(t.x-x)**2+(t.z-z)**2>(1.23*t.r+.23)**2)&&
    sitesForBrush.every(p=>(p.x-x)**2+(p.z-z)**2>(.45*p.h)**2);
  const bedArea=(bounds+7)**2-25**2;
  for(let i=0;i<1.49*bedArea;i++){
    const a=TAU*under(),d=sqrt(25**2+under()*bedArea),x=d*sin(a),z=d*cos(a);
    if(!free(x,z))continue;
    const open=opening(x,z),patch=field(x*.17,z*.17),palette=hues[wood(x,z)];
    const col=colors[palette[floor(under()*palette.length)]];
    if(i<.32*bedArea&&(open||patch>-.08)){
      const n=open?6:3;
      for(let j=0;j<n;j++){
        const b=a+2.4*j,u=x+.68*sqrt(j)*sin(b),v=z+.68*sqrt(j)*cos(b);
        if(j&&!free(u,v))continue;
        if(!j&&i%4===0)bells.push({x:u,z:v,a,h:1.04+under()*.56});
        else if(!j&&i%7===0)spires.push({x:u,z:v,a,h:1.23+under()*.53});
        else plants.push({x:u,z:v,a:b,h:.44+under()*.67,col,n:3})
      }
    }else if(i%13===0)rocks.push({x,z,h:.05+under()*.13});
    else shrubs.push({x,z,h:.10+under()*.34,a})
  }
  // Move a whole bank together, including both smaller side shoots. Resolve
  // once, before the path graph, shadow map and contact grid are built.
  for(const bank of banks)fitBank(bank,opening);
  shrubbery()
}
// Reserve the flared base, including the cut stump's two separate stems.
function footRadius(t){
  if(t.spruce)return 1.16*t.r;
  if(!t.kind)return 1.52*t.r+.13;
  if(t.kind==='stump')return .85*t.h;
  if(t.kind==='maple')return .079*t.h;
  return 1.38*t.r
}
function bankRoom(p,t){
  const gap=length2(p,t)-.65*p.h;
  if(gap<footRadius(t)+1.23)return false;
  if(!t.kind&&!t.spruce&&gap<=2.34*t.r+.32)return false;
  // The lens can rise above a bush before it reaches the foliage.
  // Leave room under the lowest whorl along that approach as well.
  if(t.spruce&&gap<t.crown+2.75&&.88*p.h+.9>t.low)return false;
  // A low bush fits under an overhanging spray. A tall one must clear
  // the full crown. Allow for the lifted tips when the mole pushes through.
  const top=(p.kind==='lime'?.81:.91)*p.h+.17;
  if(t.crown&&top>=t.low-.12&&gap<t.crown+.32)return false;
  if(t.kind==='birch'&&top>.15*t.h&&gap<.13*t.h+.4)return false;
  if(t.kind==='maple'&&top>.21*t.h&&gap<.24*t.h+.4)return false;
  return true
}
function fitBank(bank,opening){
  const base=bank[0],radius=hypot(base.x,base.z),outer=radius>12;
  const nearby=trees.filter(t=>length2(base,t)<t.h*.37+base.h*1.25+11);
  let best=Infinity,chosen;
  // Prefer a small shift to cutting back a shrub. Vary search headings to
  // avoid lining up the banks on the axes of the map.
  for(let ring=0;ring<=25&&ring*.4<best;ring++){
    const d=.4*ring;
    for(let i=0;i<(ring?24:1);i++){
      const a=base.a+i*TAU/24+.35*ring,x=base.x+d*sin(a),z=base.z+d*cos(a);
      if(outer&&(opening(x,z)||hypot(x,z)<18))continue;
      for(let scale=1;scale>.53;scale-=.09){
        const score=d+(1-scale)*(radius<26?8:11);
        if(score>=best)break;
        const row=bank.map(o=>({...o,x:x+(o.x-base.x)*scale,z:z+(o.z-base.z)*scale,h:o.h*scale}));
        if(row.some((p,j)=>hypot(p.x,p.z)>max(bounds-.34,hypot(bank[j].x,bank[j].z))||
          !nearby.every(t=>bankRoom(p,t))||
          poolDist(p.x,p.z)<1.24||length2(p,fruit)<max(2.15,.65*p.h+1)||
          length2(p,home)<.65*p.h+2||length2(p,patch)<.65*p.h+1.6||
          length2(p,mate)<.65*p.h+.8||shrooms.some(m=>length2(m,p)<.54*m.h+.65*p.h+.18)))continue;
        if(outer&&row.some(p=>scrub.some(q=>length2(p,q)<.51*(p.h+q.h))))continue;
        if(!outer&&row.some(p=>p.z<0&&p.z> -16&&abs(p.x)<.6*p.h+.76))continue;
        best=score;chosen=row
      }
    }
  }
  if(chosen)scrub.push(...chosen)
}
function rootSpan(seed,i){return 1.77+.18*sin(i*8+seed)}
// The seven tapering roots bend sideways by at most .076 trunk radii.
// Reserve the wood itself, leaving the pockets between roots for flowers.
function onRoot(p,t,pad){
  const x=p.x-t.x,z=p.z-t.z;
  for(let i=0;i<7;i++){
    const a=i*TAU/7+t.seed,dx=sin(a),dz=cos(a),length=rootSpan(t.seed,i);
    const u=(x*dx+z*dz-pad)/t.r;
    if(u<0||u>length)continue;
    const width=.311-.174*clip((u-.79)/.55)-.137*clip((u-1.34)/(length-1.34));
    if(abs(x*dz-z*dx)<t.r*(width+.076)+pad)return true
  }
  return false
}
// Low wildflowers can grow between roots, but never through the bark.
// Keep ferns by the same tree, facing the same way, where space permits.
function clearUnderstory(){
  // Index the final sites, so moving a bank cannot leave hidden flowers,
  // touch targets or patches of shade inside it. Only used at startup.
  const beds=[[ferns,1.04],[docks,.77],[bells,.67],[spires,.54],
      [plants,.7],[shrubs,.78],[rocks,1.55]];
  let span=0;
  for(const [bed,width] of beds)for(const o of bed)span=max(span,width*o.h+.04);
  const cells=new Map();
  function cover(x,z,r,item){
    for(let i=floor((x-r)/8);i<=floor((x+r)/8);i++){
      for(let j=floor((z-r)/8);j<=floor((z+r)/8);j++){
        const key=i+64*j;
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(item)
      }
    }
  }
  for(const t of trees){
    const foot=footRadius(t),root=!t.kind&&!t.spruce?2.34*t.r:0;
    cover(t.x,t.z,max(foot,root)+span,{t,foot,root})
  }
  for(const p of scrub){
    const r=.59*p.h; // Full leaf mass, excluding the loose fringe.
    cover(p.x,p.z,r,{p,r})
  }
  const at=o=>cells.get(floor(o.x/8)+64*floor(o.z/8))||[];
  for(const [bed,width] of beds){
    let n=0;
    nextPlant: for(const o of bed){
      const size=width*o.h+.04;
      for(const {t,foot,root} of at(o)){
        if(!t)continue;
        const dx=o.x-t.x,dz=o.z-t.z;
        const r=foot+size,reach=max(foot,root)+size;
        if(dx*dx+dz*dz>=reach*reach)continue;
        const d=hypot(dx,dz);
        if(d<r){
          if((bed!==ferns&&bed!==docks)||d===0)continue nextPlant;
          const p={x:t.x+dx*r/d,z:t.z+dz*r/d};
          if(poolDist(p.x,p.z)<1.08||shrooms.some(m=>length2(m,p)<size+.54*m.h))continue nextPlant;
          o.x=p.x;o.z=p.z
        }
        if(root&&onRoot(o,t,bed===rocks?size:.09*o.h+.035))continue nextPlant
      }
      // Ferns may have moved to another cell while clearing a trunk.
      for(const {p,r} of at(o))if(p&&(p.x-o.x)**2+(p.z-o.z)**2<r*r)continue nextPlant;
      bed[n++]=o
    }
    bed.length=n
  }
}

// Three brush patterns from the clearing. Each occupies a horizontal
// strip of one shared wash, with padding above and below the poles.
const bushBand={lime:0,star:1,berry:2};
let bushPaint;
function prepareBushes(){
  const cloud=wash(16,719),grain=wash(64,184);
  bushPaint=new Uint32Array(512*512);
  for(const [kind,band] of Object.entries(bushBand)){
    // Separate streams keep the other two patterns stable if one changes.
    const next=rand([8472,1777774056,1884712566][band]);
    const offset=band*170+5;
    const [base,light,ink]=[[0x1e4028,0x80a055,0x437749],[0x102e28,0x548859,0x103823],
      [0x183f2c,0x68843d,0x9a482b]][band].map(color);
    for(let y=-3;y<=163;y++)for(let x=0;x<512;x++){
      const glow=.58+.34*cos(y*PI/160)+.36*cloud(x/32,y/32)+.21*grain(x/8,y/8)+.11*(next()-.5);
      bushPaint[(offset+y)*512+x]=blend(base,light,clip(glow))
    }
    bushMarks(band,(x,y,step)=>{
      const tone=blend(ink,base,.04+.29*next());
      if(kind==='berry'){
        // Short ochre dabs in small groups with gaps in between.
        if(next()<.24)return;
        for(let k=0;k<3;k++){
          const l=x+(next()-.5)*step*.87,t=y+(next()-.5)*5;
          const col=next()<.18?color(0x78913b):blend(tone,color(0xbc4a23),next()*.6);
          leafStroke(bushPaint,l-2,t+1,3+next()*3,-1-next()*2,1.05+next()*1.06,2,col)
        }
      }else if(kind==='star'){
        const turn=next()*.38;
        for(let j=0;j<8;j++){
          const a=j*TAU/8+turn,r=.575+.07*next();
          leafStroke(bushPaint,x,y,step*r*sin(a),12.85*r*cos(a),1.14+.27*next(),1.7,tone)
        }
      }else{
        for(let j=-1;j<=1;j++){
          leafStroke(bushPaint,x,y+4,.41*j*step,-11+3.4*abs(j),2.08+.28*next(),-2*j,tone)
        }
      }
    })
  }
}
function bushMarks(band,visit){
  const next=rand(894+band),offset=band*170+5;
  const rows=band===2?30:13;
  for(let row=0;row<rows;row++){
    const level=(row+.5)/rows;
    const n=max(4,Math.round((band===2?56:23)*sin(level*PI)));
    const step=512/n;
    for(let i=0;i<n;i++){
      const x=step*(i+.5*(row%2)+(.5-next())*(band===2?.95:.18));
      const y=offset+level*160+(.5-next())*(band===2?6:2);
      visit(x,y,step,row,i)
    }
  }
}
// Anchor the fringe to the painted mesh. Use the same diagonal as quad()
// so even a tuft on a valley or a wrap seam starts on the actual skin.
function leafAnchor(shape,n,m,u,v,b,size,col,radius){
  if(v<0||v>=1)return;
  const x=(u-floor(u))*n,y=v*m,i=floor(x),j=floor(y);
  const a=j*(n+1)+i,f=x-i,g=y-j;
  const p=shape.xyz,h=f>g?a+1:a+n+1;
  const at=k=>p[3*a+k]*(1-max(f,g))+p[3*h+k]*abs(f-g)+p[3*(a+n+2)+k]*min(f,g);
  const angle=u*TAU,px=at(0),pz=at(2);
  // Even the longest lateral stroke must stay inside the culling cylinder.
  size=min(size,(radius-hypot(px,pz))/1.2);
  (shape.fringe??=[]).push({x:px,y:at(1),z:pz,
    nx:cos(b)*sin(angle),ny:sin(b),nz:cos(b)*cos(angle),size,col})
}
function stampFoliage(shape,o){
  stamp(shape,o,o.a);
  if(!shape.fringe||!shape.faces.length)return;
  const c=cos(o.a),s=sin(o.a),r=o.h;
  let dx=(camX-o.x)/r,dz=(camZ-o.z)/r,ey=(camY-(o.base||0))/r;
  if(o.flex){
    // Invert the same shear used by bentPoint for the leafy dome.
    const {nx,nz,angle}=o.flex;
    ey/=cos(angle);
    dx-=nx*ey*sin(angle);dz-=nz*ey*sin(angle)
  }
  const ex=dx*c-dz*s,ez=dz*c+dx*s;
  for(const leaf of shape.fringe){
    const {x,y,z,nx,ny,nz,size,col}=leaf;
    const vx=ex-x,vy=ey-y,vz=ez-z;
    const dot=vx*nx+vy*ny+vz*nz,d2=vx*vx+vy*vy+vz*vz;
    // At grazing angles the painted fan becomes edge-on. Bring its
    // dark tips out gradually and spread them along the visible rim.
    if(dot*dot>=.16*d2)continue;
    const facing=dot/sqrt(d2),length=size*ease((.4-abs(facing))/.28);
    const ink=o.bush?col:blend(col,color(0x86bf59),.74*ease((facing-.015)/.27));
    const k=1/sqrt(d2-dot*dot);
    const tx=(ny*vz-nz*vy)*k,ty=(nz*vx-nx*vz)*k,tz=(nx*vy-ny*vx)*k;
    function tip(out,side){
      const X=x+length*(out*nx+side*tx),Y=y+length*(out*ny+side*ty),Z=z+length*(out*nz+side*tz);
      const wx=o.x+r*(X*c+Z*s),wz=o.z+r*(Z*c-X*s);
      return o.flex?bentPoint(o,wx,r*Y,wz):worldPoint(wx,r*Y+(o.base||0),wz)
    }
    const root=tip(-.54,0);
    for(let j=-1;j<=1;j++){
      const side=.87*j,out=1-.19*abs(j);
      const left=tip(.25+.14*j,side*.56-.21),right=tip(.25-.14*j,side*.56+.21);
      const l=tip(out-.14+.08*j,side*.94-.13),h=tip(out-.14-.08*j,side*.94+.13);
      tri(root,left,right,ink);
      quad(left,l,h,right,ink);
      tri(l,tip(out,side),h,ink)
    }
  }
}
function bushShape(kind,near){
  const key='bank'+kind+near;
  if(templates.has(key))return templates.get(key);
  const uv=[],band=bushBand[kind],next=rand(145+band),N=near===2?10:near?36:20,M=near===2?5:near?14:9;
  const shape=template(key,()=>{
    // A broad foot under the grass, gently scalloped shoulders above.
    function point(a,b,lift=0){
      const s=sin(b),c=cos(b),u=sin(a),v=cos(a);
      const wave=.119*sin(3*a+band+2*s)+.083*sin(6*a-5*s+band)+.059*sin(10*a+9*s);
      const r=c*(.552-.085*s+wave*c*.57+lift);
      const height=.228+(.651+lift)*s+.078*c*u+.54*c*wave;
      return vertex(r*u+.027*s,height*(band===0?.81:.91),r*v*.98)
    }
    let prev;
    for(let j=0;j<=M;j++){
      const b=mix(-.57,PI*.5,j/M),ring=[];
      for(let i=0;i<=N;i++){
        const a=i%N*TAU/N;
        ring.push(point(a,b));
        uv.push(512*i/N,5+170*band+160*(.5-b/PI));
        if(i&&j){
          const shade=.91+.094*sin(b)+.03*sin(a)*cos(b)+.023*next();
          quad(prev[i-1],prev[i],ring[i],ring[i-1],Math.round(shade*256))
        }
      }
      prev=ring
    }
    if(near===2)return;
    // Fans of low leaves overlap the branch junctions. Their roots are
    // below the skin so a bent border never leaves a detached leaf.
    const dark=color([0x33572a,0x143a29,0x304d26][band]);
    const light=color([0x89ad48,0x4c8051,0x749343][band]);
    if(near)for(let row=0;row<3;row++)for(let i=0;i<21;i++){
      const a=TAU*(i+.48*(row%2)+.62*next())/21;
      const b=-.40+.29*row+.19*next();
      const root=point(a,b,-.033);
      for(let j=-1;j<=1;j++){
        const w=.045+.025*next(),ang=a+.122*j+.051*(next()-.5);
        const top=b+.21+.10*next()-.064*abs(j);
        const col=blend(dark,light,.12+.74*next());
        const l=point(mix(a,ang,.58)-w,mix(b,top,.58)+j*.024,.033);
        const r=point(mix(a,ang,.58)+w,mix(b,top,.58)-j*.024,.033);
        const tip=point(ang,top,.049);
        const u=mix(a,ang,.86),v=mix(b,top,.86);
        const left=point(u-w*.68,v+j*.013,.048),right=point(u+w*.68,v-j*.013,.048);
        quad(root,l,left,tip,col);
        quad(root,r,right,tip,blend(col,dark,.34))
      }
    }
    // Put the short raised tips over the actual marks. Keep the roots
    // inside the dome so they stay attached as the bush bends.
    if(band!==0)bushMarks(band,(x,y,step,row,i)=>{
      if(row===0||row>(band===2?17:7)||i%(band===2?5:2))return;
      const at=(u,v,n)=>point(u*TAU/512,PI*(.5-(v-5-170*band)/160),n);
      const col=band===2?color(0x628743):sampleGround(bushPaint,x,y,511,9);
      const root=at(x,y,-.039);
      for(let j=-1;j<=1;j++){
        const dx=.38*j*step,dy=band===2?-4:-7;
        const tipY=y+dy+abs(j)*2;
        const mid=sign=>at(x+dx*.5+sign*1.52,(tipY+y)*.5+sign*j,0);
        quad(root,mid(-1),at(x+dx,tipY,band===1?.051:.038),mid(1),col)
      }
    })
  });
  if(band===0&&near!==2)bushMarks(band,(x,y,step,row,i)=>{
    const b=PI*(.5-(y-5)/160);
    leafAnchor(shape,N,M,x/512,(b+.57)/(PI*.5+.57),b,.052*(.92+.1*sin(13*i+row)),
      blend(color(0x3a6e3c),color(0x719d50),.39+.32*sin(17*i+row)),.65)
  });
  if(near===2)shape.closed=true;
  shape.paint=bushPaint;shape.uv=new Float32Array(uv);
  return shape
}
// Birch study, episode 006. Each stroke is a swept, tapered 3D curve.
// The dark chips share ring vertices with the white bark, even at the forks.
function birchWood(variant,stem,far){
  const next=rand(839+variant*47);
  const hand=variant?-1:1;
  const axis=t=>[hand*(.022*t*t-.009*sin(7*t)),t,.022*t*sin(8*t+variant)];
  function sweep(path,radius,steps,chips,phase,n=8){
    let previous,normal;
    const unit=([x,y,z])=>{const d=hypot(x,y,z);return [x/d,y/d,z/d]};
    const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
    for(let i=0;i<=steps;i++){
      const t=i/steps,P=path(t),r=radius(t);
      const a=path(max(0,t-.001)),b=path(min(1,t+.001));
      const tangent=unit(b.map((v,k)=>v-a[k]));
      const V=unit(cross(tangent,normal||[0,0,1]));
      normal=cross(V,tangent);
      const mark=i>0&&i<=chips,turn=phase+PI*i+.51*sin(i*1.72)+.19*cos(i*.77);
      const row=[],lo=[],hi=[];
      const shade=.14*max(0,1-P[1]*9)+.27*ease((P[1]-.38)/.18);
      for(let j=0;j<n;j++){
        const angle=j*TAU/n;
        const p=P.map((v,k)=>v+r*(cos(angle)*normal[k]+sin(angle)*V[k]));
        // A steep heel and a drawn-out point interrupt the pale bark.
        const tilt=sin(angle-turn),dot=cos(angle-turn);
        const width=mark?r*(.32+.054*sin(2.84*i))*max(0,dot+.245-.18*abs(tilt)+.18*tilt):0;
        const point=f=>vertex(p[0]+tangent[0]*f,p[1]+tangent[1]*f,p[2]+tangent[2]*f);
        lo[j]=point(-width);
        hi[j]=width?point(.76*width):lo[j];
        row[j]=tint(0xe3e4c9,.907+.04*cos(angle+.7)+.022*next()-shade)
      }
      if(i)for(let j=0;j<n;j++){
        const k=(j+1)%n;
        quad(previous[j],previous[k],lo[k],lo[j],row[j]);
        if(lo[j]!==hi[j]||lo[k]!==hi[k])
          quad(lo[j],lo[k],hi[k],hi[j],tint(0x44332e,.78+.27*next()))
      }
      previous=hi
    }
  }
  function bow(base,angle,span,rise,bend,endHeight,r,marks,twist=0,split=false){
    // Cubic control points in the radial plane. The tips turn back into the crown.
    const path=t=>{
      const s=1-t,d=span*(3*s*s*t*(split?.49:.08)+3*s*t*t*(split?.67:.9)+t*t*t*(split?1:.84));
      const y=3*s*s*t*rise+3*s*t*t*bend+t*t*t*endHeight;
      const a=angle+twist*t;
      return [base[0]+d*sin(a),base[1]+y,base[2]+d*cos(a)]
    };
    if(split===stem)sweep(path,t=>r*(1-.78*t),far?6:14,far?ceil(marks/2):marks,split?PI*.49:PI*.33,far?5:8);
    return path
  }
  const twin=bow(axis(.151),hand*1.42,.091,.119,.204,.405,.021,13,.12,true);
  // Carry the fork up inside the opaque canopy.
  const forkHeight=17/27;
  if(stem){
    sweep(t=>axis(t*forkHeight),t=>{
      const y=t*forkHeight;
      return .025*(1-.38*y-.49*y**5)+.009*max(0,1-23*y)-.004*t**9
    },23,21,PI/2,far?8:16);
    return
  }
  // The lower limbs sweep out from the fork and turn up into the foliage.
  // Stop each one inside the crown, before it could emerge on its far side.
  bow(twin(.56),hand*1.48,.102,.12,.086,.271,.015,8,.2);
  bow(twin(.77),hand*.42,.10,.043,.1,.196,.011,5,-.13);
  const fork=bow(axis(.305),-hand*1.68,.16,.141,.129,.312,.019,10,-.17);
  bow(fork(.32),-hand*.46,.123,.064,.08,.195,.010,6,.22);
  bow(axis(.375),-hand*2.7,.128,.059,.128,.236,.013,7,-.05);
  bow(axis(.409),hand*2.31,.115,.065,.071,.18,.013,6,.13);
}
// Paint an unbroken cloud with overlapping dabs. The points are distributed
// over a scalloped surface in object space, so the grain travels with the tree.
function birchLeaves(variant){
  const next=rand(741+variant),noise=wash(32,348+variant);
  const count=1810,points=[],fringe=rand(384+variant);
  for(let i=0;i<count;i++){
    const a=2.39996323*i+.019*(next()-.5),s=2*(i+.5)/count-1;
    const c=sqrt(1-s*s),x=c*sin(a),z=c*cos(a);
    const relief=.063*sin(11*s+3*x+.7)*c+.05*cos(12*x-5*z+2*s)+.046*sin(10*z+6*s);
    const r=min(.32/c,.291*(1+relief+.027*s+.103*cos(9*s+3*z)+.045*cos(15*s-4*x)));
    // Tuck a darker, continuous underside beneath the scalloped outline.
    const lift=clip(-s);
    const skirt=.143*lift**1.6-.03*lift*cos(12*x-5*z+variant)*sin(11*z+4*x);
    const billow=skirt+(1-.48*lift)*(.046*x+.038*z+.053*c*sin(8*x+7*z));
    const underside=.514+.044*c*c-.015*cos(10*x-6*z+variant)*sin(11*z+4*x);
    const h=mix(.72+.335*s+billow,underside,ease((lift-.48)/.39))+.011*next();
    const light=clip(.39-.47*s+.11*x+.52*noise(4*x+z,3*s-z)+.18*next());
    const dye=variant?0x4a9068:0x167568;
    const sun=blend(color(dye),color(variant?0xadd281:0x8dd294),light);
    const base=blend(sun,color(variant?0x2d683e:0x195d48),.61*lift**2);
    const ink=blend(color(0x05302d),color(0x265d40),light);
    // Overlap the green wash across the folds. Keep the dark marks
    // and the small flecks along the silhouette at their original scale.
    const spread=1.22+.12*clip((h-.65)/.1)+.11*lift;
    points.push({x:x*r,y:h,z:z*r,base,ink,size:.092+.04*next(),w:.0185+.0045*next(),tip:false,spread,curve:.95+5.65*ease((h-.55)/.2)});
    // A broken fringe of smaller brush tips beyond the main wash.
    if(fringe()<.62){
      const offset=.019+.009*fringe(),width=.004+.0035*fringe();
      if(lift>.58)continue;
      points.push({x:x*(r+offset),y:h+s*offset,z:z*(r+offset),
        base:blend(base,ink,.13),ink,size:.56,w:width,tip:true,spread:1,curve:6.6})
    }
  }
  return points
}
const birchPaint=[];
function birch(o,along,side){
  const far=distant(o),key='birch'+o.variant+far,h=o.h,angle=o.a+2.38;
  if(firVisible(along,side,h*.106,-.005*h,h*.65))
    stamp(template(key+'stem',()=>birchWood(o.variant,true,far)),o,angle);
  if(!firVisible(along,side,o.crown,.29*h,h*1.18))return;
  const limbs=template(key,()=>birchWood(o.variant,false,far));
  stamp(limbs,o,angle);
  const C=cos(angle-viewYaw)*h,S=sin(angle-viewYaw)*h;
  // Branches and leaves share the depth buffer, including on the far side.
  const leaves=birchPaint[o.variant]??=birchLeaves(o.variant);
  for(const p of leaves){
    const d=along+p.x*S-p.z*C,v=p.y*h+(o.base||0)-camY,w=d*cp-v*sp;
    if(w<.125)continue;
    const q=1/w,k=F*q,mark=p.w*h*k,r=mark*p.spread;
    const u=W*.5+(side+p.x*C+p.z*S)*k,y=cy-(d*sp+v*cp)*k;
    if(u+r<0||y+r<0||u-r>=W||y-r>=H)continue;
    // A shallow dab at the join keeps a branch from showing between strokes.
    const inv=1/(mark*mark),bias=p.w*h*p.curve;
    // A convex dab keeps its pigment near the centre. Set fringe flecks
    // behind the wash so that only their exposed rims survive.
    const feather=.072+.35/mark,surface=p.tip?w+.107*h:w;
    for(let j=max(0,ceil(y-r)),end=min(H,ceil(y+r));j<end;j++){
      const dy=j-y,span=sqrt(max(0,r*r-dy*dy));
      for(let l=max(0,ceil(u-span)),b=min(W,ceil(u+span)),i=j*W+l;l<b;l++,i++){
        const dx=l-u,f=(dx*dx+dy*dy)*inv,z=1/(surface+bias*f);
        if(z<=depth[i])continue;
        const stain=clip(.5+(p.size-f)/feather);
        const col=lerp8(p.base,p.ink,(stain*224+32*max(0,1-f))|0);
        if(glazeBark){
          if(mesh[i]!==glazeBark)distancePaint[i]=pixels[i];
          pixels[i]=lerp8(distancePaint[i],col,barkWeight);mesh[i]=glazeBark
        }else{pixels[i]=col;mesh[i]=treeInk||2}
        depth[i]=z
      }
    }
  }
}
// The ochre tree at the clearing (episode 006). Ring scars sit on the
// bulges of the trunk, and each fork bends back into the crown.
function mapleWood(variant,stem,uv,far){
  const next=rand(3451+variant),hand=variant===1?-1:1;
  const axis=y=>[variant===2?.014*sin(y*17)+.029*y:hand*(.019*sin(y*12)-.007*sin(y*22)-.038*y),y,.015*sin(15*y+variant)*sin(6*y)];
  if(stem){
    const knots=[[.084,.82,.015],[.123,3.54,.013],[.153,-.43,.015],[.184,1.98,.012],[.237,2.38,.009],[.199,-2.16,.009],
      [.219,.32,.013],[.274,-.32,.009],[.265,4.41,.016],[.296,2.77,.013],[.319,-.75,.012],
      [.341,.52,.011],[.288,1.03,.009],[.39,3.25,.012],[.404,-1.47,.009],[.428,1.8,.008]].map(([h,a,w])=>[h,a+variant*1.41,w]);
    const surface=(a,y,push=0)=>{
      const [x,,z]=axis(y),foot=max(0,1-y/.122);
      let r=.044-.028*y+(.018+.01*cos(6*a+8*y))*foot**4+
        .0022*sin(3*a+28*y)+.0017*cos(5*a-17*y);
      for(const [h,b,w] of knots)if(abs(h-y)<w*2.7){
        const d=(y-h)/(2.7*w),f=1-2*(1-cos(a-b))*1.6-d*d;
        if(f>0)r+=.009*f*f
      }
      return vertex(x+(r+push)*sin(a),y,z+(r+push)*cos(a))
    };
    let last;
    const N=far?10:26;
    for(let i=0;i<=36;i+=far?3:1){
      const y=-.005+i*.016,row=[];
      for(let j=0;j<=N;j++){
        const k=j%N,a=k*TAU/N+.055*sin(18*y+1.6*k)+.034*sin(36*y-k);
        uv.push(512*j/N,490-y*1024);
        row.push(surface(a,y))
      }
      if(i)for(let j=0;j<N;j++){
        const k=j+1,shade=1.01+.075*sin(j*TAU/N+.7)+.025*next()-.24*max(0,1-y*11)-.19*ease((y-.314)/.175);
        quad(last[j],last[k],row[k],row[j],Math.round(shade*256))
      }
      last=row
    }
    for(const [y,a,w] of knots){
      let rim;
      const n=far?5:12;
      for(const [scale,push,ink] of [[1.31,-.001,0],[1,.003,0xa9702b],[.68,.005,0xf3c562],[.51,.0053,0x794019],[0,.003,0x46200f]]){
        const row=[];
        for(let j=0;j<n;j++){
          const b=j*TAU/n,f=scale*w*(1+.095*sin(3*b+a)+.051*cos(5*b-2*a));
          row.push(surface(a+sin(b)*f/(.053-.036*y),y+cos(b)*f*1.22,push))
        }
        if(rim)for(let j=0;j<n;j++){
          const k=(j+1)%n;
          quad(rim[j],rim[k],row[k],row[j],tint(ink,.94-.15*cos(TAU*j/n)+.085*next()))
        }
        rim=row
      }
    }
    return
  }
  function arm(origin,bearing,width,reach,rise,bend,tilt){
    const at=t=>{
      const a=bearing+tilt*t+.06*sin(7*t),d=reach*(1-(1-t)**1.56);
      return [origin[0]+sin(a)*d,origin[1]+rise*t-bend*sin(PI*t),origin[2]+cos(a)*d]
    };
    let last;
    // Shared rings keep the elbows watertight even on the outside of a bend.
    const steps=far?6:13,sides=far?5:9;
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=at(t),r=width*(1-.79*t+.061*sin(13*t));
      const q=at(max(0,t-.005)),v=at(min(1,t+.005));
      const x=v[0]-q[0],y=v[1]-q[1],z=v[2]-q[2],d=hypot(x,y,z);
      const u=cos(bearing),w=-sin(bearing),l=(x*u+z*w)/d;
      const k=sqrt(1-l*l),A=(u-l*x/d)/k,B=-l*y/d/k,C=(w-l*z/d)/k;
      const row=[];
      for(let j=0;j<=sides;j++){
        uv.push(512*j/sides,320-830*t*rise+100*bearing);
        const a=(j%sides)*TAU/sides,f=cos(a)*r,g=sin(a)*r/d;
        row.push(vertex(p[0]+A*f+(y*C-z*B)*g,p[1]+B*f+(z*A-x*C)*g,p[2]+C*f+(x*B-y*A)*g))
      }
      if(i)for(let j=0;j<sides;j++){
        const m=j+1;
        const scar=(i===5||i===9)&&((j+i)%4===0);
        quad(last[j],last[m],row[m],row[j],Math.round(256*(scar?.72:.98+.081*sin(j*.7)+.075*next())))
      }
      last=row
    }
    return at
  }
  const low=arm(axis(variant===2?.226:.255),-hand*1.32,.022,variant===1?.186:.21,.359,.088,-.14);
  arm(low(.37),-hand*.41,.012,.097,.238,.042,.2);
  const mid=arm(axis(variant===2?.296:.341),hand*1.22,.024,.18,.315,.064,.25);
  arm(mid(.38),hand*2.49,.014,.108,.216,.03,.19);
  arm(axis(.356),-hand*2.84,.022,.166,.275,.047,.29);
  arm(axis(.393),hand*.16,.018,.144,.226,.038,.15)
}
// Sweep one pointed brush mark on the wraparound surface. Its centre
// line bows out slightly and its two ends taper into the underpainting.
function leafStroke(surface,x,y,dx,dy,width,curl,col){
  const len=hypot(dx,dy),u=dx/len,v=dy/len;
  const pad=width+abs(curl)*.25+1;
  const x0=floor(x+min(0,dx)-pad),x1=x+max(0,dx)+pad;
  const y0=max(0,floor(y+min(0,dy)-pad)),y1=min(512,y+max(0,dy)+pad);
  for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
    const a=i-x,b=j-y,t=(a*u+b*v)/len;
    if(t<0||t>=1)continue;
    const f=t*(1-t),d=abs(b*u-a*v-curl*f);
    const profile=surface===bushPaint?f:(t+.16)*(1-t)*.89;
    const alpha=clip(.5+(width*4*profile*(1.17-.37*t)-d)*.65);
    const k=j*512+(i&511);
    if(alpha>0)surface[k]=blend(surface[k],col,alpha*.94)
  }
}
// A single staggered layout for the paint and the relief. The central
// blade is vertical and the other four blades come in mirrored pairs.
function mapleFans(variant,visit){
  const next=rand(670+variant);
  const counts=[6,10,16,20,24,26,26,26,26,26,26,24,20,16,10,6];
  const step=512/counts.length;
  for(let row=0;row<counts.length;row++){
    const n=counts[row],spacing=512/n,up=row<11?-1:1;
    for(let i=0;i<n;i++){
      const x=spacing*(i+.5*(row%2)+.052*(next()-.5));
      const y=step*(row+.5-.34*up+.045*(next()-.5));
      const size=.96+.07*next(),light=.69+.20*next()-.28*y/512;
      const col=blend(color(0x408d49),color(variant===1?0xaac755:0x91cf65),light);
      visit(x,y,spacing*size,up*step*size,col,row,i)
    }
  }
}
function mapleBlades(w,h,visit){
  for(let j=-2;j<=2;j++)visit(j,w*j*.245,h*(.94-.12*j*j))
}
function mapleWash(variant){
  const next=rand(670+variant),cloud=wash(8,34),fleck=wash(64,154);
  const surface=new Uint32Array(512*512);
  const light=color(variant===1?0xffe55a:0xffef67),dark=color(variant===1?0xaca84e:0xa8bc62);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const tone=.61+.34*cos(PI*y/512)+.41*cloud(x/64,y/64)+.19*fleck(x/8,y/8)+.072*(next()-.5);
    surface[y*512+x]=blend(dark,light,clip(tone))
  }
  mapleFans(variant,(x,y,w,h,col)=>{
    mapleBlades(w,h,(j,dx,dy)=>{
      leafStroke(surface,x,y,dx,dy,min(2.8,w*.099),j*h*.052,col)
    })
  });
  return surface
}
// Store texture coordinates on the shared template, once per variant.
const mapleDyes=[];
let mapleBark;
function prepareMaple(){
  // Make both washes during loading, before the first turn of the camera.
  mapleBark=woodWash(781,[0xa66a29,0xe6a848,0x844825,0xf6c15d,0xc18937,0xf9cf76,0x8c5825]);
  mapleDyes[0]=mapleWash(0);
  mapleDyes[1]=mapleWash(1)
}
function maplePainted(variant,part,far){
  const key='maple'+variant+part+far;
  if(templates.has(key))return templates.get(key);
  const uv=[],N=36,M=20;
  const shape=template(key,()=>part?mapleWood(variant,part==='stem',uv,far):mapleCrown(variant,uv,N,M));
  const dye=variant===1?1:0;
  shape.paint=part?mapleBark:mapleDyes[dye];
  shape.closed=!part;
  if(!part)mapleFans(dye,(x,y,w,h,col,row,i)=>{
    const v=1-(y+h*.36-1)/510;
    leafAnchor(shape,N,M,x/512,v,PI*(v-.5),.033*(.94+.14*sin(17*i+row)),
      blend(color(0x307d4c),col,.28+.26*cos(13*i+row)),.36)
  });
  shape.uv=new Float32Array(uv);
  return shape
}
function mapleCrown(variant,uv,N,M){
  const next=rand(627+variant),hand=variant===1?-1:1;
  function point(x,y,z){
    const c=1/hypot(x,y,z);
    x*=c;y*=c;z*=c;
    const wave=.061*sin(7*x+4*y+variant)*cos(6*z-2*y)+.042*sin(10*y-5*x+3*z)+.042*cos(9*z+6*x-3*y);
    // Shift the shoulders and the low skirt independently from the trunk.
    const r=.286*(1+wave-.068*y+.032*cos(6*y+3*z+3*x));
    const skirt=max(0,-y)*max(0,.63+hand*x-.44*z);
    const dx=r*x+hand*(.021*y-.006),dz=r*z*.965;
    const bound=min(1,.333/hypot(dx,dz));
    const h=variant===2?.31:variant===1?.253:.276;
    const dy=h*y+.034*hand*x+.014*z+.132*wave;
    return vertex(dx*bound,.721+dy-(variant===2?.019:.066)*skirt,dz*bound)
  }
  let last;
  for(let j=0;j<=M;j++){
    const b=PI*(j/M-.5),s=sin(b),c=cos(b),row=[];
    for(let i=0;i<=N;i++){
      const a=i%N*TAU/N;
      row.push(point(c*sin(a),s,c*cos(a)));
      uv.push(512*i/N,1+510*(1-j/M));
      if(j&&i){
        const shade=.91+.079*s+.033*sin(a)*c+.018*next();
        quad(last[i-1],last[i],row[i],row[i-1],Math.round(shade*256))
      }
    }
    last=row
  }
}
function youngTree(kind,variant,stem,far){
  const next=rand(361+variant*797),pine=kind==='pine',gold=kind==='gold';
  const bark=pine?0x443425:0x703e1d;
  const r=pine?.02:.018;
  const dx=t=>.015*t*sin(9*t+variant),dz=t=>.02*t*sin(6*t);
  let prev;
  if(stem)for(let i=0;i<=24;i+=far?3:1){
    const t=i/25,R=r*(1-.82*t+(i===0?.34:0)),row=[];
    for(let j=0;j<12;j++){
      const a=j*TAU/12;
      row.push(vertex(dx(t)+R*sin(a),t,dz(t)+R*cos(a)));
    }
    if(i){
      next(); // Keep the original bark and knot sequence.
      for(let j=0;j<12;j++){
        const k=(j+1)%12;
        const col=tint(bark,.85+.092*sin(j*.524)+.11*next());
        quad(prev[j],prev[k],row[k],row[j],col)
      }
    }
    prev=row
  }
  if(stem)return
  const pt=(t,a,L,y)=>[dx(t)+sin(a)*L,t+y,dz(t)+cos(a)*L];
  if(pine){
    // Curved whorls with upturned, combed sprays and dark terminal buds.
    for(let i=0;i<5;i++){
      const t=.394+i*.125;
      for(let j=0;j<4;j++){
        const a=i*1.07+j*PI/2+variant*.7,L=(.233-.031*i)*(.87+next()*.18);
        let last=pt(t,a,0,0);
        for(let l=1;l<=4;l++){
          const u=l/4,end=pt(t,a,L*u,.105*u*u-.053*u);
          tube(last,end,.009-.001*l,.008-.001*l,bark,far?3:5);last=end
        }
        for(const f of [-1,0,1]){
          const A=a+f*1.23,X=sin(A),Z=cos(A),len=f?.068:.104;
          const p=(u,v)=>[last[0]+X*.048*abs(f)*u+Z*v,last[1]+len*u,last[2]+Z*.048*abs(f)*u-X*v];
          tube(last,p(1,0),.004,.002,0x173b29,4);
          for(let l=1;l<7;l++)for(const sign of [-1,1]){
            const u=l*.125,b=sign*(.036-.014*u);
            const blade=(v,w)=>vertex(...p(v,w));
            quad(blade(u,0),blade(u+.038,.65*b),blade(u+.235,b),blade(u+.123,.51*b),tint(0x22513c,.73+.36*next()))
          }
          const [x,y,z]=p(1,0);
          ball(x,y,z,.007,.011,.007,0x241d19,far?3:4)
        }
      }
    }
    return
  }
  if(gold){
    for(let j=0;j<7;j++){
      const a=j*2.4,t=.465+j*.064,L=.143-j*.013;
      const p=(u,v)=>vertex(...pt(t,a,L*u+v,.123*u-v));
      tube(pt(t,a,0,0),pt(t,a,L,.123),.006,.002,bark,5);
      for(let i=0;i<8;i++)for(const side of [-1,1]){
        const u=.125*i,b=side*.067*sin((u+.11)*2.71);
        const col=tint(i%2?0xf4c842:0xe9aa28,.9+.14*next());
        quad(p(u,0),p(u+.19,b*.65),p(u+.44,b),p(u+.178,0),col);
        tri(p(u,0),p(u+.39,b*.88),p(u+.044,0),color(0x995320))
      }
    }
    return
  }
}
// Two cuts at different heights, with a receding arch in the bark.
function oldStump(){
  const next=rand(161);
  for(const [x,z,r,h] of [[-.21,.08,.276,.77],[.15,-.06,.34,1]]){
    const n=47,bark=[0x402119,0x754028,0xa55c24,0x502415,0x68351b];
    const stripe=Array.from({length:n},()=>floor(next()*5));
    let last;
    for(let i=0;i<=12;i++){
      const u=i/12,row=[];
      for(let j=0;j<n;j++){
        const a=j*TAU/n+.021*sin(u*12+j),w=r*(1+.054*sin(7*a+u)+.34*(1-u)**5-.09*sin(PI*u)+.014*sin(j*8+u*5));
        row.push(vertex(x+w*sin(a),h*u,z+w*cos(a)))
      }
      if(i)for(let j=0;j<n;j++){
        const k=(j+1)%n,col=tint(bark[stripe[j]],.82+.37*next());
        quad(last[j],last[k],row[k],row[j],col);
        if(next()<.31)stripe[j]=floor(next()*5)
      }
      last=row
    }
    for(let i=1;i<=13;i++){
      const ring=[];
      for(let j=0;j<n;j++){
        const a=j*TAU/n,w=r*(1-(i+(i%2===0?-.31:0))/13)*(1+.044*sin(6*a+i*.2)+.039*sin(3*a));
        ring.push(vertex(x+w*sin(a),h,z+w*cos(a)))
      }
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        quad(last[j],last[k],ring[k],ring[j],tint(i%2?0xf8d79f:0xc78750,.96+.06*next()))
      }
      last=ring
    }
  }
  for(let i=0;i<6;i++){
    const a=TAU*i/6-.36;
    let last=[.26*sin(a),.28,.26*cos(a)];
    for(let j=1;j<=6;j++){
      const t=j/6,b=a+.1*sin(6*t),d=.26+.55*t;
      const end=[d*sin(b),.27*(1-t)**3+.027*sin(9*t)+.014,d*cos(b)];
      tube(last,end,.155-.022*j,.135-.021*j,0x643a22,7);
      last=end
    }
  }
  ball(.175,.014,.327,.16,.286,.094,0x301914,14);
  ball(.175,.014,.352,.15,.265,.09,0x190f0e,14)
}
// Even a stem narrower than one sample should reach the ground. Trace the
// centres of consecutive 12-sided rings, behind their shaded front faces.
function stemLine({screen,faces}){
  let x,y,q;
  for(let i=0;i<screen.length;i+=12){
    const a=screen[i],b=screen[i+6],k=1/(a[2]+b[2]);
    const u=(a[0]*b[2]+b[0]*a[2])*k,v=(a[1]*b[2]+b[1]*a[2])*k,w=2*a[2]*b[2]*k;
    if(i)for(let j=max(0,ceil(v)),end=min(H,ceil(y));j<end;j++){
      const t=(j-v)/(y-v),l=Math.round(mix(u,x,t)),z=mix(w,q,t),p=j*W+l;
      if(l<0||l>=W||z<=depth[p])continue;
      pixels[p]=faces[(i-12)*8+3];depth[p]=z;mesh[p]=treeInk||2
    }
    x=u;y=v;q=w
  }
}
function groveTree(o){
  if(o.bush){
    stampFoliage(bushShape(o.kind,hypot(o.x-camX,o.z-camZ)<o.h*.6+10),o);
    return
  }
  const r=o.crown||o.h;
  const x=o.x-camX,z=o.z-camZ,along=-x*sn-z*cs,side=x*cs-z*sn;
  if(!firVisible(along,side,r,-.01*o.h,o.h*1.18)||behindTrunk(o,r,o.h*1.18))return;
  if(o.kind==='birch'){birch(o,along,side);return}
  const far=distant(o);
  if(o.kind==='maple'){
    if(firVisible(along,side,.11*o.h,-.006*o.h,.59*o.h))
      stamp(maplePainted(o.variant,'stem',far),o,o.a);
    if(firVisible(along,side,.25*o.h,.20*o.h,.7*o.h))
      stamp(maplePainted(o.variant,'fork',far),o,o.a);
    if(firVisible(along,side,r,o.low,o.h*1.18))
      stampFoliage(maplePainted(o.variant,'',far),o);
    return
  }
  if(o.kind==='stump'){
    stamp(template('stump',oldStump),o,o.a);
    return
  }
  const key=o.kind+o.variant+far;
  if(firVisible(along,side,o.r*2.7,0,o.h)){
    const stem=template(key+'stem',()=>youngTree(o.kind,o.variant,true,far));
    stamp(stem,o,o.a);
    if(along>o.h&&o.r*F<along*3&&!glazeBark)stemLine(stem)
  }
  if(firVisible(along,side,r,o.low,o.h*1.18))
    stamp(template(key,()=>youngTree(o.kind,o.variant,false,far)),o,o.a)
}

// The stout oak in the reference is about 3.6 trunk diameters high.
// Radius is also used for paths, shadows and roots. Keep it true at chest height.
const oakScale=7.25;
let oakGrain,oakHide,oakLeaves,oakFringe;
function growOak(o){
  o.h=o.r*oakScale;
  o.variant=floor(o.seed*19)%4;
  o.a=atan2(-o.x,-o.z)+.49*sin(o.seed*9);
  o.crown=.74*o.h;
  o.low=.347*o.h;
  o.ceiling=[{x:o.x,z:o.z,r:.32*o.h,h:o.low-1.47},
             {x:o.x,z:o.z,r:o.crown,h:.362*o.h-1.47}];
}
function paintOak(){
  oakGrain=woodWash(823,[0x341e25,0x854425,0x1b1019,0xe29b47,0x421920,0xaaa150,0xffc674]);
  const R=rand(1634);
  // Long bands of ochre in the dark bark bend away from the hollows.
  // Reserve a continuous band of bare bark all the way around the trunk.
  // Even the ochre lip of the highest hollow finishes below the lowest fork.
  const eyes=[[256,267,19,35],[250,350,8,14],[91,292,15,24],
    [151,364,8,13],[404,272,16,29],[366,361,9,14],[469,332,8,12]];
  oakHide=new Uint32Array(512*512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    let u=x+5*sin(y*.055+1.6*sin(x*TAU/128))+2*cos(y*.13),d=4;
    for(const [a,b,w,h] of eyes){
      const v=(y-b)/h,z=(x-a)/w+.14*v+.05*sin(y*.13);
      const n=v*v+z*z;
      if(n>11)continue;
      u-=w*.87*z/(.32+n);
      d=min(d,sqrt(n)+.03*sin(.19*y+.042*x)+.021*sin(.27*x)+.055*R())
    }
    const line=cos(TAU*u/23.27+.54*sin(TAU*u/64)+.51*sin(y*.036));
    let p=oakGrain[y*512+(floor(u)&511)];
    p=blend(p,color(line>0?0xdf8a3d:0x230f18),.56*abs(line)**3*(.54+.46*R()));
    if(d<1.46){
      const rim=blend(color(0x995431),color(0xffda8b),.54+.21*sin(x*.15)+.15*R());
      const dark=blend(color(0x100c16),color(0x3c1915),.44*d*d);
      p=d<1?dark:blend(p,rim,(d<1.22?.87:.42)*(.77+.23*R())*clip((1.46-d)*7))
    }
    oakHide[y*512+x]=p
  }
  // Shorter, irregular strokes on the side limbs.
  const rings=oakGrain;
  oakGrain=rings.map((ink,i)=>{
    const x=i&511,y=i>>9;
    return rings[(i&~511)+((x+floor(6*sin(.09*y+sin(x*.06))+3*R()))&511)]
  });
  // Opposite pairs of rounded brush strokes on curved twigs. Paint the
  // same motif on the crowns and on open sprays that break their outline.
  const paper=document.createElement('canvas');
  paper.width=paper.height=512;
  const g=paper.getContext('2d');
  function sprig(x,y,k,a,ink){
    g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);
    g.strokeStyle='#1a462c';g.lineWidth=2.2;
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-3,-34,3,-58);g.stroke();
    g.fillStyle=ink;
    function petal(x,y,a,l){
      g.save();g.translate(x,y);g.rotate(a);g.scale(l,l);
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-9,-7,-9,-24,0,-24);
      g.bezierCurveTo(9,-24,8,-6,0,0);g.fill();g.restore()
    }
    for(let i=0;i<4;i++)for(let s of [-1,1])
      petal(i<3?-1:1,-6-13*i-R()*3,s*(1.17-.141*i+.17*R()),.83+.24*R());
    petal(2,-54,.12,.87);g.restore()
  }
  const pixels=()=>new Uint32Array(g.getImageData(0,0,512,512).data.buffer);
  const hues=['#104935','#135137','#247049','#398651','#529558','#16472d','#2d7240'];
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)sprig(64+128*i,111+128*j,1.22,.13*sin(i+5*j),hues[(4*j+i)%7]);
  oakFringe=pixels();
  g.fillStyle='#629654';g.fillRect(0,0,512,512);
  for(let i=0;i<560;i++){
    g.fillStyle=['#86aa56','#447d43','#28623b','#90bb65'][i%4];
    g.globalAlpha=.18;g.beginPath();g.arc(R()*512,R()*512,12+R()*32,0,TAU);g.fill()
  }
  g.globalAlpha=1;
  for(let j=0;j<6;j++)for(let i=0;i<12;i++){
    const x=(i+.5*(j%2)+.32*R())*512/12,y=62+j*70+R()*27;
    const k=.95+R()*.38,a=.95*(R()-.5)+.46*sin(x*.032),ink=hues[floor(R()*7)];
    for(const off of [0,-512,512])sprig(x+off,y,k,a,ink)
  }
  oakLeaves=pixels();
  for(let i=0;i<oakLeaves.length;i++)oakLeaves[i]=blend(oakLeaves[i],color(R()>.5?0xffef99:0x14271c),R()*.085)
}
function oakShape(v,part,far){
  const key='oak'+v+part+far;
  if(templates.has(key))return templates.get(key);
  const uv=[],pt=(x,y,z,u,w)=>{uv.push(u,w);return vertex(x,y,z)};
  // Record the ring layout once. Each near vertex can then converge on
  // its partner on the coarser rings before we drop the extra triangles.
  const layout=[];
  const grid=(cols,rows,extra=0)=>layout.push({start:uv.length/2,cols,rows,extra});
  const link=(last,row,k)=>{
    for(let i=1;i<row.length;i++)quad(last[i-1],last[i],row[i],row[i-1],floor(k(i)))
  };
  const shape=template(key,()=>{
    if(part==='stem'){
      const N=far?14:32;
      grid(N,11);
      let last;
      for(const [y,size] of [[-.015,1.12],[.03,1.07],[.102,.97],[.18,.95],[.237,1.03],
        [.30,.98],[.39,1.07],[.45,1.02],[.497,1.04],[.57,.78],[.64,.445],[.71,.11]]){
        const row=[];
        for(let i=0;i<=N;i++){
          const a=(i/N-.5)*TAU,w=sin(a*7+y*12+v);
          const r=(1/oakScale)*(size+(.057+.078*clip(1-y*11))*w+.041*cos(3*a+y*22));
          row.push(pt(.012*sin(y*17)+r*sin(a),y,r*cos(a)+.008*sin(y*28+v),512*i/N,502-727*y))
        }
        if(last)link(last,row,i=>246+24*sin(i*TAU/N+.7)-24*clip(y*6-2));
        last=row
      }
      return
    }
    // Sweep each bent limb through a sequence of swollen joints. Parallel
    // transport keeps the painted grain following the forks through bends.
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    function bough(path,n,cut=false){
      if(part!=='arms')return;
      let last,U=[1,0,0],s=0;
      const N=far?(cut?6:4):n;
      const at=t=>{
        const i=floor(t),u=t-i;
        const p=j=>path[clip(j,0,path.length-1)];
        return p(i).map((b,j)=>{
          const a=p(i-1)[j],c=p(i+1)[j],d=p(i+2)[j];
          return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
        })
      };
      const count=(path.length-1)*(far?1:3);
      grid(N,count,cut?2:0);
      for(let l=0;l<=count;l++){
        const t=l*(path.length-1)/count,[x,y,z,r]=at(t);
        const before=at(max(0,t-.04)),after=at(min(path.length-1,t+.04));
        const dir=unit(after.slice(0,3).map((q,i)=>q-before[i]));
        if(!l&&abs(dir[0])>.86)U=[0,0,1];
        const V=unit(cross(U,dir));U=cross(dir,V);
        const ring=(radius,push)=>{
          const row=[];
          for(let i=0;i<=N;i++){
            const a=i*TAU/N,d=radius*(1+.064*cos(a*3+2*t));
            const offset=j=>d*(U[j]*sin(a)+V[j]*cos(a))+push*dir[j];
            row.push(pt(x+offset(0),y+offset(1),z+offset(2),i/N*171+v*74,487-1360*s))
          }
          if(last)link(last,row,i=>push>0?push<r*.22?332:80:240+25*cos(i*TAU/N+.3));
          last=row
        };
        s+=.061/(far?1:3);
        ring(r,0);
        if(cut&&l===count){ring(r*.68,.14*r);ring(.001,.24*r)}
      }
    }
    function tuft(x,y,z,w,h,id){
      if(part==='arms')return;
      const phase=id*2.39+v,randLeaf=rand(id*283+122+v);
      const surface=(a,b)=>{
        const c=cos(b),s=sin(b),f=1+.15*sin(3*a+phase+2*s)*c+.125*cos(5*a+3*s)*c;
        return [x+w*f*c*sin(a),y+h*(s+.21*c*sin(3*a+phase)+.2*c*cos(a)),z+w*.91*f*c*cos(a)]
      };
      if(part==='leaves'){
        let prev;
        const N=far?8:13,M=far?5:8;
        grid(N,M);
        for(let j=0;j<=M;j++){
          const b=PI*(j/M-.5),row=[];
          for(let i=0;i<=N;i++)row.push(pt(...surface(i*TAU/N,b),i/N*512,422-366*j/M+14*cos(phase)));
          if(prev)link(prev,row,i=>247+40*sin(b)+11*cos(phase)+13*sin(i*TAU/N));
          prev=row
        }
      }else{
        const sprays=far?10:38;
        grid(1,1,sprays);
        for(let j=0;j<sprays;j++){
          const a=2.4*j+phase,b=1.87*(randLeaf()-.5),p=surface(a,b);
          const len=.1+.041*randLeaf(),q=randLeaf()*PI;
          const normal=[sin(a)*cos(b),sin(b),cos(a)*cos(b)];
          const side=[cos(a)*cos(q)-sin(a)*sin(b)*sin(q),cos(b)*sin(q),-sin(a)*cos(q)-cos(a)*sin(b)*sin(q)];
          const tile=floor(randLeaf()*16);
          const leaf=(u,t)=>pt(...p.map((m,k)=>m+len*(normal[k]*(t-.27)+side[k]*u)),(tile%4+.5+u)*128,(floor(tile/4)+1-t)*128);
          quad(leaf(-.49,.01),leaf(.49,.01),leaf(.49,.99),leaf(-.49,.99),floor(242+28*sin(b)+11*sin(a)))
        }
      }
    }
    // A broad arch with small windows of sky between the main forks.
    const point=(a,r,y,w)=>[sin(a)*r,y,cos(a)*r,w];
    for(let i=0;i<7;i++){
      const a=1.43+i*.81+(i===6 ? .49 : 0)+.084*sin(2*i+v);
      const base=.478+.018*(i%4)+.013*sin(v+i)+(i===6 ? .035 : 0);
      const L=.433+.036*sin(i*3.75+v),Y=.655+.054*sin(i*4.3+v);
      const joint=point(a+.12,.263,base+.070+.022*cos(2*i+v),.024);
      const end=point(a,L,Y,.012);
      bough([point(a,.067,base,.052),point(a-.064,.174,base+.029,.038),joint,
             point(a-.059,.332,base+.089-.024*cos(i*2+v),.019),
             point(a-.09,L-.046,Y-.039,.014),end],9);
      const top=point(a+.37,L*.74,Y+.131,.01);
      bough([joint,point(a+.28,.281,Y+.004,.014),top],7);
      // A few live shoots break up the bare lower forks.
      if(part==='fringe'&&i%2===0){
        grid(1,1,3);
        for(let j=0;j<3;j++){
          const tile=(i+3*j+v)%16,lean=a+1.6*j;
          const leaf=(u,t)=>pt(joint[0]+.109*(sin(lean)*t+cos(lean)*u),
            joint[1]+.104*t,joint[2]+.109*(cos(lean)*t-sin(lean)*u),
            (tile%4+.5+u)*128,(floor(tile/4)+1-t)*128);
          quad(leaf(-.49,.01),leaf(.49,.01),leaf(.49,.99),leaf(-.49,.99),243)
        }
      }
      tuft(...end.slice(0,3),.137+.017*sin(i+v),.096+.007*cos(i+v),i);
      tuft(...top.slice(0,3),.148,.122,i+7)
    }
    for(let i=0;i<3;i++){
      const a=i*TAU/3+.7*v;
      const tip=point(a,.124,.856+.022*sin(a),.009);
      bough([[0,.493,0,.072],point(a-.3,.044,.612,.048),point(a+.37,.091,.721,.024),tip],10);
      tuft(...tip.slice(0,3),.175,.119,i+14)
    }
    for(const [a,y,r] of [[-1.24,.451,.026],[.95,.456,.024],[-.41,.497,.021],[2.62,.45,.026],[1.85,.472,.018]]){
      bough([point(a,.101,y,r*1.46),point(a,.153,y+.015,r*1.1),point(a+.051,.188,y+.034,r*.85)],12,true)
    }
  });
  shape.uv=new Float32Array(uv);
  shape.paint={stem:oakHide,arms:oakGrain,leaves:oakLeaves,fringe:oakFringe}[part];
  shape.layout=layout;
  shape.closed=part!=='fringe';
  return shape
}

// The two meshes have identical paint and forks. Keep the UV seam
// on each ring, and shrink the extra leaf sprays to their own bases.
function oakDetail(near,far,k){
  if(!near.transition){
    const xyz=near.xyz.slice(),uv=near.uv.slice();
    function pair(i,source,j){
      xyz.set(source.xyz.subarray(3*j,3*j+3),3*i);
      uv.set(source.uv.subarray(2*j,2*j+2),2*i)
    }
    near.layout.forEach((g,index)=>{
      const h=far.layout[index];
      if(near.paint===oakFringe){
        for(let i=0;i<4*g.extra;i++){
          if(i<4*h.extra)pair(g.start+i,far,h.start+i);
          else pair(g.start+i,near,g.start+(i&~3))
        }
        return
      }
      for(let y=0;y<=g.rows+g.extra;y++){
        const row=y>g.rows?h.rows+y-g.rows:Math.round(y*h.rows/g.rows);
        for(let x=0;x<=g.cols;x++){
          const col=Math.round(x*h.cols/g.cols);
          pair(g.start+y*(g.cols+1)+x,far,h.start+row*(h.cols+1)+col)
        }
      }
    });
    near.transition={xyz,uv,mesh:{...near,xyz:near.xyz.slice(),uv:near.uv.slice()}}
  }
  const {xyz,uv,mesh}=near.transition;
  for(let i=0;i<xyz.length;i++)mesh.xyz[i]=mix(near.xyz[i],xyz[i],k);
  for(let i=0;i<uv.length;i++)mesh.uv[i]=mix(near.uv[i],uv[i],k);
  return mesh
}
function tree(o,mode=0){
  groveHeight=o.base||0;
  renderTree(o,mode);
  groveHeight=0
}
let groveHeight=0;
function renderTree(o,mode){
  if(o.kind){groveTree(o);return}
  const {x,z,r,h,seed}=o;
  const dx=x-camX,dz=z-camZ,along=-dx*sn-dz*cs,side=dx*cs-dz*sn;
  if(o.spruce){
    if(!firVisible(along,side,max(o.crown,3.68*r+.74),-.48,h)||behindTrunk(o,o.crown,h+.25))return;
    fir(o,along,side,mode);
    return
  }
  const range=sqrt(dx*dx+dz*dz),far=range>=propFar;
  if(!firVisible(along,side,o.crown,-.04*h,1.14*h)||behindTrunk(o,o.crown,h*1.14))return;
  const transition=ease((range-21)/(propFar-21));
  function drawPart(name){
    let shape=oakShape(o.variant,name,far);
    if(!far&&transition>0)shape=oakDetail(shape,oakShape(o.variant,name,true),transition);
    stamp(shape,o,o.a)
  }
  if(firVisible(along,side,o.crown,o.low,1.14*h)){
    if(firVisible(along,side,o.crown,.35*h,1.14*h)){
      drawPart('leaves');drawPart('fringe')
    }
    drawPart('arms')
  }
  if(!firVisible(along,side,r*2.7,-.08,h*.74)||behindTrunk(o,r*2.7,h*.74))return;
  drawPart('stem');
  place(x,o.base||0,z);
  const paint=oakGrain,mist=0;
  if(range<23&&along+r*2.7>0&&abs(side)<r*2.7+max(0,(along+r*2.7)*cp+camY*sp)*W*.5/F){
    for(let i=0;i<7;i++){
      const a=i*TAU/7+seed,dx=sin(a),dz=cos(a),length=rootSpan(seed,i);
      if(!visible({x:o.x+1.39*r*dx,z:o.z+1.39*r*dz},1.06*r,1.61))continue;
      let last;
      // Each buttress sinks into the soil before a running foot can reach
      // it. Only a flat, tapering streak of bark continues past that point.
      const show=1-ease((range-16)/7);
      for(let j=0;j<=10;j++){
        const s=min(1,j/6),tip=max(0,(j-6)/4);
        const span=.79+.55*s+(length-1.34)*tip;
        const off=r*.076*sin(span*7+i)*show,step=r*mix(.73,span,show);
        const x=step*dx+off*dz,z=step*dz-off*dx,b=r*(.311-.174*s-.137*tip);
        const high=r*.696*(1-s)**1.16*(1+.08*sin(i+8*s))*show;
        const row=[];
        for(let l=0;l<=6;l++){
          const ang=l*PI/6,d=cos(ang)*b;
          const p=woodPoint(x+d*dz,high*(sin(ang)-.038),z-d*dx,l*19+seed*13,506-step*47+i*3);
          row.push(p);
          if(l&&j){
            let k=.81+.18*sin(ang);
            woodFace(last[l-1],last[l],p,k,mist,paint);woodFace(last[l-1],p,row[l-1],k,mist,paint)
          }
        }
        last=row
      }
    }
  }
  place()
}
// Curved fronds with paired, rounded blades. Each pair twists toward
// the light. The short pinnae at the very top close into a terminal leaf.
function maidenhair(shady){
  const hues=shady?[0x184637,0x307048,0x336445,0x1d593f,0x47774b]:
    [0x36774c,0x5c9650,0x4a8456,0x7d9b48,0x4d8149];
  for(let k=0;k<5;k++){
    const a=2.4*k,rise=.84+.183*cos(k*8),reach=.59-.31*cos(k*8);
    const dx=sin(a),dz=cos(a),twist=.26+.65*sin(17*k+.78);
    function at(t){
      const u=reach*t*(.26+.74*t),v=.083*sin(PI*t)*(k%2?1:-1);
      return [u*dx+v*dz,rise*(1.71*t-.77*t*t),u*dz-v*dx]
    }
    const stalk=shady?0x758542:0x8c9f49;
    let last=at(0);
    for(let i=1;i<=9;i++){
      const t=i/9,mid=at(t);
      const n=Math.hypot(reach*(.26+1.48*t),rise*(1.71-1.54*t));
      const ct=rise*(1.71-1.54*t)/n,st=reach*(.26+1.48*t)/n;
      tube(last,mid,.022-.009*t,.021-.009*t,stalk,4);
      last=mid;
      if(i<2)continue;
      for(let j of i===9?[0]:[-1,1]){
        const b=twist+.34*t,w=.036*(1.19-.47*t);
        const pigment=tint(hues[k],.89+.13*t+.042*j);
        function pt(u,v){
          const wing=j*(.182-.085*t)*u+v*w*(j?.37:1);
          const along=(j?.046+.03*t:.141)*u-j*v*w;
          const across=wing*cos(b),over=wing*sin(b)+.03*u*(1-u);
          const run=st*along-ct*over;
          return vertex(mid[0]+dx*run+dz*across,mid[1]+ct*along+st*over,
                        mid[2]+dz*run-dx*across)
        }
        let lo=pt(0,0),hi=lo;
        for(const [u,v] of [[.32,.73],[.66,1],[.91,.67],[1,0]]){
          const p=pt(u,v),q=pt(u,-v);
          quad(lo,hi,p,q,pigment);lo=q;hi=p
        }
      }
    }
  }
}
// Small branching sprays of meadowsweet. Flowers are dabs of pigment
// at the projected stem tips, as in the other flexible flower beds.
const lace=[];
function meadowsweet(o){
  bendRig(o);
  const x=o.x,z=o.z,h=foregroundHeight(o),stem=o.gold?0x5c6022:0x21432c;
  const mid=[x+.033*h*sin(o.a),h*.66,z+.071*h*cos(o.a)];
  reed([x,0,z],mid,h*.021,h*.012,stem);
  for(let k=0;k<7;k++){
    const a=o.a+2.4*k,r=(.17+.11*sin(k*2))*h;
    const j=[mid[0]+r*sin(a),h*(1.06-.165*r/.28/h),mid[2]+r*cos(a)];
    reed(mid,j,h*.009,h*.005,stem);
    const [u,v,q]=vertex(...j);
    const s=F*q*h;
    if(q>0&&q<3&&s>8){
      for(let i=0;i<8;i++){
        const d=.022*sqrt(i)*s,b=2.4*i+a;
        const x=u+cos(b)*d,y=v+sin(b)*d*.71;
        const p=max(.59,s*(.02+.003*sin(i+a)));
        dabPetal(x,y,q,p*1.04,p,b,tint(o.gold?0xffc526:0xffffeb,.93+.07*sin(i+b)));
        if(p>1.3)dabPetal(x,y,q,p*.47,p*.43,b,color(o.gold?0x9e6026:0xf9cb48))
      }
    }
    if(k<6){
      const z0=h*(.035+k*.09);
      leaf(x+(mid[0]-x)*z0/(h*.66),z0,z+(mid[2]-z)*z0/(h*.66),a,h*.345,h*.049,stem)
    }
  }
  rig=null
}

function fern(near){
  for(let k=0;k<5;k++){
    const b=k*2.4,dx=sin(b),dz=cos(b),w=.45+.45*abs(sin(k*2.1)),height=1.48-.64*w;
    let last=[0,0,0],n=10;
    const hue=[0x407447,0x456633,0x528242,0x214d38,0x33683d][k];
    for(let i=1;i<=n;i++){
      const s=i/n,x=dx*w*s*s,z=dz*w*s*s,y=height*(s*1.73-.78*s*s);
      const pt=[x,y,z];
      tube(last,pt,.017,.013,0x93a051,3);
      if(i>1)for(let side of [-1,1]){
        const v=side*(.218-.094*s),u=(.05+s*.06);
        const mid=vertex(x,y,z),tip=vertex(x+v*dz+u*dx,y+.086,z-v*dx+u*dz);
        const light=tint(hue,1+.059*side+.12*s);
        if(!near){
          const m=vertex(x+.62*v*dz+(.51*u+.061)*dx,y+.048+.052,z-.62*v*dx+(.51*u+.061)*dz);
          const n=vertex(x+.62*v*dz+(.51*u-.061)*dx,y+.048-.052,z-.62*v*dx+(.51*u-.061)*dz);
          quad(mid,m,tip,n,light);continue
        }
        for(let sign of [-1,1]){
          const m=vertex(x+.62*v*dz+(.51*u+.066*sign)*dx,y+.04+.053*sign,z-.62*v*dx+(.51*u+.066*sign)*dz);
          const q=vertex(x+.91*v*dz+(.91*u+.047*sign)*dx,y+.074+.033*sign,z-.91*v*dx+(.91*u+.047*sign)*dz);
          tri(mid,m,q,light);tri(mid,q,tip,light)
        }
      }
      last=pt
    }
  }
  place()
}
function visible(p,r,h,limit=34){
  h+=p.base||0;
  const dx=p.x-camX,dz=p.z-camZ,d=-dx*sn-dz*cs;
  const far=(d+r)*cp+camY*sp;
  if(d-r>limit||far<.125||abs(dx*cs-dz*sn)>r+W*.5*far/F||(d-r)*sp-camY*cp>cy*far/F)return false;
  return ((d+r)*sp+(h-camY)*cp)*F>=(cy-H)*far
}
// Capture reusable local-space geometry once. A bed of ferns shares one mesh;
// hue, size, azimuth and placement are still independent per plant.
const templates=new Map();
let recording=null;
function template(key,build){
  let shape=templates.get(key);
  if(shape)return shape;
  const coords=[],faces=[],oldEdge=edge;
  recording=faces;
  rig=(x,y,z)=>{coords.push(x,y,z);return coords.length/3-1};
  try{build()}finally{recording=null;rig=null;edge=oldEdge;place()}
  shape={xyz:new Float32Array(coords),faces:new Int32Array(faces),
    screen:Array.from({length:coords.length/3},()=>[0.,0.,0.])};
  templates.set(key,shape);return shape
}
function stamp(shape,o,a=0,ink=2,scale=o.h){
  const {xyz,faces,screen,uv,strips}=shape;
  const dx=o.x-camX,dz=o.z-camZ,side=dx*cs-dz*sn,along=-dx*sn-dz*cs;
  const C=cos(a-viewYaw)*scale,S=sin(a-viewYaw)*scale;
  if(o.flex){
    const c=cos(a)*scale,s=sin(a)*scale;
    for(let i=0,k=0;i<xyz.length;i+=3,k++){
      const x=xyz[i],z=xyz[i+2];
      screen[k]=bentPoint(o,o.x+x*c+z*s,xyz[i+1]*scale,o.z+z*c-x*s)
    }
  }else for(let i=0,k=0;i<xyz.length;i+=3,k++){
    const x=xyz[i],dy=xyz[i+1]*scale+(o.base||0)-camY,z=xyz[i+2];
    const d=along+x*S-z*C,q=1/(d*cp-dy*sp||1e-8),p=screen[k];
    p[0]=W*.5+(side+x*C+z*S)*F*q;p[1]=cy-(d*sp+dy*cp)*F*q;p[2]=q
  }
  edge=ink;
  if(uv){
    const count=uv.length/2;
    for(let i=0;i<count;i++){
      const p=screen[i];
      p[3]=uv[2*i]*p[2];p[4]=uv[2*i+1]*p[2]
    }
  }
  if(shape.paint){
    // Rings and leaf tips follow the textured vertices in the same mesh.
    const count=uv.length/2;
    for(let i=0;i<faces.length;i+=4){
      const a=faces[i],b=faces[i+1],d=faces[i+2],ink=faces[i+3];
      if(a<count){
        // Closed crowns never need their rear surface when viewed from outside.
        if((shape.closed&&along>o.h)||(shape.bark&&a<175&&along>o.r*1.6)){
          const p=screen[a],q=screen[b],r=screen[d];
          if((q[0]-p[0])*(r[1]-p[1])>=(q[1]-p[1])*(r[0]-p[0]))continue
        }
        const shade=o.bush&&o.flex?1-.218*((screen[a][5]||0)+(screen[b][5]||0)+(screen[d][5]||0)):1;
        woodFace(screen[a],screen[b],screen[d],shade*ink/256,0,shape.paint,shape.bark&&a<175?-2:0)
      }
      else if(o.bush&&o.flex){
        const shade=.17*((screen[a][5]||0)+(screen[b][5]||0)+(screen[d][5]||0));
        tri(screen[a],screen[b],screen[d],blend(ink,color(0x152215),shade))
      }else tri(screen[a],screen[b],screen[d],ink)
    }
  }else if(uv){
    for(let i=0,start=0;i<strips.length;i+=5){
      const end=strips[i];
      for(let side=1;side<=2;side++){
        const dye=strips[i+side],offset=strips[i+side+2];
        for(let j=start;j<end-3;j+=3){
          const a=screen[j],b=screen[j+side],c=screen[j+3];
          woodFace(a,b,c,dye,0,firProfiles,offset);
          if(j+6<end)woodFace(b,screen[j+3+side],c,dye,0,firProfiles,offset)
        }
      }
      start=end
    }
  }else for(let i=0;i<faces.length;i+=4){
    tri(screen[faces[i]],screen[faces[i+1]],screen[faces[i+2]],faces[i+3])
  }
  edge=2
}
// Exact small-box occlusion test against already rasterized surfaces. Stop at
// the first uncovered sample. Never infer visibility from just four corners.
function behindTrunk(o,r,h,lo=0){
  h+=o.base||0;lo+=o.base||0;
  const dx=o.x-camX,dz=o.z-camZ,d=-dx*sn-dz*cs,side=dx*cs-dz*sn;
  const near=(d-r)*cp+(camY-h)*sp,far=(d+r)*cp+(camY-lo)*sp;
  if(near<=.125)return false;
  const left=max(0,floor(W*.5+(side-r)*F/(side<r?near:far)));
  const right=min(W-1,ceil(W*.5+(side+r)*F/(side< -r?far:near)));
  const peak=h>camY?d-r:d+r;
  const top=max(0,floor(cy-F*(peak*sp+(h-camY)*cp)/(peak*cp+(camY-h)*sp)));
  const foot=lo>camY?d+r:d-r;
  const bot=min(H-1,ceil(cy-F*(foot*sp+(lo-camY)*cp)/(foot*cp+(camY-lo)*sp)));
  if(right<left||bot<top)return true;
  const bound=1/near;
  if(depth[top*W+left]<=bound||depth[bot*W+right]<=bound)return false;
  for(let y=top;y<=bot;y++)for(let i=y*W+left,end=y*W+right;i<=end;i++)if(depth[i]<=bound)return false;
  return true
}
function mushroom(){
  lathe(0,0,0,[[0,.14],[.54,.083],[.75,.131]],0xffedcd,12);
  lathe(0,.62,0,[[0,0],[0,.47],[.16,.43],[.31,.271],[.354,0]],0xc64c3c,18);
  for(let i=0;i<8;i++){
    let a=i*TAU/8;
    ball(.408*cos(a),.812,.408*sin(a),.052,.047,.051,0xffebda,5)
  }
}
// The crown at a distance has an illustrated profile. A short stack
// of downward brushstrokes hangs from each upturned bow. Coordinates
// are scaled by each tree's actual stem, width, height and ground.
const firStencils=[],crossing=[];
function silhouette(index){
  if(firStencils[index])return firStencils[index];
  const next=rand(1187+index*2359),w=256,h=320;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.lineCap=ctx.lineJoin='round';
  function ink(tone){
    ctx.fillStyle=ctx.strokeStyle='rgb('+tone+','+tone+','+tone+')'
  }
  ink(194);
  const n=10+index%7;
  ctx.beginPath();ctx.moveTo(128,0);ctx.lineTo(107,305);ctx.lineTo(146,305);
  ctx.fill();
  for(let j=0;j<n;j++){
    const t=j/(n-1),y=11+262*t;
    const c=128+1.6*sin(j*1.52+index);
    const length=(17+106*t**.75)*(.94+.053*next());
    const drop=8+16*t+next()*4;
    for(const dir of [-1,1]){
      const x=c+length*dir,tip=y+drop;
      ink(160+floor(70*next()));
      ctx.beginPath();ctx.moveTo(c,y-7);
      ctx.quadraticCurveTo(c+.32*(x-c),tip+5,x,tip-3);
      ctx.quadraticCurveTo(c+.6*(x-c),tip+6,c,tip+10+3*t);
      ctx.closePath();ctx.fill();
      const count=floor(length/5.5);
      for(let b=1;b<count;b++){
        const f=(b+.13*next())/count;
        const u=mix(c,x,f),v=tip-2+4*sin(PI*f);
        ctx.beginPath();ctx.moveTo(u,v-3);
        ctx.quadraticCurveTo(u,v+1,u+dir*(1+3*f),v+(2+3.1*next())*(.87+.28*t));
        ctx.lineWidth=2+1.55*next();ctx.stroke()
      }
    }
  }
  const bytes=ctx.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h),left=[],right=[];
  for(let j=0;j<h;j++){
    let a=w,b=0;
    for(let i=0,k=j*w;i<w;i++,k++){
      if(bytes[4*k+3]<92)continue;
      mask[k]=1+(bytes[4*k]>>5);a=min(a,i);b=i+1
    }
    left.push(a);right.push(b)
  }
  return firStencils[index]={mask,left,right}
}
function lineFir(o,d,side){
  const base=(o.base||0)-camY,top=base+o.h;
  if(d<=2||d*cp-top*sp<=.2){
    if(o.heart){groveHeight=o.base;fir(o,d,side,0);groveHeight=0}
    return
  }
  const a=max(0,ceil(cy-F*(d*sp+top*cp)/(d*cp-top*sp)));
  const b=min(H,ceil(cy-F*(d*sp+(base-.2)*cp)/(d*cp-(base-.2)*sp)));
  if(a>=b)return;
  const stem=o.stem-.72-.14*o.crown,scale=320/(o.h-stem);
  const pattern=silhouette(floor(o.seed*9)%3*7+clip((o.rings||o.whorls.length)-10,0,6));
  const {mask,left,right}=pattern;
  const bark=color(0x392828),needles=treeInk?treeInk+1:5;
  if(!o.shades)o.shades=Int32Array.from({length:10},(_,i)=>tint(o.dye,.65+i*.054));
  const half=o.crown*.986*sqrt(1+(side/d)**2);
  for(let y=a;y<b;y++){
    const t=(cy-y)/F,q=(cp+t*sp)/d,local=(t*cp-sp)/q-base;
    const pp=F*q,centre=W*.5+pp*side;
    const j=floor((o.h-local)*scale);
    if(j>=0&&j<320&&left[j]<right[j]){
      const k=pp*half/128,u=centre-128*k;
      const l=max(0,ceil(u+k*left[j])),r=min(W,ceil(u+k*right[j]));
      let v=(l-u)/k;
      for(let i=y*W+l,end=y*W+r;i<end;i++,v+=1/k){
        if(depth[i]>=q)continue;
        const mark=mask[(j<<8)+floor(v)];
        if(mark){pixels[i]=o.shades[mark];depth[i]=q;mesh[i]=needles}
      }
    }
    if(local>o.stem+.12)continue;
    const r=pp*o.r*(.78+.42*clip(1-local/.62));
    for(let i=y*W+max(0,ceil(centre-r)),end=y*W+min(W,ceil(centre+r));i<end;i++){
      if(depth[i]<q){pixels[i]=bark;depth[i]=q;mesh[i]=treeInk||2}
    }
  }
}
// During the short overlap both drawings are compared against the same
// finished background. Only a fragment in the shared band can change.
let distantLayer;
function joinForest(){
  if(!crossing.length)return;
  if(!distantLayer||distantLayer.paint.length!==W*H)distantLayer={
    paint:new Uint32Array(W*H),depth:new Float32Array(W*H),mesh:new Uint8Array(W*H)};
  const original=pixels,oldDepth=depth,oldMesh=mesh;
  distancePaint.set(pixels);
  pixels=distantLayer.paint;depth=distantLayer.depth;mesh=distantLayer.mesh;
  depth.set(oldDepth);mesh.fill(0);
  for(const o of crossing){
    treeInk=o.tag;
    lineFir(o,o.distZ,o.distX)
  }
  pixels=original;depth=oldDepth;mesh=oldMesh;
  for(const o of crossing){
    treeInk=o.tag;
    groveHeight=o.base;fir(o,o.distZ,o.distX,0);groveHeight=0
  }
  treeInk=0;
  const temp=distantLayer;
  for(let i=0;i<mesh.length;i++){
    const a=mesh[i],b=temp.mesh[i];
    if(a<16&&!b)continue;
    const useNear=a>=16,q=useNear?depth[i]:temp.depth[i];
    const f=(useNear?a:b)&254;
    const k=clip((1/q-9)/68)*144|0;
    const colA=useNear?lerp8(pixels[i],0xffccaf94,k):distancePaint[i];
    const colB=b?lerp8(temp.paint[i],0xffccaf94,k):distancePaint[i];
    pixels[i]=lerp8(colA,colB,(f-16)*256/238|0);
    if(!useNear||b&&f>135)depth[i]=temp.depth[i];
    mesh[i]=3
  }
}

function drawStill(){
  depth.fill(0);mesh.fill(0);edge=2;place();
  treeOrder.sort((a,b)=>(b.x-a.x)*sn+(b.z-a.z)*cs);
  veiled.length=crossing.length=0;
  for(const o of treeOrder){
    // All parts take the same wash from the foot of the tree. Turning or
    // tilting the lens cannot cause an isolated crown to appear in the mist.
    const d=hypot(o.x-camX,o.z-camZ);
    if(d>=treeFar)continue;
    if(o.spruce&&d>27){
      const x=o.x-camX,z=o.z-camZ,along=-x*sn-z*cs,side=x*cs-z*sn;
      if(!firVisible(along,side,o.crown*1.3,o.base-.25,o.base+o.h)||behindTrunk(o,o.crown*1.22,o.h+.1,-.25))continue;
      if(d<34){
        o.distZ=along;o.distX=side;o.tag=16+2*floor(119*ease((d-27)/7));crossing.push(o)
      }else{
        const t=clip((d-treeClear)/(treeFar-treeClear));
        treeInk=t?16+2*min(119,floor(120*t*(1.68-.68*t))):0;
        lineFir(o,along,side)
      }
      continue
    }
    const haze=clip((d-treeClear)/(treeFar-treeClear));
    const strength=min(119,floor(120*haze*(1.68-.68*haze)));
    treeInk=strength?16+2*strength:0;
    const alpha=barkOpacity(o);
    if(alpha>=1)tree(o);
    else{
      if(o.spruce)tree(o,1);
      if(alpha>0)veiled.push(o)
    }
  }
  for(const o of scrub){
    if(!o.flex&&(!visible(o,o.h*.74,o.h*1.08,96)||behindTrunk(o,o.h*.74,o.h*1.08)))continue;
    const d=hypot(o.x-camX,o.z-camZ);
    if(d>96)continue;
    const mist=floor(119*ease((d-62)/34));
    treeInk=mist?16+2*mist:0;
    if(d>19&&!o.flex)stamp(bushShape(o.kind,2),o,o.a);
    else groveTree(o)
  }
  treeInk=0;
  // Wash distant trees into the horizon first. The nearer vegetation must
  // fade into that finished view without punching sky-coloured holes in it.
  landscape();inkEdges(true,true);joinForest();distancePaint.set(pixels);
  place();edge=2;
  drawRefuge();drawMargins();
  if(visible(home,1.8,1.36))hill();
  place();edge=2;
  if(visible(pool,15,3.8,43))riverside();
  for(let o of bells)if(o.flex||visible(o,o.h,1.1*o.h)&&!behindTrunk(o,o.h,1.1*o.h)){
    const near=project(o.x,0,o.z)[2]*F>59;
    const variant=bellVariant(o);
    stamp(template('bell'+variant+near,()=>bluebells(variant,near)),o,o.a,12,foregroundHeight(o))
  }
  for(const o of ferns)if(o.flex||visible(o,o.h*1.1,o.h*1.25)&&!behindTrunk(o,o.h*1.1,o.h*1.25)){
    const near=project(o.x,0,o.z)[2]*o.h*F>61;
    const fan=near&&o.h*project(o.x,0,o.z)[2]*F>92;
    const shade=!!o.ink;
    const shape=fan?template('scroll'+shade,()=>maidenhair(shade)):
      template('fern'+near,()=>fern(near));
    stamp(shape,o,o.a,2,foregroundHeight(o))
  }
  const cap=template('cap',mushroom);
  for(const o of shrooms)if(visible(o,.54*o.h,1.03*o.h)&&!behindTrunk(o,.54*o.h,1.03*o.h))stamp(cap,o);
  const stone=template('stone',()=>ball(0,0,0,1.51,.71,1,0x968156,8));
  for(const o of rocks)if(visible(o,1.56*o.h,.74*o.h)&&!behindTrunk(o,1.56*o.h,.74*o.h))stamp(stone,o);
  for(const o of shrubs)if(o.flex||visible(o,o.h*1.2,o.h)&&!behindTrunk(o,o.h*1.2,o.h))tuft(o);
  for(const o of docks)if(o.flex||visible(o,o.h,o.h)&&!behindTrunk(o,o.h,o.h)){
    const variant=floor(8*o.a/TAU);
    stamp(template('dock'+variant,()=>dock(variant)),o,o.a,2,foregroundHeight(o))
  }
  // Once their sway is subpixel, bake distant blooms with the grass.
  // Never bake flexible stems. Contact can start on a stationary frame.
  closeBeds.length=0;
  for(const o of plants){
    o.spring.cached=!o.flex&&(o.x-camX)**2+(o.z-camZ)**2>=225;
    if(!o.spring.cached)closeBeds.push(o);
    else if(visible(o,o.h*.71,o.h*1.23)&&!behindTrunk(o,o.h*.71,o.h*1.23))flowering(o)
  }
  drawHerbs();
  // Translucent florets need this frame’s meadow under their fringe.
  for(const o of lace)if(o.flex||visible(o,.63*o.h,1.14*o.h))meadowsweet(o);
  for(const o of spires)if(o.flex||visible(o,.63*o.h,1.1*o.h)){bendRig(o);spire(o);rig=null}
}
// Reuse the two scratch images after the distance wash. A translucent stem
// must not write an opaque depth in front of the player. Keep all needles.
const veiled=[];
let glazeBark=0,barkWeight=0,spareZ;
function staticPass(){
  drawStill();inkEdges(true);
  if(!veiled.length)return;
  const z=depth;
  if(!proof||proof.length<W*H)proof=new Uint32Array(W*H);
  if(spareZ?.buffer!==proof.buffer)spareZ=new Float32Array(proof.buffer);
  depth=spareZ;depth.set(z);
  for(let i=veiled.length-1;i>=0;i--){
    const o=veiled[i];
    glazeBark=6+i;barkWeight=Math.round(256*barkOpacity(o));
    tree(o,2)
  }
  glazeBark=0;depth=z;
  for(let i=0;i<mesh.length;i++)if(mesh[i]>=6)mesh[i]=3
}
// The scenery, depth and animated layers always use the same pixel grid.
// A stopped camera reuses its last full-detail background immediately.
const closeBeds=[];
let frozen=null,lastCamera='',stored=false;
// One quiet event on the ride to the pond. A cone falls from the
// overhanging spray. It rolls on the same relief as the feet, and
// stays where it settles until the player has left the wood.
const cones=[[-.72,-21.53,.39,.09],[12.68,6.53,-.42,.51],[-24.62,13,.44,-.7],
  [17.71,-22.73,-.64,.35],[-13.86,-22.49,.74,.19],[1.93,24.27,-.55,-.51]].map(([x,z,u,v])=>
  ({x,z,x0:x,z0:z,u,v,stage:0,age:0,attention:0}));
function nudge(p,x,z){
  const d=hypot(x,z)||1;
  p.dx=x/d*2.52;p.dz=z/d*2.52;p.vy=1.28;
  p.hop=0;p.stage=2;p.attention=t+.93;p.age=0;
  p.heading=atan2(p.dx,p.dz);p.delay=t+.46;
  if(!night)rustle()
}
function pinefall(dt){
  if(inside)return;
  for(const p of cones){
    const dist=hypot(you.x-p.x0,you.z-p.z0);
    if(dist>23){p.stage=0;p.age=0;continue}
    if(!p.stage){
      if(dist>4.5||night||down)continue;
      p.stage=1;p.age=0;p.x=p.x0;p.z=p.z0;
      p.y=elevation(p.x,p.z)+3.36;p.vy=0;p.hop=0;
      p.dx=p.u;p.dz=p.v;p.spin=-.36;p.heading=atan2(p.u,p.v);
      p.delay=t+.82;p.attention=t+2.86
    }
    p.age+=dt;
    if(p.stage===1&&p.age>.77)p.stage=2;
    if(p.stage===1)continue;
    const r=length2(you,p),floorY=elevation(p.x,p.z);
    if(p.stage===3){
      if(!down&&moving&&r<.61&&you.y<.24&&t>p.delay)nudge(p,p.x-you.x,p.z-you.z);
      else continue
    }
    const ground=p.y<floorY+.191&&p.vy<=0;
    if(ground){
      p.dx+=(elevation(p.x-.1,p.z)-elevation(p.x+.1,p.z))*dt*16;
      p.dz+=(elevation(p.x,p.z-.1)-elevation(p.x,p.z+.1))*dt*16;
      const drag=Math.exp(-dt*3.06);
      p.dx*=drag;p.dz*=drag
    }
    const x=p.x+p.dx*dt,z=p.z+p.dz*dt;
    if(hypot(x-p.x0,z-p.z0)>4.12||trees.some(o=>abs(o.x-x)<2.2&&abs(o.z-z)<2.2&&
        (x-o.x)**2+(z-o.z)**2<(o.r*1.41+.22)**2)){
      p.dx*=-.42;p.dz*=-.42
    }else{p.x=x;p.z=z}
    p.vy-=11.85*dt;p.y+=p.vy*dt;
    const floor=elevation(p.x,p.z)+.181;
    const speed=hypot(p.dx,p.dz);
    p.spin+=dt*(ground?speed/.17:3.75);
    if(p.y<=floor){
      p.y=floor;
      if(p.vy<-.87){
        if(!p.hop&&p.vy< -4&&dist<5&&!night)rustle();
        p.hop++;p.vy*=-.347
      }else p.vy=0;
      if(!p.vy&&(speed<.085||p.age>3.32)){
        p.stage=3;p.dx=p.dz=0;p.delay=t+.25
      }
    }
  }
}
function coneTouch(u,v){
  if(inside||down||act)return false;
  for(const p of cones){
    if(p.stage!==3||length2(p,you)>5.2)continue;
    const [x,y,q]=worldPoint(p.x,p.y,p.z);
    if(q>0&&hypot(u-x,v-y)<max(fidelity*15,.31*F*q)&&depth[floor(y)*W+floor(x)]<=q+q*q*.43){
      nudge(p,p.x-you.x,p.z-you.z);return true
    }
  }
  return false
}
function drawCones(){
  for(const p of cones){
    if(!p.stage||!visible(p,.56,p.y+.67,21))continue;
    const height=p.y-elevation(p.x,p.z);
    const scale=1-ease((length2(p,you)-15)/6);
    if(!scale)continue;
    shade(p.x,p.z,.32,.223,.48*scale*ease((1.75-height)/1.52));
    place(p.x,p.y,p.z,p.heading,scale);edge=2;
    const tip=p.stage===1?.05:(1.56-.92*ease((height-.2)/2.9)+.09*sin(p.spin));
    const a=sin(tip),c=cos(tip);
    const at=(s,r,theta)=>{
      const u=s*.602-.29,v=r*sin(theta+p.spin);
      return [u*a-v*c,u*c+v*a,r*cos(theta+p.spin)]
    };
    tube(at(1,0,0),at(1.13,0,0),.035,.021,0x542a1c,5);
    tube(at(.19,0,0),at(.91,0,0),.082,.114,0x462122,8);
    for(let i=0;i<8;i++){
      const s=.105+.116*i,rad=.17*sqrt(1-((s-.57)/.56)**2);
      for(let j=0;j<7;j++){
        const angle=(j+.5*(i%2))*TAU/7;
        const top=vertex(...at(s+.085,.62*rad,angle)),low=vertex(...at(s-.105,.96*rad,angle));
        const l=vertex(...at(s-.014,rad,angle-.51)),r=vertex(...at(s-.014,rad,angle+.51));
        const col=tint(i%2?0xa45728:0xbb6531,.84+.11*sin(j*8+i*12)+.13*sin(angle+p.spin));
        quad(top,l,low,r,col);
        const mid=vertex(...at(s-.051,1.035*rad,angle));
        tri(l,mid,r,blend(col,color(0xf7cb7d),.47));
        tri(l,low,mid,color(0x592920));tri(r,mid,low,color(0x71351c))
      }
    }
    place()
  }
}
function drawField(){
  const view=[W,H,F,camX,camY,camZ,viewYaw,sp,reach,cy].join(',');
  if(stored&&view===lastCamera){
    pixels.set(frozen.paint);depth.set(frozen.depth);mesh.set(frozen.mesh)
  }else{
    staticPass();soften(true);
    if(!frozen||frozen.paint.length!==pixels.length){
      frozen={paint:pixels.slice(),depth:depth.slice(),mesh:mesh.slice()}
    }else{
      frozen.paint.set(pixels);frozen.depth.set(depth);frozen.mesh.set(mesh)
    }
    stored=true;lastCamera=view
  }
  edge=2;place();
  mate.base=elevation(mate.x,mate.z);
  drawCones();waves();shade(you.x,you.z,.57,.45,.32);shade(mate.x,mate.z,.615,.496);
  if(act!=='pour')shade(pot.x,pot.z,.42,.34,.35);
  if(movingHerbs.length)drawHerbs(true);
  for(let o of closeBeds)if(o.flex||visible(o,o.h*.71,o.h*1.23)&&!behindTrunk(o,o.h*.71,o.h*1.23)){
    flowering(o)
  }
  edge=1;
  if(act!=='pour'&&visible(pot,1.3,1.1)){place(pot.x,0,pot.z,-1.1);can(0,0,0,1.05);place()}
  edge=2;
  const growth=gardenGrowth();
  for(const o of garden)flowering(o,growth);
  if(visible(fruit,1.4,1.3)){
    bendRig(fruit);
    for(let i=0;i<8;i++){
      const a=i*2.4;
      leaf(fruit.x,0,fruit.z,a,.95,.18,leaves[i%4]);
      if(i%2===0){edge=1;berry(fruit.x+.53*cos(a),.26,fruit.z+.53*sin(a),1.16);edge=2}
    }
  }
  rig=null;edge=1;
  if(act==='pour'&&elapsed>.34&&elapsed<2.1){
    for(let i=0;i<15;i++){
      const a=(i*.123+t*1.73)%1;
      ball(you.x+sin(you.a)*(1.29+a*.85)+.14*sin(i),(.918+.017*sin(t*5))*(1-a*a),you.z+cos(you.a)*(1.29+a*.85)+.13*cos(i),.019,.046,.021,0x8dc7e7,5)
    }
  }
  edge=2;place();
  const crumbs=[0x865130,0xac673c,0x71442b];
  for(let o of trail){
    if(waterLevel(o)>.02)continue;
    const s=clip((1.8-t+o.t)*1.6);
    ball(o.x,elevation(o.x,o.z)+.003,o.z,.22*s,.091*s,.22*s,crumbs[0],6)
  }
  if(buried>.01&&waterLevel(you)<.02){
    for(let i=0;i<13;i++){
      const a=i*2.412,r=.32*abs(sin(i+1));
      ball(you.x+cos(a)*r,elevation(you.x,you.z)+.05+(.28-r*.6+.046*cos(i+13*t))*buried,you.z+sin(a)*r,.176*buried,.14*buried,.154*buried,crumbs[i%3],7)
    }
  }
  drawLeafShelter();drawHomeBell();
  if(visible(mate,1.12,hedgehogHeight+.16))companion();
  model();reflectedMole();
  const flyP=project(butterfly.x,butterfly.y,butterfly.z);
  if(flyP[2]>1/(propFar+1)&&flyP[2]<1.16&&!night)winged();
  inkEdges();
  finish()
}

const keys=new Set(),trail=[],touches=new Map();
const targets=[{p:home,id:'home',h:1,r:1.55},{p:pot,id:'pot',h:.57,r:.62},{p:patch,id:'pot',h:.48,r:.8},{p:fruit,id:'fruit',h:.43,r:.86},{p:mate,id:'mate',h:.94,r:.69},{p:butterfly,id:'fly',h:0,r:.37}];
let goal=null,hover='',lastInput=0,show=false,stick=null,look=null,oldView=null,moving=false,step=0,exitTime=0,fade=0;
Object.assign(mate,{phase:0,walk:0,waveSide:1,stop:1,lead:0,near:0,up:0});
const length2=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const angle=(a,b)=>atan2(b.x-a.x,b.z-a.z);
const rotate=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k;
function begin(id){
  if(act)return;
  elapsed=0;act=id;goal=null;
  if(id==='pour'){you.a=angle(you,patch);splash()}
  if(id==='pick'){you.a=angle(you,fruit);rustle()}
  if(id==='give'){you.a=angle(you,mate);chirp()}
  // Pick the far hand once so an orbit never switches arms mid-wave.
  if(id==='hi')mate.waveSide=sin(angle(mate,you)-viewYaw)>0?1:-1;
  if(id==='hi'||id==='fly')chirp();
  if(id==='home'||id==='exit'){rustle();down=false}
}
function select(id){
  if(act)return;
  if(inside){
    if(id==='sleep'){night=!night;begin('sleep')}
    else begin('exit');
    return
  }
  if(id==='self'){begin(carry?'eat':'hi');return}
  if(id==='fly'){begin('fly');return}
  if(id==='bell'){touchHomeBell();return}
  const o=targets.find(a=>a.id===id);
  if(!o)return;
  down=false;limit(you);
  const target=id==='pot'?{x:pot.x-.68,z:pot.z+.2}:o.p;
  goal={p:target,id,stop:id==='home'?1.67:id==='mate'?1.43:id==='pot'?.09:1.01}
}
function returnToClearing(){
  if(!ready||inside||act)return;
  notifyInput();down=false;limit(you);
  goal={p:{x:0,z:1.55},stop:.14,id:'return'}
}
function use(){
  if(inside){select('exit');return}
  if(canTouchHomeBell()){touchHomeBell();return}
  let choice='self',best=1.37;
  for(let o of targets){
    if(o.id==='fly')continue;
    let d=length2(you,o.p)-o.r;
    if(d<best){best=d;choice=o.id}
  }
  select(choice)
}
function arrive(id){
  goal=null;
  if(id==='return'){
    // Relax back to the original view. Looking or moving interrupts it immediately.
    const delta=rotate(yaw,0,1)-yaw;
    recenter={from:yaw,delta,pitch,dist,time:0,duration:.64+.21*abs(delta),home:true,start:you.a}
  }
  else if(id==='pot')begin('pour');
  else if(id==='home')begin('home');
  else if(id==='mate')begin(carry?'give':'hi');
  else if(id==='fruit')begin(carry?'eat':'pick')
}
function jump(){
  if(!act&&!down&&you.y<.01&&buried<.15){vy=5.1;hop()}
}
function transition(){
  cancelOrbit();
  clearBoom();
  inside=!inside;goal=null;act='';elapsed=0;buried=0;down=false;
  exitTime=t;
  if(inside){
    oldView={...you,yaw,pitch,dist};
    Object.assign(you,{x:0,z:.7,y:0,a:.03});
    yaw=0;pitch=.21;dist=5.35
  }else{
    yaw=oldView.yaw;pitch=oldView.pitch;dist=oldView.dist;
    Object.assign(you,{x:oldView.x,z:oldView.z,a:angle(home,oldView),y:.58});vy=.82
  }
}
function timing(dt){
  const was=elapsed;elapsed+=dt;
  const at=v=>was<v&&elapsed>=v;
  if(act==='pour'&&at(.72))wet=t;
  if(act==='pick'&&at(.42)){carry=true;chirp()}
  if(act==='eat'&&at(.4)){carry=false;rustle()}
  if(act==='give'&&at(.4)){carry=false;eaten=t;following=true;rustle()}
  if(act==='home'||act==='exit'){
    fade=clip(elapsed/.7);
    if(elapsed>=.7)transition();
    return
  }
  if(elapsed>=({hi:1.48,pour:2.4,pick:.77,eat:.89,give:1.68,fly:2.34,sleep:1.37})[act])act=''
}
const obstacles=[],nodes=[],friendGap=1.19;
function rim(o,list,count){
  for(let j=0;j<count;j++){
    const a=TAU*j/count,x=o.x+(o.r+.13)*sin(a),z=o.z+(o.r+.13)*cos(a);
    if(hypot(x,z)<bounds-.04&&obstacles.every(b=>b.bush||(x-b.x)**2+(z-b.z)**2>(b.r+.01)**2))list.push({x,z})
  }
}
function paths(){
  obstacles.push({...home,r:1.55});
  for(const o of trees){
    const r=!o.kind&&!o.spruce?o.r*1.5+.54:o.r*1.22+.43;
    if(hypot(o.x,o.z)<bounds+r)obstacles.push({x:o.x,z:o.z,r})
  }
  for(const o of shrooms)obstacles.push({x:o.x,z:o.z,r:.55+.47*o.h,cap:true});
  // Hedgehog and tunnel clearance. Myyrä parts the branches above ground.
  for(const o of scrub){
    o.r=.59*o.h+.46;
    if(hypot(o.x,o.z)<bounds+o.r)obstacles.push(o)
  }
  for(const o of obstacles)rim(o,nodes,o.cap?10:o.bush?12:18);
  indexBlocks();
  indexPaths();
  mate.r=friendGap
}
// The input loop integrates at most 1/60 s per step. Slide on contact,
// including when a cap shares a boundary with a tree or another cap.
function limit(p,fromX,fromZ,throughBrush=p===you&&!down){
  if(inside){
    p.x=clip(p.x,-2.36,2.36);p.z=clip(p.z,-.26,1.56);return
  }
  const digging=down&&p===you;
  const skip=o=>throughBrush&&o.bush||digging&&!o.cap&&!o.bush&&o!==mate||o===obstacles[0]&&p===you&&p.y>.85;
  const count=obstacles.length+(p===mate?0:1);
  const x=p.x,z=p.z;
  for(let n=0;n<12;n++){
    let corrected=false;
    const l=hypot(p.x,p.z);
    if(l>bounds+1e-8){p.x*=bounds/l;p.z*=bounds/l;corrected=true}
    for(let i=0;i<count;i++){
      const o=obstacles[i]||mate;
      if(skip(o))continue;
      const dx=p.x-o.x,dz=p.z-o.z,d2=dx*dx+dz*dz;
      if(d2>=o.r*o.r-1e-8)continue;
      const f=o.r/sqrt(d2||1);
      p.x=o.x+(d2?dx*f:o.r);p.z=o.z+dz*f;
      corrected=true
    }
    if(!corrected)return
  }
  // At a tight cusp keep the previous legal step. For a fresh click or
  // resurfacing, search outwards for the nearest free direction.
  if(fromX!==undefined&&legal(fromX,fromZ)){p.x=fromX;p.z=fromZ;return}
  function legal(x,z){
    if(x*x+z*z>bounds*bounds+1e-6)return false;
    for(let i=0;i<count;i++){
      const o=obstacles[i]||mate;
      if(skip(o))continue;
      if((x-o.x)**2+(z-o.z)**2<o.r*o.r-1e-7)return false
    }
    return true
  }
  for(let r=.02;r<9;r*=1.32)for(let k=0;k<48;k++){
    const u=x+r*sin(TAU*k/48),v=z+r*cos(TAU*k/48);
    if(legal(u,v)){p.x=u;p.z=v;return}
  }
}
// Most path queries join nearby waypoints. Index every tile touched by
// a solid's footprint, including tiles across the edge of the meadow.
const blocks=new Map(),tile=6;
function indexBlocks(){
  for(const o of obstacles){
    for(let i=floor((o.x-o.r)/tile);i<=floor((o.x+o.r)/tile);i++)
      for(let j=floor((o.z-o.r)/tile);j<=floor((o.z+o.r)/tile);j++){
        const key=i+64*j;
        if(!blocks.has(key))blocks.set(key,[]);
        blocks.get(key).push(o)
      }
  }
}
function clearPath(a,b,skipHome,avoidFriend=false,throughBrush=false){
  const u=b.x-a.x,v=b.z-a.z,d=u*u+v*v||1;
  function hit(o){
    const x=o.x-a.x,z=o.z-a.z,t=clip((u*x+v*z)/d);
    return (x-u*t)**2+(z-v*t)**2<(o.r-.003)**2
  }
  if(avoidFriend&&hit(mate))return false;
  const x0=floor(min(a.x,b.x)/tile),x1=floor(max(a.x,b.x)/tile);
  const z0=floor(min(a.z,b.z)/tile),z1=floor(max(a.z,b.z)/tile);
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
    const group=blocks.get(i+64*j);
    if(group)for(const o of group)if(!(throughBrush&&o.bush)&&!(skipHome&&o===obstacles[0])&&hit(o))return false
  }
  return true
}
// Neighbouring rim samples handle tight gaps. A sparse lattice bridges long
// stretches of meadow, so a return walk need not test every pair of trees.
const lanes=new Map(),cellSize=4.8;
function indexPaths(){
  const step=cellSize/2,n=floor(bounds/step);
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
    const x=i*step,z=j*step;
    if(hypot(x,z)<bounds-.04&&obstacles.every(o=>o.bush||(o.x-x)**2+(o.z-z)**2>(o.r+.13)**2))nodes.push({x,z})
  }
  nodes.forEach(({x,z},i)=>{
    const k=floor(x/cellSize)+64*floor(z/cellSize);
    if(!lanes.has(k))lanes.set(k,[]);
    lanes.get(k).push(i)
  })
}
function plan(start,end){
  const toHouse=end===home,avoid=start===you&&end!==mate;
  if(clearPath(start,end,toHouse,avoid,start===you))return [];
  if(avoid&&length2(end,mate)<friendGap-.003)return [];
  const all=nodes.slice(),n=all.length;
  if(avoid)rim(mate,all,16);
  const last=all.push(start)-1,cost=new Float64Array(last+1).fill(Infinity);
  const prev=new Int32Array(last+1),open=[],closed=new Uint8Array(last+1);
  function push(i,f){
    let k=open.length;
    while(k){
      const p=(k-1)>>1;
      if(open[p].f<=f)break;
      open[k]=open[p];k=p
    }
    open[k]={i,f}
  }
  function pop(){
    const i=open[0].i,v=open.pop();
    if(open.length){
      let k=0;
      while(2*k+1<open.length){
        let j=2*k+1;
        if(j+1<open.length&&open[j+1].f<open[j].f)j++;
        if(open[j].f>=v.f)break;
        open[k]=open[j];k=j
      }
      open[k]=v
    }
    return i
  }
  cost[last]=0;push(last,0);
  while(open.length){
    const u=pop();
    if(closed[u])continue;
    closed[u]=1;
    const a=all[u];
    if(clearPath(a,end,toHouse,avoid,start===you)){
      // Remove intermediate points whenever a straight stride is safe.
      const route=[];
      let target=end;
      for(let i=u;i!==last;i=prev[i]){
        if(!clearPath(all[prev[i]],target,toHouse,avoid,start===you)){
          target=all[i];route.unshift(target)
        }
      }
      return route
    }
    const cx=floor(a.x/cellSize),cz=floor(a.z/cellSize);
    function relax(v){
      if(closed[v])return;
      const b=all[v],sq=(a.x-b.x)**2+(a.z-b.z)**2;
      if(sq>cellSize*cellSize)return;
      const d=cost[u]+sqrt(sq);
      if(d>=cost[v]||!clearPath(a,b,toHouse,avoid,start===you))return;
      cost[v]=d;prev[v]=u;push(v,d+length2(b,end))
    }
    for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){
      const group=lanes.get(i+64*j);
      if(group)for(const v of group)relax(v)
    }
    for(let v=n;v<last;v++)relax(v)
  }
  return []
}
function nextPoint(route,p,dest){
  while(route.length&&(length2(p,route[0])<.083||clearPath(p,route[1]||dest,dest===home,p===you&&dest!==mate,p===you)))route.shift();
  return route[0]||dest
}
// Inputs carry the unconsumed distance, so the final angle is independent of
// the number of pointer events, refresh rate and the sign of a wrap at pi.
let orbitRate=0,panTail=0,pitchTail=0,zoomGoal=null,recenter=null;
function cancelOrbit(){
  recenter=null;orbitRate=panTail=pitchTail=0;zoomGoal=null
}
function advanceCamera(dt,turn){
  if(turn||recenter?.home&&(stick||keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyD')||keys.has('KeyA')||
       keys.has('ArrowUp')||keys.has('ArrowDown')||keys.has('ArrowLeft')||keys.has('ArrowRight')||goal||act))recenter=null;
  if(recenter){
    const c=recenter;
    const span=c.duration||.46;
    c.time=min(span,c.time+dt);
    const u=c.time/span,s=u*u*(3-2*u);
    if(c.home)you.a=rotate(c.start,-.59,ease(min(1,u*1.5)));
    yaw=c.from+c.delta*s;pitch=mix(c.pitch,.09,s);dist=mix(c.dist,6.18,s);
    if(u>=1)recenter=null;
    return
  }
  if(turn||orbitRate){
    const goal=1.95*turn,old=orbitRate,decay=Math.exp(-dt*17);
    orbitRate=goal+(old-goal)*decay;
    yaw+=goal*dt+(old-goal)*(1-decay)/17;
    if(!turn&&abs(orbitRate)<.01){yaw+=orbitRate/17;orbitRate=0}
  }
  if(panTail||pitchTail){
    const old=panTail,v=pitchTail,k=Math.exp(-dt*38);
    panTail*=k;pitchTail*=k;
    if(abs(panTail)+abs(pitchTail)<.00025)panTail=pitchTail=0;
    yaw+=old-panTail;pitch=clip(pitch+v-pitchTail,.046,.74)
  }
  if(zoomGoal!==null){
    dist=mix(dist,zoomGoal,1-Math.exp(-dt*18));
    if(abs(dist-zoomGoal)<.0015){dist=zoomGoal;zoomGoal=null}
  }
}
// A companion resting on the watering spot or return point must leave
// room for the action. Pick a clear side once, without chasing the player
// back across the destination. The normal stride animates the sidestep.
function makeRoom(dest){
  const u=you.x-dest.x,v=you.z-dest.z,l=u*u+v*v||1;
  let best=Infinity,spot=null;
  for(let i=0;i<24;i++){
    const a=TAU*i/24,x=1.62*sin(a),z=1.62*cos(a),k=clip((x*u+z*v)/l);
    const q={x:dest.x+x,z:dest.z+z};
    if(hypot(q.x,q.z)>bounds-.05||hypot(x-u*k,z-v*k)<1.38||!clearPath(mate,q))continue;
    const dx=q.x-mate.x,dz=q.z-mate.z;
    if(dx*(you.x-mate.x)+dz*(you.z-mate.z)>0)continue;
    const score=length2(q,mate)+.4*abs(x*u+z*v)/sqrt(l);
    if(score<best){best=score;spot=q}
  }
  return spot
}
// Use the nearest painted surface, not the larger navigation footprint.
// Overlapping lobes act as a single thicket. Stopping holds the pose,
// reversing starts the outward sweep at the current depth.
function feelBranches(dt){
  const b=brush,s=sin(you.a),c=cos(you.a);
  let gap=Infinity,face=0,duck=0,blocked=false;
  if(!inside)for(const o of scrub){
    const x=o.x-you.x,z=o.z-you.z;
    if(abs(x)>o.r+2||abs(z)>o.r+2)continue;
    const d=hypot(x,z),g=d-.523*o.h;
    if(d<o.r+.002)blocked=true;
    duck=max(duck,ease((1.17-g)/1.31)*ease((o.h-.60)/1.12));
    if(g<gap){gap=g;face=(x*s+z*c)/max(.01,d)}
  }
  b.blocked=blocked;b.gap=gap;
  const ground=down||inside?0:(1-ease(you.y/.62))*(1-buried);
  const inward=ease(.5+.65*face),outward=1-inward;
  const close=ease((1.44-gap)/.93),touch=ease((.68-gap)/.79);
  const free=ground*(act?0:1);
  const follow=(key,value,rate)=>{b[key]=mix(b[key],value,1-Math.exp(-dt*rate))};
  follow('duck',free*duck,16);
  follow('hands',free*close*(carry?0:1)*(inward+outward*ease((.86-gap)/.93))*ease((1.1-gap+.34*abs(face))/.8),20);
  follow('spread',inward*touch+outward*ease((gap+1.02)/1.07),15);
  follow('peek',free*outward*pulse(gap,-.85,-.22,.05,.79),17);
  b.slow=ground*ease((1.58-gap)/1.07);
  // The head is already well ahead of the feet on the outward step.
  // Leave time for the face to emerge before the arms swing clear.
  follow('emerging',outward*pulse(gap,-1.96,-1.25,-.64,.18),12);
  b.s=s;b.c=c;
  if(gap>.84||gap< -1.24||!ground)b.touch=false;
  if(!b.touch&&ground>.7&&gap<.54&&gap> -1.09&&moving){
    if(t>b.soundAt){rustle();b.soundAt=t+.65}
    b.touch=true
  }
}
let followRoute=[],plannedAt=-1;
function update(dt){
  const prevX=you.x,prevZ=you.z;
  t+=dt;
  if(act)timing(dt);else fade=max(0,fade-dt*2.15);
  dim=mix(dim,night?1:0,1-Math.exp(-dt*2));
  forestAudio();
  const K=(...names)=>names.some(key=>keys.has(key))?1:0;
  let sx=K('ArrowRight','KeyD')-K('ArrowLeft','KeyA'),sz=K('ArrowDown','KeyS')-K('ArrowUp','KeyW');
  if(stick){sx+=stick.dx;sz+=stick.dy}
  if(!inside)advanceCamera(dt,K('KeyQ')-K('KeyR'));
  if(hypot(sx,sz)>.06)goal=null;
  const rate=down?4.7:inside?1.95:K('ShiftLeft','ShiftRight')?5.25:3.16;
  // A held direction carries through a manual camera orbit. A fresh
  // input always uses the new view, even when starting inside a bush.
  if(brush.course){
    const q=brush.course;
    if(brush.gap>1.26)q.yaw+=yaw-q.last;
    q.last=yaw;
    if(hypot(sx,sz)<=.06||sx*q.x+sz*q.z<.96*hypot(sx,sz))brush.course=null
  }else if(brush.gap<.68&&!down&&hypot(sx,sz)>.06){
    const l=hypot(sx,sz);brush.course={x:sx/l,z:sz/l,yaw,last:yaw}
  }
  const course=brush.course?.yaw??yaw;
  let dx=cos(course)*sx+sin(course)*sz,dz=-sin(course)*sx+cos(course)*sz;
  if(goal&&!act){
    const l=length2(you,goal.p);
    if(l<goal.stop+.06){arrive(goal.id)}
    else {
      if(!goal.route||following&&t-goal.planned>.34&&!inside&&!down&&
         !clearPath(you,goal.route[0]||goal.p,goal.p===home,goal.p!==mate,true)){
        goal.planned=t;goal.route=inside||down?[]:plan(you,goal.p)
      }
      const wp=nextPoint(goal.route,you,goal.p),a=angle(you,wp);
      dx=sin(a);dz=cos(a)
    }
  }
  const pace=mix(1.54+1.16*ease((-brush.gap-.38)/.94),1.25,brush.emerging);
  const len=hypot(dx,dz),speed=mix(rate,min(rate,pace),brush.slow)*min(1,len);
  moving=len>.06&&!act;
  if(moving){
    you.a=rotate(you.a,atan2(dx,dz),1-Math.exp(-dt*18));
    you.x+=speed*dt*dx/len;you.z+=speed*dt*dz/len;limit(you,prevX,prevZ);
    const stride=hypot(you.x-prevX,you.z-prevZ);
    moving=stride>.0001;
    travel+=stride;
    if(goal){
      let d=length2(you,goal.route?.[0]||goal.p);
      if(goal.wp!==goal.route?.[0]){goal.wp=goal.route?.[0];goal.best=Infinity}
      if(!goal.best||d<goal.best-.08){goal.best=d;goal.last=t}
      else if(t-goal.last>1.3)goal=null
    }
    if(travel>step){step=travel+.54;if(you.y<.16&&!down)stir(you.x,you.z)}
    if(down&&(!trail.length||length2(you,trail[trail.length-1])>.18)){
      stir(you.x,you.z);
      trail.push({...you,t})
    }
  }
  if(act==='pour'||act==='pick'||act==='give'){
    const rel=atan2(sin(you.a-yaw),cos(you.a-yaw));
    if(abs(rel)>1.10&&!look&&!recenter&&!panTail&&!orbitRate&&!keys.has('KeyQ')&&!keys.has('KeyR'))yaw+=Math.sign(rel)*(abs(rel)-.98)*(1-Math.exp(-dt*3.1))
  }
  if(act==='hi')you.a=rotate(you.a,yaw+boom.side+boom.lag,dt*6);
  const watchGarden=act==='pour'||(!act&&!goal&&!moving&&wet>=0&&t-wet<4.2&&length2(you,pot)<1.25);
  gardenView=dampView(gardenView,watchGarden?1:0,6.1,2.77,dt);
  move=mix(move,moving?1:0,1-Math.exp(-dt*21));
  vy-=dt*11;you.y+=vy*dt;
  if(you.y<0){if(vy< -2)stir(you.x,you.z,1.65);you.y=0;vy=0}
  feelBranches(dt);
  perform(dt,hypot(you.x-prevX,you.z-prevZ));
  buried=clip(buried+(down?1:-1)*dt*3.4);
  while(trail.length&&t-trail[0].t>1.8)trail.shift();
  while(ripples.length&&t-ripples[0].t>1.72)ripples.shift();
  if(inside)return;
  if(!down&&you.y<.03)limit(you);
  advanceBoom(dt,(you.x-prevX)/dt,(you.z-prevZ)/dt);
  const d=length2(you,mate);
  const mx=mate.x,mz=mate.z;
  let heading=following||d<5||act==='hi'?angle(mate,you):-2.35;
  if(following&&goal?.id!=='mate'&&!act&&!down){
    if(goal&&!goal.aside&&length2(mate,goal.p)<friendGap+.09)goal.aside=makeRoom(goal.p);
    let next;
    if(goal?.aside){
      if(length2(mate,goal.aside)>.044)next=goal.aside;
      plannedAt=-1
    }else if(brush.blocked){plannedAt=-1}
    else if(d>2.33){
      if(t-plannedAt>.37){followRoute=plan(mate,you);plannedAt=t}
      next=nextPoint(followRoute,mate,you)
    }
    if(next){
      heading=angle(mate,next);
      const step=min(dt*2.71,length2(mate,next));
      mate.x+=sin(heading)*step;mate.z+=cos(heading)*step;limit(mate,mx,mz);
      if(length2(you,mate)<friendGap){mate.x=mx;mate.z=mz}
      if(floor(t*4)!==floor((t-dt)*4))stir(mate.x,mate.z)
    }
  }
  const stride=hypot(mate.x-mx,mate.z-mz),walking=stride>.0001;
  mate.phase=(mate.phase+stride/friendStride)%1;
  mate.stop=walking?0:mate.stop+dt;
  const approach=(a,b,rate)=>mix(a,b,1-Math.exp(-dt*rate));
  mate.walk=approach(mate.walk,walking?1:0,walking?19:14);
  mate.a=rotate(mate.a,heading,1-Math.exp(-dt*(walking||act==='give'?12:4)));
  mate.lead=approach(mate.lead,sin(heading-mate.a),10);
  mate.near=approach(mate.near,ease((4.6-d)/2),8);
  mate.up=approach(mate.up,mate.near*ease(you.y/.93),9);
  sway(dt,prevX,prevZ,mx,mz);
  const near=act==='fly'?clip((2.3-elapsed)*2):0;
  pinefall(dt);updateRefuge(dt);updateHomeBell(dt,near)
}
// Keep the tap halo and hints within the same depth range as the object.
function targetPoint(item){
  if(item.id==='fly'&&night||item.id==='mate'&&friendOpacity()<.54)return null;
  const p=project(item.p.x,(item.p.y||0)+item.h,item.p.z);
  if(p[2]<=1/propFar||p[2]>(item.id==='fly'?1.16:1.4))return null;
  // Do not offer a hint or steal a ground tap from behind a ridge.
  if(!inside&&groundDepth(p[0],p[1],1/p[2]-item.r-.12)<Infinity)return null;
  return p
}
function targetAt(u,v){
  // When the actors overlap, honour the cel visible under the pointer.
  if(!inside&&u>=0&&u<W&&v>=0&&v<H){
    const id=mesh[floor(v)*W+floor(u)];
    if(id===8)return 'mate';
    if(id===4)return 'self';
    if(homeBellTap(u,v))return 'bell'
  }
  let target=null,best=1e5;
  for(const item of [...targets,{p:you,id:'self',h:.88,r:.66}]){
    // A hidden mole must not steal a tap intended for the path beyond it.
    if(item.id==='self'&&brush.gap<.46)continue;
    const p=targetPoint(item);
    if(!p)continue;
    const k=F*p[2];
    // The entrance is near the top of a wide, low mound. Its former
    // circular hit area intercepted taps on the hillside behind it.
    if(item.id==='home'&&v<p[1]-max(17,k*(.29+sp*.8)))continue;
    const dy=(item.id==='self'||item.id==='mate')?.65:1;
    const d=hypot(u-p[0],(v-p[1])*dy);
    if(d<max(25*fidelity,k*item.r)&&d<best){target=item.id;best=d}
  }
  return target
}
function insideFrame(){
  const s=max(H/941,W/1672),w=1672*s,h=941*s;
  c.drawImage(room,(W-w)*.5,(H-h)*.68,w,h);
  const img=c.getImageData(0,0,W,H);
  pixels.set(new Uint32Array(img.data.buffer));depth.fill(0);mesh.fill(0);
  shade(you.x,you.z,.52,.45,.26);
  model();inkEdges();finish()
}
function ellipse(x,y,w,h,fill,stroke){
  c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=2;c.strokeStyle=stroke;c.stroke()}
}
function draw(){
  viewpoint(inside?{x:you.x*clip(1-W/H*.51),z:.61}:you);
  if(inside)insideFrame();else drawField();
  if(dim>.01){
    c.fillStyle='rgba(25,27,84,'+dim*(inside?.29:.46)+')';c.fillRect(0,0,W,H);
    if(!inside)for(let i=0;i<220+.284*(bounds**2-625);i++){
      const radius=i<80?9:i<220?10+(i*7.37)%16:sqrt(625+((i*73.71)%(bounds**2-625)));
      const p=project(radius*sin(i*9.91+.12*sin(t)),1.12+sin(t*.72+3.3*i),radius*cos(i*9.91+.12*sin(t)));
      const ix=floor(p[0])+W*floor(p[1]);
      if(p[0]<0||p[0]>=W||p[1]<0||p[1]>=H||depth[ix]>p[2])continue;
      if(p[2]<0||p[2]>.85)continue;
      const r=clip(F*p[2]*.019,1,4);
      c.globalAlpha=dim*(.57+.43*sin(i+t*2));
      ellipse(p[0],p[1],r*3.4,r*3.4,'#ffec7233');ellipse(p[0],p[1],r,r,'#fff2a1')
    }
    c.globalAlpha=1
  }
  if(inside&&show){
    ellipse(W*.5,H*.23,12,12,'#ffefb6','#5b3827');
    ellipse(W*.5,H*.23,4,4,'#9b5427')
  }
  if(!inside&&(show||hover)){
    if((show||hover==='bell')&&bellOpacity()>.65){
      const o=bellAnchor(2),[x,y,q]=project(o.x,o.y+.19,o.z);
      if(q>1/12&&q<1&&groundDepth(x,y,1/q-.4)===Infinity){
        ellipse(x,y,9,9,'#ffefb6','#5b3827');ellipse(x,y,3,3,'#9b5427')
      }
    }
    for(let o of targets){
      if(!show&&hover!==o.id||o.p===patch||!targetPoint(o))continue;
      const [x,y,q]=project(o.p.x,(o.p.y||0)+o.h+o.r*.83+.24+.06*sin(t*3),o.p.z);
      if(q>0&&q<1){
        ellipse(x,y,9,9,'#ffefb6','#5b3827');ellipse(x,y,3,3,'#9b5427')
      }
    }
  }
  if(goal&&!goal.id){
    let [x,y,q]=project(goal.p.x,0,goal.p.z);
    if(q>0&&groundDepth(x,y,1/q-.1)===Infinity)ellipse(x,y,F*q*.19,F*q*.09,null,'#fff6bf')
  }
  if(stick){
    ellipse(stick.x,stick.y,stick.r,stick.r,'#37291655','#ffefd7aa');
    ellipse(stick.x+stick.dx*stick.r,stick.y+stick.dy*stick.r,stick.r*.46,stick.r*.46,'#fff0cddd')
  }
  if(fade>0){c.fillStyle='rgba(33,22,18,'+fade+')';c.fillRect(0,0,W,H)}
}

// events
function notifyInput(){
  lastInput=t;
  nav.classList.remove('quiet');
  audioStart()
}
function soundToggle(){
  mute=!mute;$('sound').setAttribute('aria-pressed',String(mute));
  if(mute)hush();
  else audioStart()
}
function hints(){
  show=!show;$('hint').setAttribute('aria-pressed',String(show));notifyInput()
}
async function expand(){
  notifyInput();
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen()
  }catch{}
}
const returnButton=$('return');
returnButton.onclick=returnToClearing;
$('expand').onclick=expand;$('sound').onclick=soundToggle;$('hint').onclick=hints;
if(!document.fullscreenEnabled)$('expand').hidden=true;
function screenPos(e){
  const b=canvas.getBoundingClientRect();
  return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}
}
function toggleDig(value){
  if(value&&(inside||act||you.y>.1||brush.blocked))return;
  if(value!==down){down=value;rustle();goal=null}
}
function walkTo(u,v){
  if(inside){
    if(v<H*.71){select(u<W*.38||u>W*.68?'sleep':'exit');return}
    goal={p:{x:clip((u/W-.5)*5,-2.36,2.36),z:clip((v/H-.78)*7,-.26,1.56)},stop:.08};
    return
  }
  const id=targetAt(u,v);
  if(id){select(id);return}
  if(coneTouch(u,v))return;
  const dest=groundPoint(u,v);
  if(length2(you,pool)<31&&poolDist(dest.x,dest.z)<.99){
    stir(dest.x,dest.z,1.58);
    pondGaze={x:dest.x,z:dest.z,until:t+.86}
  }
  limit(dest,undefined,undefined,!down);goal={p:dest,stop:.1}
}
canvas.addEventListener('pointerdown',e=>{
  if(!ready||e.button>0)return;
  e.preventDefault();notifyInput();canvas.focus({preventScroll:true});
  canvas.setPointerCapture(e.pointerId);
  const pos=screenPos(e);
  const s={...pos,id:e.pointerId,start:t,prev:pos,drag:false,r:clip(W*.13,40*fidelity,90*fidelity),dx:0,dy:0};
  touches.set(s.id,s);
  if(e.pointerType!=='mouse'&&pos.x<W*.47&&!stick)s.pad=true;
  else if(!look)look=s
});
canvas.addEventListener('pointermove',e=>{
  if(!ready)return;
  const p=screenPos(e),s=touches.get(e.pointerId);
  if(e.pointerType==='mouse'){
    lastInput=t;nav.classList.remove('quiet');
    hover=inside?'':targetAt(p.x,p.y);
    canvas.style.cursor=s?'grabbing':hover?'pointer':'grab'
  }
  if(!s)return;
  const d=hypot(p.x-s.x,p.y-s.y);
  if(!s.drag&&d>7*fidelity){s.drag=true;s.prev={x:s.x,y:s.y}}
  if(s.drag){
    if(s.pad){
      stick=s;stick.dx=(p.x-s.x)/max(s.r,d);stick.dy=(p.y-s.y)/max(s.r,d)
    }else if(look===s&&!inside){
      // A vertical swipe must not convert automatic trunk avoidance
      // into a new heading for the walking stick.
      if(p.x!==s.prev.x)takeOrbit();
      recenter=null;
      const dx=-(p.x-s.prev.x)*4.5/max(W,H*.69);
      const dy=clip(pitch+pitchTail+(p.y-s.prev.y)*1.13/H,.046,.74)-pitch-pitchTail;
      yaw+=dx*.75;panTail+=dx*.25;
      pitch=clip(pitch+dy*.75,.046,.74);pitchTail+=dy*.25
    }
  }
  s.prev=p
});
function release(e){
  const s=touches.get(e.pointerId);if(!s)return;
  if(!s.drag&&e.type==='pointerup'){
    if(t-s.start>.5&&targetAt(s.x,s.y)==='self')toggleDig(!down);
    else walkTo(s.x,s.y)
  }
  if(s===look)look=null;if(s===stick)stick=null;
  touches.delete(e.pointerId);hover=''
}
canvas.addEventListener('pointerup',release);
canvas.addEventListener('pointercancel',release);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  if(!inside){
    recenter=null;
    const unit=e.deltaMode===1?16:e.deltaMode===2?H:1;
    zoomGoal=clip((zoomGoal??dist)+e.deltaY*unit*.004,3.8,8.35)
  }
},{passive:false});
canvas.addEventListener('dblclick',e=>{let p=screenPos(e);if(!targetAt(p.x,p.y))jump()});
const codes=['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','KeyA','KeyS','KeyW','KeyD','ShiftLeft','ShiftRight','Space','KeyE','KeyF','Enter','KeyH','KeyM','KeyX','Escape','Home','KeyQ','KeyR','KeyC'];
window.addEventListener('keydown',e=>{
  if(!ready||e.altKey||e.ctrlKey||e.metaKey||!codes.includes(e.code))return;
  if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return;
  e.preventDefault();keys.add(e.code);if(e.repeat)return;
  if(e.code==='KeyM'){soundToggle();return}
  notifyInput();
  switch(e.code){
    case 'KeyH':hints();break;
    case 'Home':returnToClearing();break;
    case 'KeyF':expand();break;
    case 'Space':jump();break;
    case 'KeyX':toggleDig(true);break;
    case 'KeyE':case 'Enter':use();break;
    case 'KeyQ':case 'KeyR':if(!inside)takeOrbit();break;
    case 'KeyC':
      if(!inside){
        takeOrbit();cancelOrbit();
        recenter={from:yaw,delta:rotate(yaw,you.a+PI,1)-yaw,pitch,dist,time:0}
      }
      break;
    case 'Escape':goal=null;if(show)hints();toggleDig(false);break
  }
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyX')toggleDig(false)});
window.addEventListener('blur',()=>{cancelOrbit();keys.clear();stick=look=goal=null;touches.clear();down=false});
window.addEventListener('resize',()=>{if(ready)resolution()});
document.addEventListener('visibilitychange',()=>{
  prev=0;
  if(document.hidden)hush();
  else if(ac&&!mute)audioStart()
});
// Some phones spend more than a frame redrawing all the distant needles.
// Keep the full painting when at rest and only sample more coarsely during
// sustained slow pans. Remap both fingers with the lens, even mid-gesture.
let slowPans=0,lastPan=-1;
function followResolution(){
  const movingView=!inside&&(moving||look?.drag||recenter||abs(orbitRate)>.02||
    abs(panTail)+abs(pitchTail)>.001||zoomGoal!==null);
  if(movingView)lastPan=t;
  let scale=fidelity;
  if(inside||t-lastPan>.23)scale=1;
  else if(fidelity===1&&movingView&&slowPans>=2){
    scale=clip(sqrt(241000/(W*H)),.51,.91);
    if(W*H<184000)scale=1
  }
  if(scale!==fidelity){
    const w=W,h=H;
    fidelity=scale;resolution();
    for(const s of touches.values()){
      s.x*=W/w;s.y*=H/h;s.r*=W/w;
      s.prev={x:s.prev.x*W/w,y:s.prev.y*H/h}
    }
    slowPans=0
  }
  return movingView&&fidelity===1
}

let prev=0;
function loop(now){
  const dt=prev?min(.16,(now-prev)/1000):0;prev=now;
  for(let n=dt;n>0;n-=1/60)update(min(n,1/60));
  const hideReturn=inside||length2(you,home)<(returnButton.hidden?10:9);
  if(returnButton.hidden!==hideReturn)returnButton.hidden=hideReturn;
  if(t>lastInput+3&&!show)nav.classList.add('quiet');
  const track=followResolution(),start=track?performance.now():0;
  draw();
  if(track)slowPans=clip(slowPans+(performance.now()-start>48?1:-1),0,3);
  else if(fidelity===1)slowPans=0;
  requestAnimationFrame(loop)
}
// The bluebell at the burrow: the three cups, insects and picking use
// exactly the same attachment points, even when the stalk springs back.
const bellRoot={x:-1.424,z:.67},bellFocus={x:0,y:0,z:0,until:-1};
const bellMotion={x:0,z:0,vx:0,vz:0,dip:0,speed:0,rest:0,hold:false,hit:-4,away:0};
const bellTips=[
  {x:.675,y:1.946,z:.60,a:1.16,size:1.04},
  {x:-.36,y:2.245,z:.03,a:-1.96,size:.91},
  {x:.087,y:2.795,z:-.345,a:1.75,size:.96}
];
function bellTip(i){
  const p=bellTips[i],sag=i===0?bellMotion.dip:0;
  return [p.x+.041*sag,p.y-.215*sag,p.z+.04*sag]
}
function bellAnchor(i){
  // Bend at the base about an arbitrary horizontal axis, preserving lengths.
  const k=bellMotion,[x,y,z]=bellTip(i);
  const c=sqrt(1-k.x*k.x-k.z*k.z),d=k.x*x+k.z*z;
  const u=y-d/(1+c);
  return {x:bellRoot.x+x+k.x*u,y:c*y-d,z:bellRoot.z+z+k.z*u}
}
function bellSound(){
  if(!ac||mute||document.hidden||length2(you,bellRoot)>9)return;
  // One soft, inharmonic shell impact. Use the same mute/suspend path as the forest.
  const rate=24000,b=ac.createBuffer(1,rate,rate),out=b.getChannelData(0);
  const level=.021*ease((9-length2(you,bellRoot))/7);
  for(let i=0;i<rate;i++){
    const u=i/rate,v=TAU*u;
    out[i]=level*(1-Math.exp(-440*u))*(1-u)*(
      (.65*sin(1045*v)+.35*sin(1049*v))*Math.exp(-5*u)+
      .32*sin(2063*v)*Math.exp(-10*u)+.18*sin(3481*v)*Math.exp(-30*u))
  }
  const src=ac.createBufferSource();
  src.buffer=b;src.connect(ac.destination);voices.add(src);
  src.onended=()=>{voices.delete(src);src.disconnect()};src.start()
}
function canTouchHomeBell(){
  return !inside&&!act&&!down&&length2(you,bellRoot)<1.07&&length2(you,home)>2
}
function bellOpacity(){
  const x=bellRoot.x-you.x,z=bellRoot.z-you.z;
  const front=x*sn+z*cs,side=abs(x*cs-z*sn);
  if(front<=.23||side>=1.83)return 1;
  const close=ease((front-reach+2.66)/1.35)*ease((1.83-side)/1.03);
  const across=ease((front-.23)/.8)*ease((1.07-side)/.76);
  return (1-close)*(1-.79*across)
}
function homeBellTap(u,v){
  if(inside||u<0||v<0||u>=W||v>=H||bellOpacity()<.43)return false;
  const i=floor(v)*W+floor(u);
  if(mesh[i]===1||mesh[i]===4||mesh[i]===8)return false;
  for(let j=0;j<3;j++){
    const b=bellAnchor(j),tip=bellTips[j];
    const [x,y,q]=project(b.x+.038*sin(tip.a),b.y-.18,b.z+.038*cos(tip.a));
    if(q<1/12||q>1.3||depth[i]*(1/q-.31)>1)continue;
    if(hypot(u-x,(v-y)*.85)<max(13*fidelity,.217*q*F))return true
  }
  return false
}
function touchHomeBell(){
  const k=bellMotion;
  if(inside||t-k.hit<.36)return;
  k.hit=t;k.vx-=.96;k.vz+=.34;k.speed+=4;
  if(k.rest>.3)k.away=5;
  Object.assign(bellFocus,bellAnchor(0),{until:t+1.15});bellSound()
}
function homeWingAngle(){
  return mix(.24+.91*abs(cos(t*10)),1.225+.1*sin(t*4.4),bellMotion.rest)
}
function updateHomeBell(dt,near){
  const k=bellMotion,dx=bellRoot.x-you.x,dz=bellRoot.z-you.z,d=hypot(dx,dz);
  const contact=!down&&!act&&d<.73&&you.y<1.6;
  if(contact&&!k.hold){touchHomeBell();k.hold=true}
  else if(!contact&&d>.9)k.hold=false;
  // The player can leave at any point. A summoned butterfly breaks off its visit.
  k.away=near?5:max(0,k.away-dt);
  const phase=t%16;
  const visit=night?0:pulse(phase,.1,1.9,4.9,7.2)*ease((.8-k.away)/.8);
  const resting=pulse(phase,1.78,2.08,4.6,4.93)*visit;
  if(resting>.5&&k.rest<=.5&&t-k.hit>1.2)bellSound();
  k.rest=resting;
  const bend=contact?.25*ease((.73-d)/.47)/max(.18,d):0;
  k.vx+=dt*(88*(dx*bend+.028*resting-k.x)-4.5*k.vx);
  k.vz+=dt*(94*(dz*bend+.015*resting-k.z)-5.8*k.vz);
  k.x=clip(k.x+dt*k.vx,-.35,.35);k.z=clip(k.z+dt*k.vz,-.35,.35);
  k.speed+=dt*(165*(resting-k.dip)-6.4*k.speed);
  k.dip=clip(k.dip+dt*k.speed,-.59,1.51);
  const p=bellAnchor(0),s=phase*TAU/16;
  const bx=mix(2.82-1.6*cos(s)+.43*sin(2*s),p.x+.035,visit);
  const bz=mix(-.86+1.35*cos(2*s-.52),p.z+.062,visit);
  const lift=.56*pulse(phase,4.87,5.61,6.1,7.2);
  const by=mix(2.21+.28*cos(s)+.15*sin(t*3.86)+.08*cos(t*5),p.y+.143,visit)+lift;
  const pull=1-Math.exp(-dt*(near?6:3.64));
  butterfly.x=mix(butterfly.x,mix(bx,you.x+.67*sin(you.a),near),pull);
  butterfly.z=mix(butterfly.z,mix(bz,you.z+.67*cos(you.a),near),pull);
  butterfly.y=mix(butterfly.y,mix(by,1.57,near),pull);
  const lock=resting*(1-near);
  butterfly.x=mix(butterfly.x,bx,lock);butterfly.z=mix(butterfly.z,bz,lock);butterfly.y=mix(butterfly.y,by,lock)
}
// The stalk and leaves are built once. A common rotation preserves the
// joins; the lower stem bends separately with the weight of the visitor.
const bellJoint=[.109,1.51,.045];
function bellCurve([a,b,c,d],u){
  const v=1-u;
  return a.map((x,j)=>v*v*v*x+3*u*v*(v*b[j]+u*c[j])+u*u*u*d[j])
}
function bellStem(path,r,s){
  const pts=Array.from({length:15},(_,i)=>bellCurve(path,i/14));
  let prev;
  for(let i=0;i<pts.length;i++){
    const [x,y,z]=pts[i],a=pts[max(0,i-1)],b=pts[min(i+1,14)];
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy),n=hypot(l,dz);
    const ux=dy/l,uy=-dx/l,vx=-dx*dz/(l*n),vy=-dy*dz/(l*n),vz=l/n;
    const ring=[],w=mix(r,s,i/14);
    for(let j=0;j<=7;j++){
      const u=w*cos(TAU*j/7),v=w*sin(TAU*j/7);
      ring.push(vertex(x+ux*u+vx*v,y+uy*u+vy*v,z+vz*v));
      if(i&&j)quad(prev[j-1],prev[j],ring[j],ring[j-1],tint(0x315535,.98+.07*cos(TAU*j/7)))
    }
    prev=ring
  }
}
function bellLeaf(x,y,z,a,h,w){
  const u=sin(a),v=cos(a);
  let prev;
  for(let i=0;i<=10;i++){
    const s=i/10,r=w*sin(PI*s)**.81;
    const j=h*(.82*s-.13*s*s),k=h*(.95*s-.21*s**3);
    const points=[-1,-.068,.068,1].map(side=>{
      const flex=side*r;
      return vertex(x+j*u+flex*(.62*v-.48*u),y+k+.71*flex-.21*abs(flex),z+j*v-flex*(.62*u+.48*v))
    });
    if(i)for(let f=0;f<3;f++)quad(prev[f],prev[f+1],points[f+1],points[f],color([0x36592d,0x7d9952,0x456f38][f]));
    prev=points
  }
}
function homeStalk(){
  const lower=[[0,-.02,0],[-.015,.52,-.082],[.16,1.14,.074],bellJoint];
  const upper=[bellJoint,[.18,2.38,-.114],[-.442,3.334,-.57],bellTip(2)];
  bellStem(lower,.041,.029);bellStem(upper,.029,.015);
  bellStem([bellCurve(upper,.045),[.025,2.06,-.06],[-.256,2.637,.038],bellTip(1)],.026,.016);
  for(const [stem,u,a,h,w] of [
    [lower,.04,1.33,.81,.17],[lower,.06,-1.15,.84,.17],[lower,.058,.24,.68,.14],
    [lower,.29,-1.69,.67,.124],[lower,.33,1.75,.59,.133],
    [lower,.58,2.79,.49,.103],[lower,.63,-1.39,.53,.109],
    [lower,.78,1.03,.39,.082],[upper,.05,2.09,.39,.082],
    [upper,.12,-.81,.26,.064],[upper,.245,1.32,.245,.052]
  ])bellLeaf(...bellCurve(stem,u),a,h,w)
}
function homeCup(index){
  const petals=[0x888bd0,0x9999d6,0x939cdb];
  // The axis is tipped outward. Varying the lobes along the skirt
  // gives a bell-shaped silhouette, not the rim of a cylinder.
  const pt=(a,r,h)=>vertex(r*sin(a),h*.971+.239*r*cos(a),r*cos(a)*.971-.239*h);
  const N=30;
  let prev;
  for(const [h,r,w] of [
    [.012,0,0],[-.014,.078,0],[-.057,.116,0],[-.138,.13,.025],
    [-.215,.137,.14],[-.258,.159,.52],[-.27,.172,1]
  ]){
    const row=[];
    for(let i=0;i<=N;i++){
      const a=i*TAU/N,peak=(.5+.5*cos(a*5))**2.5;
      const p=pt(a,r+w*(.034*peak-.015),h-.066*w*peak);
      if(i&&prev)quad(prev[i-1],prev[i],p,row[i-1],tint(petals[index],1.007-.045*sin(a)+.023*w+.018*cos(5*a)));
      row.push(p)
    }
    prev=row
  }
  const centre=pt(0,0,-.19);
  for(let i=0;i<N;i++)tri(centre,prev[i],prev[i+1],color(0x51508c));
  for(let i=0;i<5;i++){
    const a=TAU*(i+.48)/5;
    const uu=.075*sin(a),vv=.075*cos(a);
    const y=-.323-.019*sin(2.4*i),dx=uu,dy=y*.971+.239*vv,dz=.971*vv-y*.239;
    tube([0,-.174,.043],[dx,dy,dz],.005,.004,0x494065,4);
    ball(dx,dy,dz,.014,.017,.014,0x272235,5)
  }
  // Slim five-pointed green calyx, curved over the neck.
  ball(0,.006,0,.064,.043,.051,0x35512b,7);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    const start=pt(a,.032,.029),l=pt(a-.38,.078,.004),r=pt(a+.38,.078,.004),tip=pt(a,.139,-.086);
    tri(start,l,r,color(0x355126));tri(l,r,tip,color(0x384e25))
  }
}
let bellMask;
function drawHomeBell(){
  if(!visible(bellRoot,1.82,3.6))return;
  const opacity=bellOpacity();
  if(!opacity)return;
  const k=bellMotion,c=sqrt(1-k.x*k.x-k.z*k.z);
  const base=elevation(bellRoot.x,bellRoot.z);
  const bend=(x,y,z)=>{
    const d=k.x*x+k.z*z,u=y-d/(1+c);
    return worldPoint(bellRoot.x+x+k.x*u,base+c*y-d,bellRoot.z+z+k.z*u)
  };
  // Use the tree pass's scratch depth only when a close camera would
  // be looking through the flower. Keep the hero's paint unobstructed.
  shade(bellRoot.x,bellRoot.z,.59,.45,.26*opacity);
  const savedDepth=depth,savedMesh=mesh;
  if(opacity<1){
    if(!proof||proof.length<W*H)proof=new Uint32Array(W*H);
    if(spareZ?.buffer!==proof.buffer)spareZ=new Float32Array(proof.buffer);
    depth=spareZ;depth.set(savedDepth);
    if(!bellMask||bellMask.length<W*H)bellMask=new Uint8Array(W*H);
    mesh=bellMask;mesh.fill(0,0,W*H);
    glazeBark=6;barkWeight=Math.round(256*opacity)
  }
  const stalk=template('home-stalk',homeStalk);
  edge=12;
  const {xyz,screen,faces}=stalk;
  for(let i=0,j=0;i<xyz.length;i+=3,j++)screen[j]=bend(xyz[i],xyz[i+1],xyz[i+2]);
  for(let i=0;i<faces.length;i+=4)tri(screen[faces[i]],screen[faces[i+1]],screen[faces[i+2]],faces[i+3]);
  rig=bend;
  const sag=k.dip;
  bellStem([bellJoint,[.3,1.986-.103*sag,.32],[.604,2.27-.18*sag,.52],bellTip(0)],.026,.016);
  rig=null;
  for(let i=0;i<3;i++){
    const b=bellAnchor(i),tip=bellTips[i];
    b.base=base+b.y;
    stamp(template('home-cup'+i,()=>homeCup(i)),b,tip.a,12,tip.size)
  }
  glazeBark=0;depth=savedDepth;mesh=savedMesh;
  edge=2;place()
}


// A dip between two tall spruces. This local frame is fixed to the bank
// facing home; turning the camera exposes the underside of the same leaf.
const refugeSeat={x:-17.53,z:-4.29,h:1},refugeTree={x:-16.7,z:-8.28};
const refugeAxis=-1.89433,refugeBeds=[];
function refugeAt(seat,x,z){
  const c=cos(refugeAxis),s=sin(refugeAxis);
  return {x:seat.x+x*c+z*s,z:seat.z+z*c-x*s}
}
function refugeRoot(t){
  const z=1.81*t+.16*sin(3.6*PI*t)+.06*sin(7*PI*t);
  const p=refugeAt(refugeTree,2.97*t,z);
  return {...p,r:(.59+.053*sin(16*t))*(1-t)**.53}
}
// Lift the shared foot, camera and pick surface before drawing bark on it.
// The tall flare lies entirely inside the solid foot of the spruce.
function liftRefugeRoot(){
  refugeBeds.length=0;
  const path=Array.from({length:25},(_,i)=>refugeRoot(i/24));
  for(let i=0;i<relief.length;i++){
    const x=(i%landN-landC)*.5,z=(floor(i/landN)-landC)*.5;
    if(abs(x-refugeTree.x)>4||abs(z-refugeTree.z)>4)continue;
    let rise=0;
    for(const p of path){
      const k=1-((x-p.x)**2+(z-p.z)**2)/(.32+p.r)**2;
      if(k>0)rise=max(rise,k*k*p.r*.52)
    }
    relief[i]+=rise
  }
  for(const [u,w,h,stars] of [[.98,-.25,1.31,0],[1.61,.14,1.16,1],[.96,1.57,.79,0]]){
    const p=refugeAt(refugeTree,u,w);
    refugeBeds.push({...p,base:elevation(p.x,p.z),h,stars})
  }
  refugeSeat.base=elevation(refugeSeat.x,refugeSeat.z);
  const p=refugeAt(refugeSeat,1.25,-.28);
  refugeBeds.push({...p,base:elevation(p.x,p.z),h:.55})
}
function shelterBark(){
  if(templates.has('shelterBark'))return templates.get('shelterBark');
  const uv=[];
  const shape=template('shelterBark',()=>{
    let last;
    for(let i=0;i<=42;i++){
      const s=i/42,p=refugeRoot(s),row=[];
      for(let j=0;j<=22;j++){
        const a=PI*j/22,u=cos(a);
        const {x,z}=refugeAt(p,-.37*p.r*u,p.r*u);
        const flare=ease((1.12-hypot(x-refugeTree.x,z-refugeTree.z))/.64);
        const h=(.69*flare+.039*(1-s)+.014)*sin(a)-.024*abs(u)**8;
        row.push(vertex(x,elevation(x,z)+h,z));
        const wave=6*sin(s*18+u*3)+4*sin(s*33+u*3);
        uv.push(211+105*u+wave,485-s*367);
        if(i&&j){
          const dye=(.44+.29*sin(a)+.31*cos(20*u+wave*.13)+.18*sin(38*u+s*8)+.13*sin(14*u+wave*.21))*256;
          quad(last[j-1],last[j],row[j],row[j-1],dye)
        }
      }
      last=row
    }
  });
  shape.uv=new Float32Array(uv);shape.paint=woods[1];
  return shape
}
// Each pair of round pinnules follows the inclination of its frond.
// A little twist keeps the fan legible when seen from the pond.
function shelterFan(){
  for(const [k,reach] of [-.79,-.49,-.13,.37,.73].entries()){
    const top=1.12-.69*abs(reach),bend=.28*sin(k*2.15);
    const petal=[0x47835e,0x6a9c7d,0x80af86,0x5d946c,0x79a474][k];
    const axis=t=>[reach*(.25*t+.75*t*t),top*t*(1.34-.34*t),bend*t*t];
    let last=axis(0);
    for(let j=1;j<=9;j++){
      const t=j/9,p=axis(t);
      tube(last,p,.017,.013,0x8caa68,4);
      last=p;if(j===1)continue;
      const a=atan2(reach*(.25+1.5*t),top*(1.34-.68*t));
      for(const d of [-1,1]){
        const b=a+d*(1.22-.19*t);
        const c=cos(b),s=sin(b),w=.047*(1.1-.34*t);
        const length=.138+.058*sin(t*PI);
        const hue=tint(petal,.88+.14*t+.06*d);
        const at=(u,v)=>vertex(p[0]+s*length*u+c*w*v,p[1]+c*length*u-s*w*v,
          p[2]+d*(u*bend*.23+v*w*.55));
        const start=at(0,0),tip=at(1,0);
        for(const e of [-1,1]){
          const m=at(.45,e),n=at(.88,.81*e);
          tri(start,m,n,hue);tri(start,n,tip,hue)
        }
      }
    }
  }
}
function shelterStars(){
  for(const [j,x] of [-.33,-.12,.08,.28,.39].entries()){
    const h=.78+.18*sin(5*j+1),z=.19*cos(j*2.4);
    stroke([[0,0,0],[x*.33,h*.59,z*.53],[x,h,z]],.012,0x425231);
    const turn=.59*sin(j*4);
    for(let k=0;k<9;k++){
      const a=k*TAU/9+j,len=.134+.017*cos(k*8+j);
      const at=(p,q)=>{
        const u=p*cos(a)-q*sin(a),v=p*sin(a)+q*cos(a);
        return vertex(x+u*cos(turn),h+v*.93,z+u*sin(turn)-v*.37+.17*p)
      };
      quad(at(0,0),at(.064,.021),at(len,0),at(.06,-.019),color(k%2?0xfdffe9:0xd9d8f6))
    }
    ball(x,h,z,.033,.033,.033,0xf5c745,6)
  }
}
function drawRefuge(){
  if(visible(refugeTree,4.2,2))stamp(shelterBark(),{x:0,z:0,h:1});
  for(const p of refugeBeds)if(p.flex||visible(p,p.h,p.h*1.15)){
    const shape=p.stars?template('refugeStar',shelterStars):template('refugeFan',shelterFan);
    stamp(shape,p,refugeAxis,2,foregroundHeight(p))
  }
  if(visible(refugeSeat,2,3))shade(refugeSeat.x,refugeSeat.z,1.63,1.23,.32);
  place();edge=2
}

// Dew gathers slowly. A heavy drop lowers the blade, breaks away under
// gravity, then lets the springy petiole lift back with a little overshoot.
const refugeDew={age:-1,load:0,impact:0,blink:0};
function refugeReaction(){
  return length2(mate,refugeSeat)<.67?refugeDew.blink:0
}
function updateRefuge(dt){
  const r=refugeDew,d=length2(you,refugeSeat);
  if(d>10||inside){r.age=-1;r.load=0;r.blink=0;return}
  if(r.age<0&&d>5.6)return;
  r.age=max(0,r.age)+dt;
  const u=r.age-2.85;
  if(u<0){
    r.load=ease(r.age/2.85);
    r.impact=0
  }else{
    const j=max(0,u-.04);
    r.load=Math.exp(-6*j)*(cos(16*j)+.375*sin(16*j));
    if(u>.536&&!r.impact){r.impact=1;if(d<6)soundCue('water')}
  }
  r.blink=pulse(u,-.54,-.17,.43,.89);
  if(r.age>=10.8)r.age=-1
}
// The folded blade and ribs share a single bend. Cache the brush strokes
// in leaf coordinates, so a change of view cannot shuffle their colours.
function refugeBlade(a,s){
  const c=cos(a),w=sin(a),point=max(0,c)**14;
  const scallop=.059*(1-cos(8*a+.39*sin(2*a)))+.013*sin(15*a);
  const reach=s*(1-s*s*scallop),long=.57+.997*c+.084*point,wide=1.07*w;
  return [.59-(.853*long+.522*wide)*reach,
    2.77-(.606+.062*c+.085*point+.052*w+.024*sin(3*a)-scallop)*s*s,
    .03+(.522*long-.853*wide)*reach]
}
const refugeTip=refugeBlade(0,1);
function shelterLeaf(){
  const root=refugeAt(refugeSeat,1.25,-.33);
  let prev=[1.25,elevation(root.x,root.z)-refugeSeat.base-.06,-.33];
  for(let j=1;j<=15;j++){
    const a=PI*.5*j/15;
    const p=[.59+.66*cos(a)+.059*sin(4*a),2.77*sin(a),-.33+.36*sin(a)];
    tube(prev,p,.057-.001*j,.056-.001*j,0x446939,6);prev=p
  }
  let last;
  for(let k=0;k<=64;k++){
    const a=TAU*k/64,row=[],c=cos(a);
    for(let i=0;i<=8;i++){
      const v=i/8;row.push(vertex(...refugeBlade(a,v)));
      if(i&&k){
        const shade=.97+.056*c+.082*cos(8*a-.34)+.031*sin(23*a+v)-.09*v;
        quad(last[i-1],last[i],row[i],row[i-1],tint(i===8?0x628e4c:0x528245,shade))
      }
    }
    last=row
  }
  for(let k=0;k<8;k++){
    const a=k*TAU/8;
    let prev=refugeBlade(a,0);
    for(let i=1;i<=8;i++){
      const p=refugeBlade(a,i/8);
      tube(prev,p,.021-.0015*i,.02-.0015*i,0xa0bc70,4);prev=p;
      if(i===3||i===5)for(const d of [-1,1]){
        const end=refugeBlade(a+.291*d,(i+2)/8);
        tube(p,end,.009,.005,0x719650,3)
      }
    }
  }
}
// If the lens orbits through the blade, let the two actors stay readable.
// Use the trunk wash and temporary depth surface already owned by the renderer.
function refugeScreen(){
  const dx=refugeSeat.x-you.x,dz=refugeSeat.z-you.z;
  const along=dx*sn+dz*cs,side=abs(dx*cs-dz*sn);
  const near=ease((1.84-hypot(camX-refugeSeat.x,camZ-refugeSeat.z))/.82);
  const crosses=ease((2.02-side)/.86)*ease((along+.82)/1.22)*ease((reach+1.6-along)/.74);
  const high=ease((camY-refugeSeat.base-1.70)/.57);
  return 1-max(near,crosses*high)
}
function refugeDrop(u,sag){
  if(u>=.893&&u<4.2)return;
  const [x,y,z]=refugeTip,p=refugeAt(refugeSeat,x,z);
  const floorY=elevation(p.x,p.z)-refugeSeat.base;
  if(u<.536||u>=4.2){
    const growing=u>=4.2;
    const s=growing?.29*ease((u-4.2)/3.7):u<0?.29+.71*refugeDew.load:1;
    const start=y-(u<0||growing?sag:.194-.015*sin(1.9*(t-u)));
    const f=growing?0:clip(u/.536),h=mix(start,floorY+.237,f*f);
    const profile=[[-.237*s,0],[-.215*s,.059*s],[-.165*s,.08*s],[-.112*s,.072*s],[-.063*s,.039*s],[.004,0]];
    const pool=[0,0x88afba,0xb7e6ea,0x82c0c6,0xc3e6dc,0xdaf0e8];
    lathe(x,h,z,profile,0,12,j=>pool[j],.12);
    const a=viewYaw-refugeAxis-.39;
    ball(x+.067*s*sin(a),h-.132*s,z+.067*s*cos(a),.024*s,.044*s,.024*s,0xfffeec,7);
    ball(x+.052*s*sin(a+1),h-.207*s,z+.052*s*cos(a+1),.015*s,.016*s,.016*s,0xeffbf4,5)
  }else{
    const v=(u-.536)/.357,r=.047*(1-v*v);
    ball(x-.088*v,floorY+r+.27*4*v*(1-v),z+.066*v,r,r*1.17,r,0xc8edef,6);
    for(let j=0;j<4;j++){
      const a=clip(v*(1.27+.11*j));
      if(a===1)continue;
      const X=x+.24*cos(j*2.34)*a,Z=z+.24*sin(j*2.34)*a,hit=refugeAt(refugeSeat,X,Z);
      ball(X,elevation(hit.x,hit.z)-refugeSeat.base+.16*sin(PI*a),Z,.024,.036,.024,0xc0e2e5,5)
    }
  }
}
function drawLeafShelter(){
  if(!visible(refugeSeat,2.3,3.8))return;
  const visibility=refugeScreen();
  if(visibility<=.015)return;
  const shape=template('shelterLeaf',shelterLeaf),xyz=shape.xyz;
  if(!shape.rest){
    shape.rest=xyz.slice();shape.load=new Float32Array(xyz.length/3);
    for(let i=0,j=0;i<xyz.length;i+=3,j++){
      const lever=.853*(.59-xyz[i])+.522*(xyz[i+2]-.03);
      shape.load[j]=max(0,lever/1.651)**3
    }
  }
  const sag=.194*refugeDew.load-.015*sin(1.9*t);
  for(let i=1,j=0;i<xyz.length;i+=3,j++)xyz[i]=shape.rest[i]-sag*shape.load[j];
  const before=depth;
  if(visibility<1){
    if(spareZ?.buffer!==proof.buffer)spareZ=new Float32Array(proof.buffer);
    depth=spareZ;depth.set(before);
    // Include the close flowers in the wash and leave all painted
    // samples at tag 3, the same as the completed landscape pass.
    distancePaint.set(pixels);glazeBark=3;barkWeight=Math.round(256*visibility)
  }
  stamp(shape,refugeSeat,refugeAxis);
  place(refugeSeat.x,refugeSeat.base,refugeSeat.z,refugeAxis);
  refugeDrop(refugeDew.age-2.85,sag);
  if(visibility<1){depth=before;glazeBark=0}
  place();edge=2
}


// Optional entry points for comparing four views of the same continuous world.
// No saved position or camera override: the next gesture takes over immediately.
function chooseView(){
  const where=new URLSearchParams(window.location?.search||'').get('paikka');
  const view=where==='metsa'?[2.4,-19,.22,.105,5.56,2.72]:where==='lampi'?[2,-35.6,-.54,.346,5.87,2.89]:
    where==='siili'?[-19.1,-6.8,-2.14,.11,5.79,.31]:null;
  if(!view)return;
  [you.x,you.z,yaw,pitch,dist,you.a]=view;
  clearBoom()
}


Promise.all([field.decode(),room.decode(),horizonArt.decode()]).then(()=>{
  prepare();resolution();populate();chooseView();ready=true;viewpoint(you);
  $('loader').remove();requestAnimationFrame(loop)
}).catch(()=>{
  $('loader').textContent='↻';$('loader').style.pointerEvents='auto';$('loader').onclick=()=>location.reload()
})
