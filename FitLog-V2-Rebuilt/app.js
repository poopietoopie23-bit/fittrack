const $=s=>document.querySelector(s)
let db
try {
  db=window.localStorage
  db.setItem('fitlogStorageTest','1')
  db.removeItem('fitlogStorageTest')
} catch {
  db={}
  document.getElementById('storage-warning').hidden=false
}
function readSaved(key,fallback){
  try { return JSON.parse(db[key] || 'null') ?? fallback } catch { return fallback }
}
const logs=readSaved('fitlogs',[]),pages=['Today','History','Progress','Nutrition'],date=(i=0)=>{let d=new Date();d.setDate(d.getDate()+i);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')},fmt=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let page=0
function mode(d){document.body.classList.toggle('dark',d);$('#theme').textContent=d?'☼':'☾';$('#theme').setAttribute('aria-pressed',String(d));db.fitdark=+d}
mode(String(db.fitdark)==='1');$('#theme').onclick=()=>{mode(String(db.fitdark)!=='1');render()}
function render(p=page){
page=p; $('nav').innerHTML=pages.map((x,i)=>'<button class="'+(p===i?'active':'')+'" '+(p===i?'aria-current="page"':'')+' onclick="render('+i+')">'+x+'</button>').join('')
logs.sort((a,b)=>b.date.localeCompare(a.date))
let weights=logs.filter(x=>x.kg),work=logs.filter(x=>!x.kg&&!x.food),week=Array.from({length:7},(_,i)=>date(i-(new Date().getDay()+6)%7)),days=new Set(work.map(x=>x.date)),n=week.filter(x=>days.has(x)).length
let list=a=>a.map(x=>'<button class="entry" onclick="edit('+logs.indexOf(x)+')"><span>'+(x.kg?'Body weight · '+esc(x.kg)+' kg':x.food?esc(x.food)+" · "+esc(x.kcal)+" kcal · "+esc(x.protein)+" g protein":esc(x.name)+(x.km?" · "+esc(x.km)+" km":""))+'<small>'+fmt(x.date)+(x.min?' · '+esc(x.min)+' min':'')+(x.sets?' · '+esc(x.sets):'')+'</small></span>›</button>').join('')||'<div class=empty>No entries yet</div>'
let weight='<section><div class=row><h2>Body weight</h2><button class=link onclick="edit(-1,true)">＋ Log weight</button></div><div class=big>'+esc(weights[0]?.kg||'—')+' <small>kg</small></div><small>'+(weights.length?fmt(weights[0].date):'Add your first weigh-in')+'</small></section>'
$('main').innerHTML='<small>'+new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+'</small><h1>'+pages[p]+'</h1>'+(p===3?food(list):p===1?'<section><h2>All entries</h2>'+list(logs)+'</section>':p===2?weight+'<section><h2>Weight history</h2>'+(weights.length>1?'<canvas style="position:static" id=plot width=900 height=240></canvas><div class=row><small>'+fmt(weights.at(-1).date)+'</small><small>'+fmt(weights[0].date)+'</small></div>':'<p>Log two weigh-ins to see your trend.</p>')+list(weights)+'</section><section><h2>'+work.length+' workouts · '+work.reduce((s,x)=>s+Number(x.min),0)+' minutes total</h2><p>'+total(work,'km')+' km recorded</p></section>':
'<section class=hero><canvas width=940 height=400></canvas><small>Training</small><h2>Ready to move?</h2><button class=primary onclick="edit()">＋ Log workout</button></section><div class=grid><section><div class=row><h2>This week</h2><small>'+n+' active day'+(n===1?'':'s')+'</small></div><div class=days>'+week.map((d,i)=>'<div><small>'+'Mon Tue Wed Thu Fri Sat Sun'.split(' ')[i]+'</small><b class="'+(days.has(d)?'done ':'')+(d===date()?'today':'')+'">'+Number(d.slice(-2))+'</b></div>').join('')+'</div></section>'+weight+'</div><section><div class=row><h2>Recent activity</h2><button class=link onclick="render(1)">View all</button></div>'+(logs.length?list(logs.slice(0,4)):'<div class=empty>Your workouts and weigh-ins will appear here.</div>')+'</section>')
if(p===3)$('#goal').onsubmit=e=>{e.preventDefault();goals=Object.fromEntries(new FormData(e.target));db.fitGoals=JSON.stringify(goals);render()}
if(!p)art()
if($('#plot')){let c=$('#plot').getContext('2d'),a=weights.map(x=>+x.kg).reverse(),m=Math.min(...a);c.strokeStyle=getComputedStyle(document.body).getPropertyValue('--accent');c.lineWidth=5;a.forEach((v,i)=>c.lineTo(10+i*880/(a.length-1),220-200*(v-m)/(Math.max(...a)-m||1)));c.stroke()}
}
function art(){let c=$('canvas').getContext('2d');c.translate(500,205);c.rotate(-.39)
for(let i=-390;i<520;i+=25){c.fillStyle='#bcf86124';c.fillRect(i,-500,3,1000)}
function bar(x,w,r,green){let g=c.createLinearGradient(0,-r,0,r);(green?['#edffba','#b8f448','#719c20','#c2fc54']:['#999e95','#393e38','#171916','#52574e']).forEach((v,i)=>g.addColorStop(i/3,v));c.fillStyle=g;c.fillRect(x,-r,w,2*r);for(let j of [x,x+w]){c.beginPath();c.ellipse(j,0,r*.39,r,0,0,7);c.fillStyle=j===x?g:green?'#adE743':'#292d27';c.fill();c.strokeStyle='#ffffff40';c.stroke()}}
bar(-330,70,106);bar(-250,85,147,true);bar(-167,355,30);bar(155,85,147,true);bar(235,77,119);bar(309,38,49,true);bar(345,36,29)}
function save(){db.fitlogs=JSON.stringify(logs);$('dialog').close();render()}
const groups={Cardio:['Stationary bike','Treadmill','Walking','Running','Cycling','Rowing machine','Elliptical','Stair climber'],Chest:['Bench press','Incline press','Chest fly','Push-ups'],Back:['Lat pulldown','Pull-ups','Seated row','Deadlift'],Legs:['Squat','Leg press','Leg curl','Lunges','Leg extension','Calf raises'],Arms:['Bicep curl','Hammer curl','Triceps pushdown','Dips'],Shoulders:['Shoulder press','Lateral raise','Reverse fly'],Core:['Plank','Crunches','Leg raises']}
let routines=readSaved('fitRoutines',[]),goals=readSaved('fitGoals',{}),day=date()
function total(a,k){return +a.reduce((n,x)=>n+Number(x[k]||0),0).toFixed(2)}
function food(list){
let a=logs.filter(x=>x.food&&x.date===day)
return '<section><div class=row><h2>Daily totals</h2><button class=link onclick="edit(-1,false,true)">＋ Log food</button></div><input aria-label="Nutrition date" type=date value="'+day+'" max="'+date()+'" onchange="if(this.value&&this.validity.valid){day=this.value;render()}">'+['kcal','protein'].map((k,i)=>'<p>'+(i?'Protein':'Calories')+'　<b>'+total(a,k)+'</b>'+(goals[k]?' / ' +esc(goals[k]):'')+(i?' g':' kcal')+'</p>').join('')+'<details><summary>Optional daily goals</summary><form id=goal>'+['kcal','protein'].map((k,i)=>'<label>'+(i?'Protein (g)':'Calories (kcal)')+'<input type=number min=0.1 step=any name='+k+' value="'+esc(goals[k]||'')+'"></label>').join('')+'<button>Save goals</button></form></details></section><section><h2>Food log</h2>'+list(a)+'</section>'}
function edit(i=-1,w=false,meal=false){
let x=logs[i]||{},f=$('dialog form');w=w||!!x.kg;meal=meal||!!x.food
let field=(k,l,t='text',attr='required')=>'<label>'+l+'<input name="'+k+'" type="'+t+'" value="'+esc(x[k]||(k==='date'?(meal?day:date()):''))+'" '+attr+'></label>'
let num=(k,l)=>field(k,l,'number','required min=0 step=any')
f.innerHTML='<h2>'+(i<0?'Log':'Edit')+(w?' weight':meal?' food':' workout')+'</h2>'+field('date','Date','date','required max="'+date()+'"')+(w?field('kg','Weight (kg)','number','required min=".1" step=".1"'):meal?field('food','Food or meal')+num('kcal','Calories (kcal)')+num('protein','Protein (g)'):
'<div id=routines></div>'+field('name','Workout or exercise','text','required placeholder="Pick below or type a name" autocomplete=off')+'<div id=picks></div>'+field('min','Minutes','number','required min="1"')+field('km','Cardio distance (km, optional)','number','min=0 step=any')+field('sets','Exercises, sets, reps or notes (optional)','text','placeholder="Bench press 3 × 10, curls 3 × 8"')+'<button type=button id=keep>Save as routine</button><small id=status></small>')+'<div class=row style="margin-top:16px"><button type=button id=cancel>Cancel</button>'+(i>=0?'<button type=button id=del>Delete</button>':'')+'<button class=primary>Save</button></div>'
$('#cancel').onclick=()=>$('dialog').close()
if(!w&&!meal){
let e=f.elements,choose=(a)=>{for(let k of ['name','min','km','sets'])e[k].value=a[k]||'';suggest()}
function presets(){let r=$('#routines');r.innerHTML=routines.length?'<small>Saved routines</small>':''
routines.forEach((a,j)=>{let b=document.createElement('button'),d=document.createElement('button');b.type=d.type='button';b.textContent=a.name;b.onclick=()=>choose(a);d.textContent='×';d.title='Remove routine';d.onclick=()=>{if(confirm('Remove saved routine?')){routines.splice(j,1);db.fitRoutines=JSON.stringify(routines);presets()}};r.append(b,d)})}
function suggest(){
let box=$('#picks');box.replaceChildren()
let recent=[...new Set(logs.filter(v=>v.name).map(v=>v.name))].slice(0,5)
for(let [label,items] of Object.entries({Recent:recent,...groups})){
let matches=items.filter(v=>v.toLowerCase().includes(e.name.value.toLowerCase()))
if(!matches.length)continue
let h=document.createElement('small');h.textContent=label;box.append(h)
for(let v of matches){let b=document.createElement('button');b.type='button';b.textContent=v;b.onclick=()=>{e.name.value=v;box.replaceChildren();e.min.focus()};box.append(b)}
}}
e.name.oninput=suggest;e.name.onfocus=suggest;presets();suggest()
$('#keep').onclick=()=>{if(!e.name.reportValidity())return;let {name,min,km,sets}=Object.fromEntries(new FormData(f));routines=[{name,min,km,sets},...routines.filter(a=>a.name!==name)];db.fitRoutines=JSON.stringify(routines);presets();$('#status').textContent=' Routine saved'}
}
if(i>=0)$('#del').onclick=()=>{if(confirm('Delete this entry?')){logs.splice(i,1);save()}}
f.onsubmit=e=>{e.preventDefault();let v=Object.fromEntries(new FormData(f));let key=meal?'food':w?null:'name';if(key){v[key]=v[key].trim();if(!v[key]){f.elements[key].focus();return}}if(meal)day=v.date;if(i>=0)logs.splice(i,1);logs.unshift(v);save()};$('dialog').showModal();$('dialog').scrollTop=0}
render()
