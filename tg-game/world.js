'use strict';
const world=(()=>{
const person=i=>({name:['Марта','Ян','Лина','Тор','Ива','Лев','Роза','Тим'][i%8]+(i>=8?' '+i:''),x:15,y:18,food:100,energy:100,xp:0,role:i%3});
const D=state.world??={people:Array.from({length:Math.max(used(),3)},(_,i)=>person(i)),jobs:[],cut:{},stock:[0,0,0,0,0],queue:[],tech:[],day:240,scout:0,hero:0,xp:0,gear:0,wins:0,weather:true};
D.trophies??=0;
function staff(){
 const taken=new Set();
 for(const b of state.b){
 if(!b.w||!D.people[b.staff]||taken.has(b.staff)){delete b.staff;continue}
 taken.add(b.staff)
 }
 for(const b of state.b.filter(b=>b.w&&b.staff==null)){
 const available=D.people.map((_,i)=>i).filter(i=>!taken.has(i));
 b.staff=available.find(i=>!D.jobs.some(j=>j.worker===i))??available[0];taken.add(b.staff)
 }
 for(const j of D.jobs)if(taken.has(j.worker))delete j.worker
}
staff();
const sites=[[8,9],[22,9],[9,21],[25,15],[15,6],[17,25]];
const siteNames=['Старая застава','Каменистый ручей','Брошенная шахта','Северный перевал','Руины храма','Хижина рыбака'];
const tags=['Лесоруб','Шахтёр','Следопыт'],goods=['Доски','Руда','Железо','Клинки','Шкуры'],heroes=['Гаррет','Элира','Мира'];
const root=$('main');
root.insertAdjacentHTML('beforeend',`<button id="worldBtn" onclick="panel('world')">${icon('scroll')}Мир</button><div id="siege" hidden class="box"></div>
<style>
#worldBtn,#siege{position:absolute;left:10px;bottom:calc(var(--bot) + 108px)}
#worldBtn{flex-direction:column;font-size:12px;padding:5px 9px}
main:has(section:not([hidden]),#place:not([hidden]),#siege:not([hidden])) #worldBtn,main:has(#siege:not([hidden])) :is(nav,aside,header,#quest,#raid){display:none}
#siege{bottom:var(--bot);width:min(95%,460px);padding:10px}
@media(max-height:500px){#worldBtn{bottom:calc(var(--bot) + 60px);flex-direction:row}}
</style>`);
const nodes=trees.filter(t=>t.i>=0&&t.j>=0&&t.i<32&&t.j<32);
const keyOf=t=>t.i+','+t.j;
const objects=new Map(nodes.map(t=>[keyOf(t),t]));
const kind=t=>t.animal?2:t.stump?3:t.k<.1?1:t.k>.94?4:0;
const labels=['Рубка','Камень','Охота','Пень','Руда','Рыбалка','Разведка'];
const yields=['15 древесины','20 камня','20 еды и шкура','3 древесины','4 руды','15 еды','Тайник с ресурсами'];
for(const t of nodes){
 const k=keyOf(t);
 if(D.cut[k]){t.cut=D.cut[k]!==1;t.stump=!t.cut;if(t.cut)blocked.delete(k)}
}
const hq=()=>state.b[0];
function occupied(x,y){return state.b.find(b=>x>=b.x&&x<b.x+size(b)&&y>=b.y&&y<b.y+size(b))}
function free(x,y){return x>=0&&y>=0&&x<32&&y<32&&!blocked.has(x+','+y)&&!occupied(x,y)}
function near(x,y){
 for(let r=0;r<32;r++)for(let i=x-r;i<=x+r;i++)for(let j=y-r;j<=y+r;j++)if(free(i,j))return [i,j];
 return [15,18]
}
function route(a,x,y){
 const q=[[a.x,a.y,[]]],seen=new Set([a.x+','+a.y]);
 for(const [i,j,path] of q){
 if(Math.abs(x-i)+Math.abs(y-j)<=1)return path;
 for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){
 let k=u+','+v;if(!seen.has(k)&&free(u,v)){seen.add(k);q.push([u,v,[...path,[u,v]]])}
 }
 }
}
let target,last=0,stepTime=0;
function addJob(x,y,k){
 if(D.jobs.some(j=>j.x===x&&j.y===y)||D.jobs.length>=24)return false;
 D.jobs.push({x,y,k,left:[8,9,6,3,10,9,15][k]});return true
}
function order(many){
 let n=0;
 for(let a of many?nodes.filter(t=>!t.cut&&kind(t)===kind(target)&&Math.hypot(t.i-target.i,t.j-target.j)<4):[target]){
 if(addJob(a.i,a.j,kind(a))){n++;if(a.animal)D.jobs.at(-1).animal=a.id}
 }
 closeUI();save();notify(n?'В очередь добавлено: '+n:'Уже назначено или очередь полна')
}
function wild(k){
 if(k===6&&D.scout>=6)return notify('Все тайники открыты');
 if(D.jobs.some(j=>j.k===k))return notify('Уже назначено');
 const [x,y]=near(...(k===5?[27,25]:sites[D.scout]));
 if(!addJob(x,y,k))return notify('Выбранная клетка уже занята');closeUI();save();notify(labels[k]+' в очереди')
}
function tap(x,y,picked){
 if(scene3D&&picked){
 if(picked.t)return false;
 target=picked;panel('wild');return true
 }
 let [i,j]=grid(x,y);
 if(D.scout<6){
 let [u,v]=sites[D.scout];
 if(Math.hypot(i-u-.5,j-v-.5)<.84){panel('world');return true}
 }
 if(scene3D)return false;
 const a=[...animals(),...nodes].filter(t=>!t.cut&&Math.abs(i-j-t.i+t.j)<.88&&i+j-t.i-t.j-1<1&&i+j-t.i-t.j-1>-(t.stump?1:t.h/13)).sort((a,b)=>b.y-a.y)[0];
 if(!a)return false;
 target=a;panel('wild');return true
}
function animals(){
 return [[11,16],[20,12],[13,21]].flatMap(([x,y],i)=>{
 if(D['animal'+i]>D.day)return [];
 const job=D.jobs.find(j=>j.animal===i);
 if(job){x=job.x;y=job.y}else [x,y]=near(x+Math.round(Math.sin(D.day/9+i)),y);
 let [u,v]=iso(x+.5,y+.5);return [{i:x,j:y,x:u,y:v,h:26,animal:true,id:i}]
 })
}
function cancel(i){D.jobs.splice(i,1);save();renderPanel()}
function deposit(i,n){state.r[i]=Math.min(cap(),state.r[i]+n)}
function finish(j){
 const {x,y,k}=j,t=objects.get(x+','+y);
 if(k===0||k===1||k===3||k===4){
 if(k===0){t.stump=true;D.cut[keyOf(t)]=1}
 else{t.cut=true;t.stump=false;D.cut[keyOf(t)]=D.day+240;blocked.delete(keyOf(t))}
 if(k===4)D.stock[1]+=4;else deposit(k===1?1:0,[15,20,0,3][k])
 }else if(k===6){D.scout++;deposit(3,25);deposit(0,40);D.stock[1]+=3}
 else{deposit(2,(k===5?15:20)*(operating('lodge')?2:1));if(k===2){D.stock[4]++;D['animal'+j.animal]=D.day+55}}
 scene3D?.invalidate();notify(labels[k]+' · '+yields[k]);D.jobs.splice(D.jobs.indexOf(j),1);save()
}
function work(){
 let assigned=new Set();
 for(const [i,a] of D.people.entries()){
 if(!free(a.x,a.y))[a.x,a.y]=near(a.x,a.y);
 const b=state.b.find(v=>v.w&&v.staff===i);
 if(b)a.rest=false;
 if(!b&&a.energy<5)a.rest=true;
 if(a.rest){a.energy+=1;if(a.energy>=100){a.rest=false;a.energy=100}a.task='Отдых';continue}
 if(!b&&a.food<25&&state.r[2]>=3){state.r[2]-=3;a.food=100}
 if(b){
 a.task=b.broken?'Нужен ремонт':types[b.t][0];
 if(!b.broken){
 let path=route(a,b.x,b.y);
 if(path?.length)[a.x,a.y]=path[0];
 }
 continue
 }
 a.task='Свободен';
 let jobs=D.jobs.filter(j=>!assigned.has(j)).sort((u,v)=>Number(v.worker===i)-Number(u.worker===i));
 for(const j of jobs){
 let path=route(a,j.x,j.y);
 if(!path)continue;
 assigned.add(j);j.worker=i;a.task=labels[j.k];
 if(path.length){[a.x,a.y]=path[0];break}
 a.energy-=.45;a.food=Math.max(0,a.food-.3);
 let bonus=a.role===[0,1,2,0,1,2,2][j.k]?1.5:1;
 j.left-=.32*bonus*(a.food?1:.5)*(1+Math.min(10,a.xp)*.04)*(D.tech.includes(0)&&[0,3].includes(j.k)?1.4:1);
 if(j.left<=0){a.xp++;finish(j)}
 break
 }
 }
 for(const j of D.jobs)if(!assigned.has(j))delete j.worker
}

const recipes=[
 ['Доски × 4','mill',0,10,0,4],['Железо × 2','forge',5,4,2,2],['Клинок','forge',6,2,3,1],
 ['Острые топоры · рубка и пни +40%','lab',4,4],['Баллистика · башни ×2','lab',6,2],['Броня · здоровье +20%','lab',8,2]
];
function craft(i){
 const [name,b,r,n]=recipes[i],store=r<4?state.r:D.stock,id=r<4?r:r-4;
 if(!sum(b))return startBuild(b);
 if(!operating(b))return notify('Сначала отремонтируйте здание');
 if(D.queue.length>=5||i>=3&&(D.tech.includes(i-3)||D.queue.some(q=>q.i===i)))return notify('Уже назначено или очередь полна');
 if(store[id]<n)return notify('Не хватает материалов');
 store[id]-=n;D.queue.push({i,end:Math.max(Date.now(),D.queue.at(-1)?.end||0)+6000});save();renderPanel()
}
function craftTick(){
 while(D.queue.length&&D.queue[0].end<=Date.now()){
 if(!operating(recipes[D.queue[0].i][1]))return;
 let [n,,, ,r,q]=recipes[D.queue.shift().i];
 if(r!=null)D.stock[r]+=q;else D.tech.push(recipes.findIndex(a=>a[0]===n)-3);
 notify('Готово · '+n);save()
 }
}
function action(k,i){
 if(k==='role'){let a=D.people[i];a.role=(a.role+1)%3}
 if(k==='join'){
 if(workers()>=1+2*sum('house'))return startBuild('house');
 if(state.r[2]<20)return notify('Нужно 20 еды');
 state.r[2]-=20;D.people.push(person(workers()))
 }
 if(k==='cloak'){
 if(D.stock[4]<2)return notify('Нужно две шкуры');
 D.stock[4]-=2;D.cloak=true
 }
 if(k==='gear'){
 if(!D.stock[3])return notify('Изготовьте клинок в кузнице');
 D.stock[3]--;D.gear++
 }
 if(k==='hero')D.hero=i;
 if(k==='weather')D.weather=!D.weather;
 save();renderPanel()
}
const act=(s,k,i=0)=>btn(s,'world.action(\''+k+'\','+i+')');
const link=(s,p)=>btn(s,"panel('"+p+"')");
function menu(p){
 let title='Живой мир',html='';
 if(p==='world'){
 html='<p>Коснитесь дерева, валуна или зверя на карте. Работают свободные жители. После рубки уберите пень.</p>'+
 row('Работы · '+D.jobs.length,'Свободно от производства: '+(workers()-used()),link('Очередь','jobs'))+
 row('Колонисты · '+workers(),'Профессии и потребности',link('Жители','folk'))+
 row('Промысел',(siteNames[D.scout]||'Все тайники открыты')+' · '+D.scout+'/6',btn('Рыба','world.wild(5)')+btn('Поиск','world.wild(6)'))+
 row('Ремесло','Материалы и исследования',link('Открыть','craft'))+
 row(heroes[D.hero],'Ур. '+level()+' · Клинки '+D.gear,link('Герои','hero'))+
 row('Осада · '+(D.wins+1),((D.wins+1)%3?'Защитите штаб.':'Вожак! Награда — клинок.')+' Повреждения требуют ремонта.',btn('Начать','war.start(-1)',true))+
 row('Сутки · 15 минут','Освещение и осадки',act(D.weather?'Вкл.':'Выкл.','weather'))
 }
 if(p==='jobs'){
 title='Очередь · '+D.jobs.length+'/24';
 html='<p>Если нет пути, освободите проход. Если все заняты, снимите работника с производства.</p>'+link('Производство','people')+
 D.jobs.map((j,i)=>row(labels[j.k]+' · '+j.x+', '+j.y,(D.people[j.worker]?.name||'Ожидает')+' · '+Math.ceil(j.left)+' с',btn('Отмена','world.cancel('+i+')'))).join('')
 }
 if(p==='wild'){
 let k=kind(target);title=labels[k];
 html='<p>'+yields[k]+' · Клетка '+target.i+', '+target.j+'</p><div class="actions">'+btn('Назначить','world.order(false)',true)+(k===2?'':btn('Все рядом','world.order(true)'))+'</div>'
 }
 if(p==='folk'){
 title='Колонисты · '+workers()+'/'+(1+2*sum('house'));
 html=act(workers()>=1+2*sum('house')?'Построить дом':'Принять за 20 еды','join')+'<p>Нажмите на профессию для смены. Профессия, сытость и силы влияют на ручные задания. На производстве действует постоянная скорость.</p>'+D.people.map((a,i)=>row(a.name+' · '+(a.task||'Отдых'),'Опыт '+a.xp+' · Сытость '+Math.floor(a.food)+'% · Силы '+Math.floor(a.energy)+'%',act(tags[a.role],'role',i))).join('')
 }
 if(p==='craft'){
 title='Мастерская';
 html='<p>'+goods.map((n,i)=>n+' '+D.stock[i]).join(' · ')+'</p><p>Очередь '+D.queue.length+'/5 · '+D.queue.map(q=>recipes[q.i][0]).join(', ')+'</p>'+
 recipes.map(([name,b,r,n],i)=>row(name,types[b][0]+' · '+[...names,...goods][r]+' × '+n,i>=3&&D.tech.includes(i-3)?'Готово':btn(sum(b)?'Заказать':'Строить','world.craft('+i+')'))).join('')
 }
 if(p==='hero'){
 title='Герои · ур. '+level();
 html='<p>Общий опыт отряда: '+D.xp+'. Каждые две победы дают +5% силы до 10 уровня. Каждый клинок добавляет 5%.</p>'+
 heroes.map((n,i)=>row(n,['Боевой клич · двойной урон на 5 с','Град стрел · 55 урона всем врагам','Исцеление · +75 здоровья отряду'][i],D.hero===i?'В строю':act('Выбрать','hero',i))).join('')+row('Клинки · '+D.gear,'В запасе '+D.stock[3],act('Надеть','gear'))+row('Плащ следопыта','2 шкуры · +10% к силе',D.cloak?'Надет':act('Сшить','cloak'))+link('Кузница','craft')
 }
 return {title,html}
}
function level(){return Math.min(10,1+Math.floor(D.xp/2))}
function strength(){return 1+(D.cloak?.1:0)+.05*(level()-1+D.gear)}
function repair(i){
 if(!state.b[i].broken||state.r[0]<5)return notify('Нужно 5 древесины');
 state.r[0]-=5;state.b[i].broken=false;save();renderPanel()
}
function update(t){
 const dt=Math.max(0,Math.min(.35,(t-last)/1000));last=t;
 stepTime+=dt;D.day+=dt;
 if(stepTime<.32)return;
 stepTime-=.32;craftTick();
 if(!war.active||war.away){
 for(const a of D.people){a.px=a.x;a.py=a.y}
 work()
 }
 for(const k in D.cut){
 let a=objects.get(k);
 if(a?.cut&&a.k>=.1&&a.k<=.94&&D.cut[k]<=D.day&&free(a.i,a.j)&&!D.people.some(p=>p.x===a.i&&p.y===a.j)){
 a.cut=false;scene3D?.invalidate();blocked.add(k);delete D.cut[k]
 }
 }
}
function tree(a){
 if(a.stump){box(a.x,a.y,9,7,'#ffd991','#9b572f','#73472c');return}
 if(a.k>.94&&objects.has(keyOf(a))){
 box(a.x,a.y,18,14,'#738692','#485966','#324351');
 for(let i=-1;i<=1;i++)diamond('#ef9b51',a.x+i*8,a.y-15,5)
 }else pine(a)
}
function list(arr){
 if(!war.active){
 for(const a of D.people){
 const f=Math.min(1,stepTime/.32),mix=(from,to)=>from==null||Math.abs(from-to)>1?to:from+(to-from)*f;
 arr.push({actor:a,...point({x:mix(a.px,a.x),y:mix(a.py,a.y)})})
 }
 for(const t of animals())arr.push({actor:t,x:t.x,y:t.y})
 for(const j of D.jobs)arr.push({actor:{job:true,j},...point(j)})
 }else war.list(arr)
}
function point(a){let [x,y]=iso(a.x+.5,a.y+.5);return {x,y}}
function drawActor({actor:a,x,y}){
 c.save();c.translate(x,y);
 if(a.combat){war.paintUnit(a)}else if(a.job){label(-44,a.j.worker==null?'…':Math.ceil(a.j.left)+' с','#ffcc57')}
 else if(a.animal){
 oval('#35452d55',0,2,16,5);
 for(let i of [-8,8])line('#684124',3,i,1,i,-11);
 oval('#ac6033',0,-11,14,7);oval('#e29b56',11,-18,6,7);
 line('#603522',2,9,-20,5,-29,2,-30);line('#603522',2,12,-20,16,-28)
 }else{
 oval('#29453166',0,1,8,4);line('#473a33',8,0,0,0,-10);
 oval(['#be6724','#147e95','#54812d'][a.role],0,-9,7,7);
 oval('#ffc486',0,-17,6,6);oval('#ffb643',0,-21,7,4);
 if(labels.includes(a.task))line('#eff3e9',3,6,-6,12,-18+Math.sin(clock*9)*6);


 }
 c.restore()
}
function sky(){
 if(war.active){war.effects();return}
 if(!war.active&&!mode){
 const [dx,dy]=iso(cx,cy);
 sites.forEach(([i,j],idx)=>{
 if(idx<D.scout)return;
 let [u,v]=iso(i+.5,j+.5),x=W/2+(u-dx)*z,y=H*.52+(v-dy)*z;
 const r=z*76;
 let gradient=c.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,'#2e4657cd');gradient.addColorStop(1,'#506c7400');
 c.fillStyle=gradient;c.fillRect(x-r,y-r,2*r,2*r);
 if(idx===D.scout){c.save();c.translate(x,y);label(-7,'?','#ffda7c');c.restore()}
 })
 }
 if(!D.weather)return;
 let darkness=Math.max(0,Math.cos(D.day*Math.PI/450));
 c.fillStyle='rgba(12,21,66,'+darkness*.52+')';c.fillRect(0,0,W,H);
 if(darkness>.1){
 const [dx,dy]=iso(cx,cy);
 for(let b of state.b)if(['house','hq','store','forge'].includes(b.t)){
 let [x,y]=pos(b);x=W/2+(x-dx)*z;y=H*.52+(y-dy-12)*z;
 let r=47*z,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,191,73,'+darkness*.87+')');g.addColorStop(1,'#ffb34600');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 }
 if(D.day%150>119)for(let i=0;i<95;i++){
 let x=i*157%W,y=(i*67+D.day*440)%H;line('#dbefff88',1,x,y,x-5,y+14)
 }
}
return {get site(){return sites[D.scout]},staff,menu,order,wild,tap,action,craft,cancel,tree,list,drawActor,sky,update,repair,strength,commander:()=>heroes[D.hero],get siege(){return !!war.active}}
})();
