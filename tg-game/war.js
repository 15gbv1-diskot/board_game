'use strict';
const war=(()=>{
 const data=state.war??={army:[2,1,0],stars:[0,0,0,0,0],defenses:0,rank:0,claimed:0,hired:0};
 const units=[
 // name, hit points, damage, reach, speed, interval, recruitment cost
 ['Мечник',105,17,28,47,.82,[8,0,15,0]],
 ['Лучник',62,16,128,40,1.05,[15,0,18,0]],
 ['Страж',215,20,34,32,1.1,[0,20,25,5]],
 ['Разбойник',65,12,25,42,.95],
 ['Охотник',48,11,115,36,1.25],
 ['Громила',170,23,32,31,1.22],
 ['Вожак',360,36,42,32,1.15]
 ];
 const stages=[
 // initial defenders and timed reinforcements
 ['Лисья тропа',155,[[3,3],[3]]],
 ['Волчий брод',250,[[3,4,3],[4,3],[3]]],
 ['Каменный лог',340,[[3,5,4],[4,3,4],[5,3]]],
 ['Красный частокол',450,[[4,5,5,4],[5,4,3],[4,5,4]]],
 ['Крепость вожака',600,[[4,6,4,3],[5,4,5],[5,3,4,3]]]
 ];
 const glyph=[
 shapes.army,
 '<path d="M6 4Q40 6 36 34L6 4" fill="none" stroke="#f6c164" stroke-width="4"/><path d="M4 36L31 9M24 7L34 5 31 16" stroke="#fff1cd" stroke-width="3"/>',
 shapes.shield,
 '<path d="M7 5L33 31M7 31L33 5M24 5H33V14M24 31H33V22" fill="none" stroke="#ffb465" stroke-width="4"/>',
 '<path fill="#79e3ab" d="M14 3H26V14H37V26H26V37H14V26H3V14H14Z"/>'
 ];
 glyph.forEach((g,i)=>shapes['u'+i]=g);
 const count=()=>data.army.reduce((a,b)=>a+b,0),limit=()=>Math.min(15,5+3*operating('barracks'));
 const won=()=>data.stars.filter(Boolean).length;
 const goals=['Наймите бойца','Победите в вылазке','Отбейте нападение','Одолейте вожака'];
 const goal=()=>goals[data.claimed]||'Все рубежи взяты';
 const eligible=()=>[data.hired,won(),data.defenses+state.world.wins,data.stars[4]||state.world.trophies][data.claimed];
 const wrap=(s)=>'<div class="actions">'+s+'</div>';
 const loot=i=>i<0?[40,35,45,20]:[40+i*18,25+i*12,32+i*10,12+i*6];
 const repeat=i=>i>=0&&data.stars[i]?loot(i).map(n=>Math.ceil(n/3)):loot(i);
 const ready=()=>data.recover>Date.now()?Math.ceil((data.recover-Date.now())/1000):0;
 let raidText='';
 function hud(){
 const key=count()+' · '+won()+' · '+ready();
 if(key!==raidText){
 raidText=key;$('#raid').innerHTML=icon('army')+'<span>В поход<small>'+(ready()?'Отдых '+ready()+' с':'Отряд · '+count())+'</small></span>'
 }
 }
 function menu(p){
 if(p==='questWar')return {title:'Боевой путь',html:goals.map((g,i)=>row(g,i<data.claimed?'Награда получена':'+20 серебра · +30 еды',i===data.claimed?btn(eligible()?'Забрать':'Вперёд',eligible()?'war.claim()':i===0?"panel('army')":"panel('campaign')",true):'')).join('')};
 if(p==='army'){
 let html='<small>Бойцы остаются в отряде. Раненые отдыхают после боя.</small>';
 units.slice(0,3).forEach(([name,hp,damage,range,,,price],i)=>{
 html+='<div class="row"><div class="emblem">'+icon('u'+i)+'</div><span>'+name+' × '+data.army[i]+'<small>'+hp+' здоровья · '+damage+' урона<br>'+cost(price)+'</small></span>'+
 (count()>=limit()&&data.army[i]?btn('Отпустить','war.release('+i+')'):i===2&&!operating('barracks')?btn('Казарма',"startBuild('barracks')"):btn('Нанять','war.hire('+i+')',afford(price)&&count()<limit()))+'</div>'
 });
 html+=row('Закалка · '+data.rank+'/5','+10% к силе и здоровью за ранг',data.rank<5?btn((30+20*data.rank)+' сер.','war.train()'):'');
 if(count()>=limit())html+=count()<15?row('Отряд заполнен','Казарма даст ещё 3 места',btn('Строить',"startBuild('barracks')")):'<p>Полный отряд</p>';
 html+=wrap(btn('Задания',"panel('questWar')")+btn('В поход',"panel('campaign')",true));
 return {title:'Армия · '+count()+' / '+limit(),html}
 }
 let html=row('Отряд · '+count()+' бойцов',ready()?'Восстановление · '+ready()+' с':'Закалка · '+data.rank,btn('Найм',"panel('army')"));
 html+=row(world.commander(),'Герой отряда',btn('Сменить',"panel('hero')"));
 html+=row('Оборона поселения','Защитите свой штаб',btn('Оборона','war.start(-1)'));
 html+='<p>Разрушьте штаб за 90 с. Звёзды за победу, бой за 45 с и отсутствие раненых.</p>';
 stages.forEach(([name,hp,waves],i)=>{
 let locked=i>won();
 html+='<div class="mission '+(locked?'locked':'')+'"><b>'+(i+1)+'</b><span>'+name+'<small>'+(locked?'Пройдите предыдущий лагерь':hp+' прочности · '+waves.flat().length+' врагов<br>'+cost(repeat(i)))+'</small><b>'+'★'.repeat(data.stars[i])+'</b></span>'+(locked?'—':btn('Штурм','war.start('+i+')',i===won()))+'</div>'
 });
 return {title:'Поход · '+won()+'/5',html}
 }
 function claim(){
 if(!eligible())return;
 if(state.r[3]+20>cap()||state.r[2]+30>cap())return notify('Освободите место на складе');
 state.r[2]+=30;state.r[3]+=20;data.claimed++;save();renderPanel();notify('Получено 20 серебра и 30 еды')
 }
 function release(i){
 if(count()<limit()||!data.army[i])return;
 if(!confirm('Отпустить бойца без возврата ресурсов?'))return;
 data.army[i]--;save();renderPanel()
}
function hire(i){
 if(count()>=limit())return notify('Отряд заполнен');
 if(i===2&&!operating('barracks'))return;
 const price=units[i][6];
 if(!afford(price))return notify('Не хватает ресурсов');
 pay(price);data.army[i]++;data.hired++;save();renderPanel();notify(units[i][0]+' в строю!')
 }
 function train(){
 let n=30+20*data.rank;
 if(data.rank>=5||state.r[3]<n)return notify('Не хватает серебра');
 state.r[3]-=n;data.rank++;save();renderPanel()
 }
 function building(t){
 if(t==='tower'){
 box(0,-6,25,52,'#d7c6a8','#bdab91','#8b7b72');
 for(let i=0;i<3;i++)line('#685045',4,-9,-18-i*14,-9,-24-i*14);
 cabin(0,-57,30,17);flag(0,-99)
 }else{
 cabin(0,-5,46,32,true);
 for(let i=-1;i<=1;i++){line('#633f2b',3,20+i*10,16-i*5,20+i*10,-19-i*5);diamond('#e4f6ed',20+i*10,-22-i*5,6)}
 flag(0,-77)
 }
 }
// Both sides use the same grid, targeting, damage and recovery rules.
let battle=null;
const skills=['Боевой клич','Град стрел','Исцеление'];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const buildings=()=>battle?battle.base:state.b;
function position(a){
 if(a.t)return pos(a);
 const f=a.moved==null?1:Math.min(1,(battle.time-a.moved)/.4);
 return iso((a.px??a.x)*(1-f)+a.x*f+.5,(a.py??a.y)*(1-f)+a.y*f+.5)
}
function obstacle(x,y){
 return battle.base.find(b=>b.hp>0&&x>=b.x&&x<b.x+size(b)&&y>=b.y&&y<b.y+size(b))
}
function open(x,y){
 return x>=0&&y>=0&&x<32&&y<32&&!obstacle(x,y)&&
 (battle.away&&x>=7&&x<=24&&y>=7&&y<=24||!blocked.has(x+','+y))
}
function spawn(type,x,y,hero=false){
 const g=battle,foe=type>=3;
 const [,hp,damage,range,speed,delay]=units[type];
 let best=Infinity,cell;
 for(let i=0;i<32;i++)for(let j=0;j<32;j++){
 let d=(i-x)**2+(j-y)**2;
 if(d<best&&open(i,j)&&!g.units.some(u=>u.x===i&&u.y===j)){best=d;cell={x:i,y:j}}
 }
 if(!cell)return;
 const mult=foe?(g.away?1:1+.08*Math.min(15,state.world.wins)):1+data.rank*.1;
 const max=Math.round((hero?180:hp)*mult*(!foe&&state.world.tech.includes(2)?1.2:1));
 const a={...cell,combat:true,hero,foe,type,hp:max,max,delay,range:range>50?5:1.5,speed:45/speed,
 damage:damage*mult*(foe?1:world.strength()),next:0};
 if(hero)g.hero=a;
 g.units.push(a)
}
function wave(){
 let g=battle,group=g.waves[g.wave++],h=g.base[0];
 group.forEach((type,i)=>{
 const angle=(g.wave*1.9+i*.42);
 if(g.away)spawn(type,15+i-group.length/2,15);
 else spawn(type,h.x+2+7*Math.cos(angle),h.y+2+7*Math.sin(angle))
 })
}
function start(i){
 if(battle||i>won()||ready())return notify('Отряд отдыхает ещё '+ready()+' с');
 closeUI();scene3D?.reset();
 const away=i>=0,d=state.world.wins;
 let base=away?[make('hq',12,12)]:state.b.map(b=>({...b,source:b}));
 if(away){
 if(i>0)base.push(make('tower',16,12));
 if(i>=2)for(let k=0;k<3+i;k++)base.push(make('wall',12+k,16));
 if(i>=3)base.push(make('tower',10,14));
 }
 for(const b of base){
 b.max=b.t==='hq'?(away?stages[i][1]:260+b.l*40):b.l*(b.t==='wall'?75:120);
 b.hp=b.broken?0:b.max;b.next=0
 }
 const h=base[0];
 battle={away,i,base,units:[],shots:[],time:0,last:0,acc:0,cd:0,rage:0,wave:0,lost:0,
 waves:away?stages[i][2]:[[3,3],[3,4],[(d+1)%3?5:6,3]],name:away?stages[i][0]:'Оборона · '+(d+1)};
 cx=away?16:h.x+2;cy=away?16:h.y+2;
 z=Math.min(1.7,W/(away?480:590),H/520);
 wave();
 $('#siege').hidden=false;
 formation(1)
}
function formation(side){
 const g=battle,h=g.base[0];
 g.setup=true;g.units=g.units.filter(u=>u.foe);g.hero=null;
 const [x,y]=(g.away?[[13,20],[19,19],[20,13]]:[[h.x-2,h.y+3],[h.x+4,h.y+4],[h.x+3,h.y-2]])[side];
 spawn([0,1,1][state.world.hero],x,y,true);
 data.army.forEach((n,t)=>{for(let k=0;k<n;k++)spawn(t,x+(t===1?1:-1),y+k-1)});
 const ui=$('#siege');ui.hidden=false;
 ui.innerHTML='<span>'+g.name+' · Расстановка</span><div class="actions">'+['Слева','Центр','Справа'].map((s,i)=>btn(s,'war.formation('+i+')',side===i)).join('')+'</div><div class="actions">'+btn('В бой','war.begin()',true)+btn('Назад','war.back()')+'</div>'
}
function back(){battle=null;$('#siege').hidden=true;centerMap();panel('campaign')}
function begin(){
 battle.setup=false;
 $('#siege').innerHTML='<span></span><div class="actions">'+btn(skills[state.world.hero],'war.cast()',true)+btn('Пауза','war.pause()')+'</div>';
 refresh()
}
function refresh(){
 const g=battle,h=g.base[0],left=Math.ceil(g.cd-g.time),buttons=$('#siege').querySelectorAll('button');
 $('#siege span').textContent=g.name+' · Штаб '+Math.ceil(h.hp/h.max*100)+'% · '+Math.ceil(90-g.time)+' с';
 buttons[0].disabled=!g.paused&&(!g.hero?.hp||left>0);
 buttons[0].textContent=g.paused?'Отступить':!g.hero?.hp?'Герой ранен':skills[state.world.hero]+(left>0?' · '+left:'');
 buttons[1].textContent=g.paused?'Продолжить':'Пауза'
}
function pause(){if(battle?.setup)return back();if(battle){battle.paused=!battle.paused;battle.last=0;refresh()}}
function cast(){
 let g=battle;if(!g)return;
 if(g.paused)return finish(false);
 if(!g.hero?.hp||g.cd>g.time)return;
 g.cd=g.time+12;
 if(state.world.hero===0)g.rage=g.time+5;
 else for(const a of g.units){
 if(state.world.hero===1&&a.foe)hit(g.hero,a,55);
 if(state.world.hero===2&&!a.foe)a.hp=Math.min(a.max,a.hp+75)
 }
 g.units=g.units.filter(a=>a.hp);refresh()
}
function hit(a,b,n){
 const g=battle;
 b.hp=Math.max(0,b.hp-n);
 if(!b.hp){
 if(b.source&&b.t!=='hq')b.source.broken=true;
 if(b.combat&&!b.foe)g.lost++
 }
 if(a.combat){a.facing=Math.atan2(b.x-a.x,b.y-a.y);a.strikeUntil=g.time+.4}
 g.shots.push({a,b,end:g.time+.19})
}
function nearest(a,arr){return arr.reduce((b,u)=>!b||distance(a,u)<distance(a,b)?u:b,null)}
function advance(a,target){
 const g=battle;
 // Walk around terrain and buildings. Breach the closest obstacle if sealed in.
 const queue=[a],seen=new Set([a.x*32+a.y]);let breach=null;
 for(const p of queue){
 if(distance(p,target)<=a.range){
 if(p.first){a.px=a.x;a.py=a.y;a.moved=g.time;a.facing=Math.atan2(p.first.x-a.x,p.first.y-a.y);a.x=p.first.x;a.y=p.first.y}
 return
 }
 for(const [x,y] of [[p.x+1,p.y],[p.x-1,p.y],[p.x,p.y+1],[p.x,p.y-1]]){
 let id=x*32+y;if(seen.has(id)||x<0||y<0||x>=32||y>=32)continue;
 seen.add(id);
 if(open(x,y))queue.push({x,y,first:p.first||{x,y}});
 else if(a.foe!==g.away&&obstacle(x,y)&&(!breach||distance({x,y},target)<distance(breach,target)))breach={x,y,first:p.first}
 }
 }
 if(breach){
 if(breach.first)Object.assign(a,breach.first);
 else hit(a,obstacle(breach.x,breach.y),a.damage)
 }
}
function step(){
 const g=battle,h=g.base[0];g.time+=.1;
 if(g.wave<g.waves.length&&g.time>=g.wave*5)wave();
 for(const a of g.units){
 if(!a.hp||a.next>g.time)continue;
 const enemy=nearest(a,g.units.filter(u=>u.hp&&u.foe!==a.foe));
 let target=enemy;
 if(a.foe!==g.away&&(!enemy||distance(a,enemy)>6)){
 const base=nearest(a,g.base.filter(b=>b.hp&&b.t==='tower'&&distance(a,b)<=5))||h;
 target={x:clamp(a.x,base.x,base.x+size(base)-1),y:clamp(a.y,base.y,base.y+size(base)-1),base}
 }
 if(!target)continue;
 if(distance(a,target)<=a.range){
 hit(a,target.base||target,a.damage*.73*(!a.foe&&g.rage>g.time?2:1));a.next=g.time+a.delay*1.35
 }else{advance(a,target);a.next=g.time+.48*a.speed}
 if(!h.hp)break
 }
 for(const b of g.base)if(b.t==='tower'&&b.hp&&b.next<=g.time){
 let a=nearest(b,g.units.filter(u=>u.hp&&u.foe!==g.away));
 if(a&&distance(a,b)<=6){hit(b,a,b.l*12*(!g.away&&state.world.tech.includes(1)?2:1));b.next=g.time+1}
 }
 g.units=g.units.filter(a=>a.hp);
 g.shots=g.shots.filter(s=>s.end>g.time);
 if(!h.hp)return finish(g.away);
 if(!g.away&&g.wave===g.waves.length&&!g.units.some(a=>a.foe))return finish(true);
 if(g.time>=90||g.away&&!g.units.some(a=>!a.foe))return finish(false);
 refresh()
}
function frame(t){
 let g=battle;if(!g||g.setup||g.paused)return;
 if(g.last)g.acc+=Math.min(.25,(t-g.last)/1000);
 g.last=t;
 while(battle&&g.acc>=.1){g.acc-=.1;step()}
}
function finish(win){
 const g=battle,d=state.world;
 let stars=win?1+Number(g.time<=45)+Number(!g.lost):0;
 let reward=win?repeat(g.i):[0,0,0,0];
 reward=reward.map((v,i)=>Math.min(v,cap()-state.r[i]));
 reward.forEach((v,i)=>state.r[i]+=v);
 if(win){
 d.xp++;
 if(g.away)data.stars[g.i]=Math.max(stars,data.stars[g.i]);
 else if(++d.wins%3===0){d.trophies++;d.stock[3]++}
 }
 data.recover=Date.now()+g.lost*3000;
 battle=null;$('#siege').hidden=true;centerMap();save();panel('campaign');
 notify((win?'Победа '+('★'.repeat(stars))+' · '+(cost(reward)||'Склад заполнен'):'Поражение')+(win&&!g.away&&d.wins%3===0?' · +1 клинок':'')+' · Ранено: '+g.lost)
}

function list(arr){
 const stacks=new Map();
 for(const a of battle.units){
 const [x,y]=position(a),key=x+','+y,n=stacks.get(key)||0;
 stacks.set(key,n+1);
 arr.push({actor:a,x:x+(n%2?1:-1)*Math.ceil(n/2)*15,y:y+5+n})
 }
}
function bar(b){
 if(!b.hp)return label(-25,'×','#ff8270');
 if(b.t==='hq'||b.hp<b.max){
 const y=-size(b)*34;
 line('#172631',7,-23,y,23,y);line(battle.away?'#ff7856':'#6ff6bf',4,-23,y,-23+46*b.hp/b.max,y)
 }
}
function paintUnit(a){
 const col=a.hero?['#e08329','#319644','#934ad0'][state.world.hero]:a.foe?'#b93232':'#11689c';
 if(a.hero||a.type===6)c.scale(1.34,1.34);
 if(a.type===6)label(-50,'Вожак','#ff9983');
 oval(a.hero?'#ffdc62':'#15231e66',0,1,14,6);
 line('#433337',9,0,0,0,-12);oval(col,0,-11,11,9);oval('#ffd196',0,-20,9,8);
 oval(col,0,-25,11,6);line('#ffe299',2,-10,-22,10,-22);
 for(let i of [-3,3])oval('#53302b',i,-19,1,1.4);
 if(a.hero&&state.world.hero===2){line('#693d29',3,12,0,12,-23);oval('#a7ffeb',12,-24,5,5)}
 else if(a.range>2)line('#934e29',3,9,-23,15,-9,10,1);
 else{line('#fff4d2',4,9,-4,15,-23);oval('#ffca65',-9,-6,7,a.type===2?12:7);oval(col,-9,-6,5,5)}
 line('#172535',5,-11,-35,11,-35);line(a.foe?'#ff7562':'#65efb3',3,-11,-35,-11+22*a.hp/a.max,-35)
}
function effects(){
 const [dx,dy]=iso(cx,cy);
 c.save();c.translate(W/2,H*.52);c.scale(z,z);c.translate(-dx,-dy);
 for(const {a,b} of battle.shots){
 let [x,y]=a.t?pos(a):position(a),[u,v]=b.t?pos(b):position(b);
 line('#ffef99',3,x,y-(a.t?60:13),u,v-14)
 }
 const a=battle.hero;
 if(a?.hp){
 let [x,y]=position(a);c.translate(x,y);
 label(-66,world.commander()+(battle.rage>battle.time?' ×2':''),'#ffdf78')
 }
 c.restore()
}
return {get battle(){return battle},hud,menu,goal,claim,hire,train,release,building,start,formation,back,begin,frame,pause,cast,buildings,list,paintUnit,bar,effects,get active(){return !!battle},get away(){return battle?.away}}
})();
