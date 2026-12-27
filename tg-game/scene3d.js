'use strict';
// A separate WebGL surface leaves the original canvas available for labels and fallback.
function createScene3D(T){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
 if(!gl)return null;
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,220);
 scene.background=new T.Color(0x5ba9ad);
 const sky=new T.HemisphereLight(0xfff8e9,0xc0cef1,1.72),sun=new T.DirectionalLight(0xffedcb,2.1);
 scene.add(sky,sun,sun.target);
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFShadowMap;
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:90});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.035;sun.shadow.bias=-.0003;
 const texture=new T.CanvasTexture(terrain);texture.colorSpace=T.SRGBColorSpace;
 const ground=new T.PlaneGeometry(125,125);ground.rotateX(-Math.PI/2);
 for(let i=0;i<4;i++){
 const p=ground.attributes.position,[x,y]=iso(p.getX(i)+16,p.getZ(i)+16);
 ground.attributes.uv.setXY(i,.5+x/terrain.width,.5-y/terrain.height)
 }
 const land=new T.Mesh(ground,new T.MeshLambertMaterial({map:texture}));
 land.receiveShadow=true;land.position.set(16,0,16);scene.add(land);
 const geo={box:new T.BoxGeometry(),pine:new T.ConeGeometry(.5,1,7),roof:new T.ConeGeometry(.707,1,4).rotateY(Math.PI/4),
 round:new T.CylinderGeometry(.5,.5,1,8),gem:new T.DodecahedronGeometry(.5),rock:new T.IcosahedronGeometry(.5)};
 const solid=new T.MeshLambertMaterial({flatShading:true}),glow=new T.MeshBasicMaterial();
 // Batch per primitive. Scenery is rebuilt only on topology changes.
 function batch(capacity){
 const meshes=new Map();
 return {
 begin(){for(const m of meshes.values())m.count=0},
 put(type,color,x,y,z,w,h,d,ry=0,rx=0,rz=0){
 const light=type==='light';let m=meshes.get(type);
 if(!m){
 m=new T.InstancedMesh(geo[light?'box':type],light?glow:solid,capacity);
 m.castShadow=!light;m.receiveShadow=!light;m.frustumCulled=false;m.count=0;m.userData.items=[];
 scene.add(m);meshes.set(type,m)
 }
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
 const n=m.count++;m.setMatrixAt(n,dummy.matrix);m.setColorAt(n,tint.set(color));m.userData.items[n]=owner
 },
 end(){for(const m of meshes.values()){for(const attribute of [m.instanceMatrix,m.instanceColor]){
 attribute.clearUpdateRanges();
 if(m.count){attribute.addUpdateRange(0,m.count*attribute.itemSize);attribute.needsUpdate=true}
 }m.boundingSphere=null}},
 meshes
 }
 }
 const dummy=new T.Object3D(),tint=new T.Color(),fixed=batch(10000),dynamic=batch(1600);
 let layer=fixed,owner=null,X=0,Z=0,S=1,heading=0;
 function origin(x,z,o=null,s=1){X=x;Z=z;owner=o;S=s;heading=0}
 function part(shape,color,x,y,z,w,h,d,ry,rx,rz){const co=Math.cos(heading),si=Math.sin(heading);layer.put(shape,color,X+(co*x+si*z)*S,y*S,Z+(co*z-si*x)*S,w*S,h*S,d*S,(ry||0)+heading,rx,rz)}
 const box=(...a)=>part('box',...a),lit=(...a)=>part('light',...a);
 const wood=0x77412d,log=0xb46a37,stone=0x948677,cream=0xffd69a,gold=0xffba39,iron=0x455665;
 const teal=[0x174658,0x217785,0x319fab],red=[0x813327,0xcb4f2c,0xec7738];
 function cabin(x,y,z,r,h,pal){
 box(stone,x,y+.095,z,r+.1,.19,r+.1);
 box(cream,x,y+h/2+.16,z,r,h,r);
 for(let side of [-1,1]){
 for(let sign of [-1,1])box(wood,x+side*r*.47,y+.16+h/2,z+sign*r*.47,.094,h+.06,.094);
 for(let q of [-1,1]){
 const u=r*.5*side,v=r*.29*q;
 box(wood,x+u,y+.18+h*.5,z+v,.065,h*.52,r*.23);
 lit(0xffd461,x+u*1.04,y+.18+h*.5,z+v,.06,h*.35,r*.15)
 }
 box(wood,x,y+.16+h*.35,z+side*r*.5,r*.31,h*.75,.09);
 box(log,x,y+.16+h*.32,z+side*(r*.5+.05),r*.22,h*.65,.05);
 for(let q of [-1,1]){
 box(wood,x+q*r*.31,y+.19+h*.53,z+side*r*.5,r*.19,h*.43,.06);
 lit(0xffdf79,x+q*r*.31,y+.19+h*.53,z+side*(r*.5+.036),r*.12,h*.31,.04)
 }
 }
 const top=y+.16+h;
 box(pal[0],x,top,z,r*1.17,.13,r*1.17);
 for(let i=0;i<3;i++){
 const w=r*(1.23-i*.37);part('roof',pal[i],x,top+.06+i*r*.195+w*.26,z,w,w*.52,w)
 }
 box(gold,x,top+.73*r,z,.1,.13,.1)
 }
 function structure(b){
 const n=size(b),r=n/2,t=b.t;
 origin(b.x+r,b.y+r,b);
 box(0x98724e,0,.065,0,n-.06,.13,n-.06);
 box(0xe4b775,0,.145,0,n-.12,.06,n-.12);
 if((!b.l&&mode?.b!==b)||b.hp===0||b.broken){
 for(let i=-1;i<=1;i++)box(wood,0,.26,i*.2,n*.7,.16,.13,i*.28);return
 }
 if(t==='hq'){
 box(stone,0,.32,0,3.55,.32,3.55);
 cabin(-.36,.44,-.36,2,1.26,war.away?red:teal);
 for(let [x,z] of [[1.21,-1.23],[-1.23,1.21],[1.24,1.24]])cabin(x,.45,z,.88,.94,war.away?red:teal);
 for(let i=0;i<3;i++)box(stone,.03,.35-i*.06,1.52+i*.15,.96,.16,.32);
 cabin(.15,.43,1.01,1,.65,red);
 box(wood,-.36,3.88,-.36,.065,1.42,.065);
 }else if(t==='farm'){
 for(let i=-2;i<=2;i++){
 box(0x7d4929,i*.49,.2,0,.4,.1,2.46);
 for(let j=-3;j<=3;j++){
 box(0x73962a,i*.49,.38,j*.34,.08,.37,.075);
 part('gem',i%2?0xffc42c:0xffdf5c,i*.49,.59,j*.34,.23,.43,.21)
 }}
 for(let s of [-1,1]){
 for(let i=-2;i<=2;i++)box(wood,i*.67,.38,s*1.35,.105,.48,.105);
 box(log,0,.45,s*1.35,2.8,.12,.08)
 }
 }else if(t==='quarry'){
 for(let i=0;i<7;i++)part('rock',i%2?0x758697:0xb0b9b9,.54*Math.cos(i),.48,.5*Math.sin(i),.97,.7+i*.16,.92,i);
 box(wood,-.6,1,0,.16,1.8,.16);box(log,0,1.84,0,1.7,.15,.15);
 box(iron,.68,1.43,0,.035,.8,.035);box(wood,.68,1,0,.41,.33,.41)
 }else if(t==='wall'){
 box(stone,0,.68,0,.98,1.05,.98);
 for(let i of [-1,1])for(let j of [-1,1])box(0xcfc2a1,.34*i,1.3,.34*j,.28,.26,.28)
 }else if(t==='tower'){
 box(stone,0,1.25,0,1.13,2.2,1.13);cabin(0,2.21,0,1.34,.73,war.away?red:teal)
 }else{
 const p=t==='lab'?[0x49385b,0x7152a1,0x9972be]:t==='mill'||t==='lodge'?teal:red;
 cabin(-.12,.17,-.12,n*.65,n*.36,p);
 if(['forge','house'].includes(t))box(iron,-.43,1.61,.12,.27,1.44,.27);
 if(t==='lab')part('gem',0x69edff,-.12,2.3,-.12,.4,.68,.4);
 if(t==='store'||t==='forge')for(let i=0;i<3;i++)box(i%2?log:wood,.73*r,.38+i%2*.08,(i-1)*.52,.46,.49,.46);
 if(t==='mill')for(let i=0;i<3;i++)part('round',log,.7,.3+i*.2,.2,.24,1.3,.24,0,Math.PI/2);
 if(t==='barracks')for(let i=0;i<4;i++){box(iron,1,.65,i*.45-.6,.06,1,.06);part('gem',0xc4dde5,1,1.2,i*.45-.6,.14,.4,.14)}
 }
 }
 function forest(a){
 const inside=a.i>=0&&a.i<32&&a.j>=0&&a.j<32;
 origin(a.i+.5,a.j+.5,inside?a:null);
 if(a.stump){part('round',wood,0,.16,0,.46,.32,.46);part('round',cream,0,.33,0,.4,.03,.4);return}
 if(a.k<.1||a.k>.94&&inside){
 part('rock',0x768595,0,.29,0,1.25,1.1,1.24,a.h,.3);
 if(a.k>.94)for(let i=-1;i<2;i++)part('gem',0xe4873d,.27*i,.66,.08,.32,.36,.4,i);
 return
 }
 const h=a.h/32,colors=a.k>.55?[0x205d45,0x32854c,0x65a943]:[0x174d42,0x23745a,0x389463];
 box(wood,0,h*.23,0,.19,h*.45,.19);
 for(let i=0;i<3;i++){
 const w=h*(.57-i*.091);part('pine',colors[i],0,h*(.42+.18*i),0,w,h*.51,w,a.h+i*.26)
 }
 }

function actor(a,x,z){
 const hero=a.hero,animal=a.animal;
 origin(x,z,a,hero||a.type===6?1.38:1);
 if(a.combat)heading=a.facing??(a.foe===war.away?.72:-2.36);
 else if(a.px!=null&&(a.x!==a.px||a.y!==a.py))heading=Math.atan2(a.x-a.px,a.y-a.py);
 const attack=a.combat&&a.strikeUntil>war.battle.time?Math.sin((a.strikeUntil-war.battle.time)*Math.PI/.4):0;
 const moving=a.combat?a.moved!=null&&war.battle.time-a.moved<.5:a.px!==a.x||a.py!==a.y;
 const swing=moving?.26*Math.sin(clock*10):0;
 if(animal){
 part('gem',0xb56837,0,.49,0,.87,.49,.5);
 for(let i of [-1,1])for(let j of [-1,1])box(wood,.23*i,.21,.13*j,.09,.43,.09,0,0,i*j*swing);
 box(0xb56837,.3,.76,0,.22,.52,.25,0,0,-.4);
 part('gem',0xd99854,.44,.96,0,.42,.33,.32);
 for(let s of [-1,1])box(wood,.36,1.14,s*.14,.06,.36,.06,0,s*.39,.3);
 return
 }
 const robe=hero?[0xe9761c,0x239248,0x9141b3][state.world.hero]:a.combat?(a.foe?0xb3282c:0x1467a5):[0xc96229,0x18868c,0x597c32][a.role];
 const skin=0xffbc81,bob=Math.abs(swing)*.2;
 for(let s of [-1,1]){
 box(0x483331,s*.125,.19,0,.18,.37,.22,0,s*swing);
 part('gem',robe,s*.25,.56+bob,0,.21,.33,.24);
 box(skin,s*.25,.42+bob,-s*swing,.15,.17,.17)
 }
 box(robe,0,.5+bob,0,.42,.43,.35);
 box(wood,0,.38+bob,0,.45,.085,.38);
 box(gold,0,.38+bob,.2,.11,.08,.04);
 box(skin,0,.915+bob,0,.46,.44,.44);
 for(let i of [-1,1])box(0x362a26,i*.11,.91+bob,.225,.052,.082,.03);
 part('round',a.combat?robe:gold,0,1.14+bob,0,.66,.23,.66);
 part('round',hero?gold:a.combat?iron:log,0,1.05+bob,0,.73,.067,.73);
 if(hero){
 box(robe,0,.56,-.27,.53,.73,.09,0,-.18);
 part('gem',gold,0,1.36,0,.19,.3,.19);
 }
 if(hero&&state.world.hero===2){
 box(wood,.36,.68,.18,.06,1.26,.06);
 part('gem',0x69ffdf,.36,1.37,.18,.28,.39,.28)
 }else if(a.range>2){
 for(let s of [-1,1])box(wood,.38,.65+s*.22,.19,.064,.56,.06,0,s*.55)
 }else if(a.combat){
 box(0xe4f0ff,.41,.76-.24*attack,.26+.26*attack,.1,.79,.07,0,.27+attack*1.35,-.32);
 box(gold,.31,.48,.21,.33,.075,.09);
 part('round',gold,-.26,.52,.22,.47,.12,.47,0,Math.PI/2);
 part('round',robe,-.26,.52,.3,.36,.06,.36,0,Math.PI/2)
 }else if(a.task&&!['Свободен','Отдых'].includes(a.task)){
 box(wood,.34,.62,.2,.06,.61,.06,0,.4,-.23);box(iron,.41,.87,.31,.26,.17,.08)
 }
}
const cameraRay=new T.Raycaster(),vec=new T.Vector3(),ndc=new T.Vector2(),floor=new T.Plane(new T.Vector3(0,1,0),0);
let lastShadow=-1,yaw=0,angle=0,lastKey='',width=0,height=0,treeVersion=0;
function view(){
 const f=32.527*z;
 camera.left=-W/2/f;camera.right=-camera.left;camera.top=H*.52/f;camera.bottom=-H*.48/f;
 camera.position.set(cx+70*Math.sin(angle+Math.PI/4),45,cy+70*Math.cos(angle+Math.PI/4));
 camera.lookAt(cx,0,cy);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function ray(x,y){
 ndc.set(2*x/W-1,1-2*y/H);cameraRay.setFromCamera(ndc,camera)
}
function gridPoint(x,y){
 ray(x,y);cameraRay.ray.intersectPlane(floor,vec);return [vec.x,vec.z]
}
function pick(x,y){
 ray(x,y);
 const hits=cameraRay.intersectObjects([...fixed.meshes.values(),...dynamic.meshes.values()],false);
 for(const h of hits){
 const o=h.object.userData.items[h.instanceId];
 if(o&&(o.t||o.animal||o.i!=null))return o
 }
}
function screen(x,y,z){
 vec.set(x,y,z).project(camera);return [(1+vec.x)*W/2,(1-vec.y)*H/2]
}
function tag(x,y,z,txt,col,ratio){
 const [u,v]=screen(x,y,z);
 if(u<0||u>W||v<0||v>H)return;
 c.save();c.translate(u,v);
 if(ratio!=null){line('#203340',5,-14,0,14,0);line(col,3,-14,0,-14+28*ratio,0)}
 if(txt)label(ratio!=null?-15:0,txt,col);
 c.restore()
}
// The shore is defined in the same isometric coordinates as the saved resource map.
const lakeShape=new T.Shape();
for(let i=0;i<80;i++){
 let u=Math.cos(i*Math.PI/40),v=Math.sin(i*Math.PI/40),r=.94;
 while(pond(49+186*r*u,266+79*r*v)>.88)r-=.01;
 let x=49+186*r*u,y=266+79*r*v;
 lakeShape[i?'lineTo':'moveTo'](16+y/23+x/46,-16-y/23+x/46)
}
const lake=new T.Mesh(new T.ShapeGeometry(lakeShape),new T.MeshPhongMaterial({color:0x249cab,shininess:35,specular:0x75dede}));
lake.rotation.x=-Math.PI/2;lake.position.y=.016;lake.receiveShadow=true;scene.add(lake);
const gridHelper=new T.GridHelper(32,32,0xffffbf,0xffffff);gridHelper.position.set(16,.025,16);gridHelper.material.transparent=true;gridHelper.material.opacity=.42;scene.add(gridHelper);
function focus(b,color){
 const n=size(b);origin(b.x+n/2,b.y+n/2);
 for(let s of [-1,1]){lit(color,s*n/2,.21,0,.09,.06,n);lit(color,0,.21,s*n/2,n,.06,.09)}
}
function draw3D(){
 if(width!==W||height!==H){
 width=W;height=H;renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(W,H,false)
 }
 angle+=(yaw-angle)*.18;
 view();
 ctx.clearRect(0,0,W,H);
 const D=state.world,dark=D.weather?Math.max(0,Math.cos(D.day*Math.PI/450)):0;
 sun.position.set(Math.round(cx)-13,24,Math.round(cy)+12);sun.target.position.set(Math.round(cx),0,Math.round(cy));
 sun.intensity=2.05-dark*1.72;sky.intensity=1.77-dark*.89;
 sky.color.setRGB(1-dark*.68,.95-dark*.51,.92);
 const regionX=Math.round(cx/4)*4,regionZ=Math.round(cy/4)*4;
 const radius=4*Math.ceil((6+Math.hypot(W/2,H)/(32.5*z))/4);
 const bases=war.buildings(),key=[regionX,regionZ,radius,war.active,war.away,treeVersion,mode?.old?.x,mode?.old?.y,...bases.map(b=>[b.t,b.x,b.y,b.l,b.broken,b.hp===0].join(':'))].join('|');
 if(key!==lastKey){
 lastShadow=-1;lastKey=key;layer=fixed;fixed.begin();
 for(const a of trees)if(!a.cut&&Math.abs(a.i-regionX)<radius&&Math.abs(a.j-regionZ)<radius&&!(war.away&&a.i>=7&&a.i<=24&&a.j>=7&&a.j<=24))forest(a);
 for(const b of bases)if(b!==mode?.old)structure(b);
 fixed.end()
 }
 layer=dynamic;dynamic.begin();
 for(const b of bases){
 if(b===mode?.old)continue;
 const x=b.x+size(b)/2,v=b.y+size(b)/2,h=b.t==='hq'?4.7:b.t==='tower'?4.25:b.t==='farm'?1.3:b.t==='wall'?1.65:size(b)*1.13;
 origin(x,v,b);
 if(b.t==='hq'){
 for(let i=0;i<6;i++)box(war.away?0xba252f:0xed4524,-.28+i*.115,4.36+.055*Math.sin(clock*4-i*.64),-.36,.124,.38,.05)
 }
 if(!b.broken&&b.l&&['house','forge'].includes(b.t))for(let i=0;i<3;i++){
 const f=(clock*.31+i/3)%1;
 part('gem',0xdedbc8,-.43+f*.42,2.38+f,.12,.21-f*.15,.19-f*.15,.2-f*.15)
 }
 if(war.active){
 if(b.hp&&(b.t==='hq'||b.hp<b.max))tag(x,h,v,'',war.away?'#ff7562':'#70ffb3',b.hp/b.max)
 }else if(b.broken||b.end||b.n>=1)tag(x,h,v,b.broken?'Ремонт':b.end?seconds(b)+' с':'+'+Math.floor(b.n),'#ffdf89')
 }
 const arr=[];world.list(arr);
 for(const {actor:a,x,y} of arr){
 const u=16+y/23+x/46,v=16+y/23-x/46;
 if(a.job){tag(u,1.9,v,a.j.worker==null?'…':Math.ceil(a.j.left)+' с','#ffdf89');continue}
 actor(a,u,v);
 if(a.combat)tag(u,a.hero||a.type===6?2.36:1.55,v,a.hero?world.commander()+(war.battle.rage>war.battle.time?' ×2':''):a.type===6?'Вожак':'',a.foe?'#ff7057':'#6ff6bf',a.hp/a.max)
 }
 if(war.active){
 const point=a=>a.t?[a.x+size(a)/2,1.8,a.y+size(a)/2]:[a.x+.5,.8,a.y+.5];
 for(const s of war.battle.shots)line('#ffe892',2,...screen(...point(s.a)),...screen(...point(s.b)))
 }else if(!mode&&world.site){
 const [x,y]=world.site;tag(x+.5,1.6,y+.5,'?','#ffda7c')
 }
 origin(0,0);
 for(let i=0;i<42;i++){
 const a=i*13%36/36*6.28,r=1.4+(i*19%25)/10;
 const u=Math.cos(a)*r,v=Math.sin(a)*r*.8;lit(0x90e3d8,28.63+u+v+.14*Math.sin(clock+i),.034,26.5-u+v,.27,.012,.043,-.785)
 }
 gridHelper.visible=!!mode;
 if(mode){
 const b=mode.b,ok=valid(b);structure(b);focus(b,ok?0x4aff6d:0xff2525);
 tag(b.x+size(b)/2,size(b)*1.3,b.y+size(b)/2,ok?'Можно поставить':'Место занято',ok?'#94ff97':'#ff8787')
 }else if(selected)focus(selected,0xffdf55);
 dynamic.end();
 if(clock-lastShadow>(war.active?.08:.2)||mode){
 renderer.shadowMap.needsUpdate=true;lastShadow=clock
 }
 renderer.render(scene,camera);
 if(D.weather&&D.day%150>119)for(let i=0;i<95;i++){
 const x=i*157%W,y=(i*67+D.day*440)%H;line('#dbefff88',1,x,y,x-5,y+14)
 }
}
canvas.id='glScene';canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
map.before(canvas);
const rotate=document.createElement('button');rotate.setAttribute('aria-label','Повернуть карту');rotate.textContent='↻';rotate.onclick=()=>yaw+=Math.PI/2;
$('aside').append(rotate);
return {draw:draw3D,pick,grid:gridPoint,invalidate(){treeVersion++},reset(){yaw=angle=0}}
}
