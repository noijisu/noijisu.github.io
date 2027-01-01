const $=id=>document.getElementById(id),cv=document.querySelector('canvas'),ctx=cv.getContext('2d')
const version=new URL(document.currentScript.src).searchParams.get('v')
$('version').textContent='Ver. '+version
const music=document.querySelector('audio'),colors=['#18eaff','#ff7323']
const roster=[
 {name:'KAI',special:'SKY BREAK',glow:'#22daff',label:'カイ',sprite:'kai.webp',level:'やさしい',style:'練習'},
 {name:'RIN',special:'SOLAR FLARE',glow:'#ff8528',label:'リン',sprite:'rin.webp',level:'ふつう',style:'万能'},
 {name:'HAKU',special:'JADE ROAR',glow:'#45ffb2',label:'ハク',sprite:'haku.webp',level:'つよい',style:'反撃'},
 {name:'SORA',special:'VOLT RUSH',glow:'#c58aff',label:'ソラ',sprite:'sora.webp',level:'ふつう',style:'連打'},
 {name:'EN',special:'DRAGON FIRE',glow:'#ff5441',label:'エン',sprite:'en.webp',level:'やさしい',style:'気弾'},
 {name:'NAGI',special:'FROST EDGE',glow:'#5cefff',label:'ナギ',sprite:'nagi.webp',level:'つよい',style:'空中戦'}
]
const selected=[0,1]
let sound=localStorage.skySound!=='off',audio
let master,noise,lastHit=-1
function unlock(){
 try{
  if(navigator.audioSession)navigator.audioSession.type='playback'
 }catch{}
 const Context=window.AudioContext||window.webkitAudioContext
 if(!audio&&Context){
  audio=new Context()
  master=audio.createGain()
  const compressor=audio.createDynamicsCompressor()
  compressor.threshold.value=-12
  compressor.ratio.value=5
  master.connect(compressor).connect(audio.destination)
  noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.6),audio.sampleRate)
  let samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 if(audio){
  master.gain.value=sound?1:0
  if(audio.state!=='running')audio.resume().catch(()=>{})
 }
}
function envelope(node,d,v,t){
 const g=audio.createGain()
 g.gain.setValueAtTime(0,t)
 g.gain.linearRampToValueAtTime(v,t+.003)
 g.gain.exponentialRampToValueAtTime(v*.01,t+d)
 g.gain.linearRampToValueAtTime(0,t+d+.01)
 node.connect(g).connect(master)
}
function beep(f,d=.12,v=.11,end=f,type='sine',offset=0){
 if(!sound||!audio)return
 const o=audio.createOscillator(),t=audio.currentTime+offset
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
 envelope(o,d,v,t);o.start(t);o.stop(t+d+.01)
}
function impact(freq,d,v){
 if(!sound||!audio)return
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),t=audio.currentTime
 src.buffer=noise;filter.type='bandpass';filter.frequency.setValueAtTime(freq,t)
 filter.frequency.exponentialRampToValueAtTime(220,t+d)
 src.connect(filter);envelope(filter,d,v,t);src.start(t);src.stop(t+d+.01)
}
function hit(big){
 if(!sound||!audio||(!big&&audio.currentTime-lastHit<.075))return
 lastHit=audio.currentTime
 impact(big?2200:1100,big?.55:.17,big?.8:.35)
 beep(big?380:290,big?.55:.17,big?.35:.16,64,'triangle')
}
let phase='menu',solo=false,F=[],clock,ready,freeze=0,shake=0,particles=[],balls=[],now=0,wait=0,thought=0
let W=1000,H=500,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const stage=document.querySelector('main'),viewport=window.visualViewport
// Suppress native gestures without cancelling the pointer streams used by both pads.
function blockGesture(e){
 if(e.cancelable)e.preventDefault()
}
const activeListener={capture:true,passive:false}
for(const type of ['gesturestart','gesturechange','gestureend','dblclick']){
 document.addEventListener(type,blockGesture,activeListener)
}
document.addEventListener('touchstart',e=>{
 if(e.touches.length>1||(phase==='fight'&&!e.target.closest('#pause')))blockGesture(e)
},activeListener)
document.addEventListener('touchmove',blockGesture,activeListener)
document.addEventListener('wheel',e=>{if(e.ctrlKey)blockGesture(e)},activeListener)

// If the browser zooms anyway, align the game to the visible area, keeping
// the canvas and both touch pads in the same coordinate system.
function fitViewport(){
 if(!viewport)return
 const {scale,offsetLeft,offsetTop}=viewport
 if(scale>0 && (scale!==1||offsetLeft||offsetTop)){
  stage.style.setProperty('--fit','translate('+offsetLeft+'px,'+offsetTop+'px) scale('+(1/scale)+')')
 }else stage.style.removeProperty('--fit')
}
viewport?.addEventListener('resize',fitViewport)
viewport?.addEventListener('scroll',fitViewport)
addEventListener('pageshow',fitViewport)
function resize(){
 fitViewport()
 if(!cv.clientWidth||!cv.clientHeight)return
 const r=Math.min(devicePixelRatio,2)
 const oldW=W
 W=500*cv.clientWidth/cv.clientHeight
 if(oldW!==W)for(const obj of [...F,...particles,...balls])obj.x*=W/oldW
 cv.width=cv.clientWidth*r;cv.height=cv.clientHeight*r
 ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0)
}
resize();addEventListener('resize',resize)
if(window.ResizeObserver)new ResizeObserver(resize).observe(cv)
const inputs=[],images=['arena.jpg',...roster.map(hero=>hero.sprite),'sweep.webp','moves.webp'].map(src=>{let i=new Image;i.src=src;return i})
const slots=[$('player'),$('opponent')]
let choosing=0
function portrait(canvas,index){
 const [x,y,w,h]=frames[index][0]
 const context=canvas.getContext('2d')
 const scale=Math.min(canvas.width/w,canvas.height/h)
 context.clearRect(0,0,canvas.width,canvas.height)
 context.drawImage(images[index+1],x,y,w,h,(canvas.width-w*scale)/2,canvas.height-h*scale,w*scale,h*scale)
}
function selectSide(side){
 choosing=side
 const labels=['1P',solo?'CPU':'2P']
 $('select').style.setProperty('--active',colors[side])
 $('selectTitle').textContent=labels[side]+' のキャラを選択'
 slots.forEach((button,i)=>{
  const hero=roster[selected[i]]
  button.setAttribute('aria-pressed',side===i)
  button.querySelector('b').textContent=labels[i]
  button.querySelector('strong').textContent=hero.label
  button.querySelector('small').textContent=solo&&i?hero.level+'・'+hero.style:hero.special
  portrait(button.querySelector('canvas'),selected[i])
 })
 Array.from($('roster').children).forEach((button,index)=>{
  button.setAttribute('aria-pressed',index===selected[side])
  button.querySelectorAll('b').forEach((badge,i)=>{
   badge.textContent=selected[i]===index?labels[i]:''
  })
 })
}
function choose(cpu){
 unlock()
 solo=cpu
 mode('select')
 selectSide(0)
}
slots.forEach((button,i)=>button.onclick=()=>selectSide(i))
$('cancel').onclick=()=>mode('menu')
$('fight').onclick=()=>start(solo)
Promise.all(images.map(i=>i.decode())).then(()=>{
 roster.forEach((hero,index)=>{
  const button=document.createElement('button')
  button.style.setProperty('--tone',hero.glow)
  button.innerHTML='<canvas width="300" height="355"></canvas><strong></strong><b></b><b></b>'
  button.querySelector('strong').textContent=hero.label
  portrait(button.querySelector('canvas'),index)
  button.onclick=()=>{
   selected[choosing]=index
   beep(430+index*65)
   selectSide(1)
  }
  $('roster').append(button)
 })
 $('two').disabled=$('one').disabled=false
 $('two').textContent='2人で対戦'
}).catch(()=>{$('two').textContent='再読み込みしてください'})
function sync(){
 $('sound').textContent=sound?'♪ ON':'♪ OFF'
 if(sound&&phase==='fight')music.play().catch(()=>{});else music.pause()
}
sync()
$('sound').onclick=()=>{sound=!sound;localStorage.skySound=sound?'on':'off';unlock();sync();beep(810)}
function resetControls(){
 for(let k of inputs){
 k.x=k.y=0;k.stick=null;k.knob.style.translate='';k.pressed.clear();k.tap=''
 k.el.querySelectorAll('button').forEach(b=>b.classList.remove('held'))
 }
}
for(let i=0;i<2;i++){
 let el=document.createElement('div');el.className='pad'+(i?' right':'')
 el.innerHTML='<button class="stick" aria-label="移動"><i></i></button>'+['打撃','気弾','防御','必殺'].map((v,j)=>'<button class="'+['punch','shot','guard','super'][j]+'"><span>'+v+'</span></button>').join('')
 $('pads').append(el)
 let k={el,x:0,y:0,pressed:new Map(),knob:el.querySelector('i')}
 inputs.push(k)
 const stick=el.firstChild
 function move(e){
 if(e.pointerId!==k.stick)return
 let r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
 if(innerHeight>innerWidth)[dx,dy]=[dy,-dx]
 let len=Math.max(r.width*.34,Math.hypot(dx,dy))
 k.x=dx/len;k.y=dy/len
 k.knob.style.translate=(k.x*(i?-1:1)*55)+'% '+k.y*55+'%'
 }
 el.onpointerdown=e=>{
 if(phase!=='fight')return
 let b=e.target.closest('button');if(!b)return
 e.preventDefault();b.setPointerCapture(e.pointerId)
 if(b===stick){k.stick=e.pointerId;move(e)}
 else{
 let a=b.classList[0];k.pressed.set(e.pointerId,a);b.classList.add('held')
 k.tap=a;k.until=now+.16
 }
 }
 el.onpointermove=move
 el.onlostpointercapture=e=>{
 if(e.pointerId===k.stick){k.x=k.y=0;k.knob.style.translate='';k.stick=null}
 let a=k.pressed.get(e.pointerId)
 if(a){el.querySelector('.'+a).classList.remove('held');k.pressed.delete(e.pointerId)}
 }
}
function mode(next){
 phase=next;resetControls()
 $('menu').hidden=next!=='menu'
 $('select').hidden=next!=='select'
 $('pause').hidden=$('pads').hidden=next!=='fight'
 $('overlay').hidden=['end','fight','menu','select'].includes(next)
 $('sound').hidden=next==='fight'||next==='end'
 sync()
}
function start(cpu){
 unlock();solo=cpu;resize()
 F=[0,1].map(i=>({i,hero:selected[i],x:W*(i?.72:.28),y:0,dir:i?-1:1,hp:160,trail:160,energy:35,stun:0,cd:0,v:0,combo:0,chain:0,anim:0,action:'',pose:0,low:false,landing:0,launch:0,guardHeld:false,parry:0,parryLock:0,flash:0,bonus:0,block:false,brain:{}}))
 $('pads').classList.toggle('solo',solo);inputs[1].el.hidden=solo
 balls=[];particles=[];cutTime=0;freeze=shake=thought=0;clock=60;ready=1.25;music.currentTime=0
 mode('fight');beep(440,.33,.18,880)
}
$('two').onclick=()=>choose(false);$('one').onclick=()=>choose(true)
function overlay(type,title,desc,ok){
 mode(type);document.querySelector('#overlay h2').textContent=title;$('details').textContent=desc;$('ok').textContent=ok;$('home').hidden=type==='help'
}
$('help').onclick=()=>overlay('help','HOW TO PLAY','スマホを横に持ち、左が1P、右が2P。60秒一本勝負！\n左右で移動、上で飛行。打撃長押しで連続技。\n下でしゃがんで打撃・気弾を回避。下＋打撃で足払い！\n足払いは下＋防御か斜め後ろ下でガード。\n直前に防御でゲージ回復。満タンで必殺技！','戻る')
$('ok').onclick=()=>{unlock();if(phase==='paused'){resize();mode('fight')}else if(phase==='result')start(solo);else mode('menu')}
$('home').onclick=()=>mode('menu')
function pause(){if(phase==='fight')overlay('paused','PAUSE','上で飛行、下でしゃがみ。下＋打撃で足払い。\n下＋防御または斜め後ろ下で下段ガード。','再開')}
$('pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function spark(x,y,color,n=14){
 for(let i=0;i<n;i++){
 let a=Math.random()*Math.PI*2,s=70+Math.random()*500
 particles.push({x,y,color:i%2?color:'white',vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.08+Math.random()*.22})
 }
}
function strike(a,b,d,power,lift,lowHit=false){
 const guard=b.block&&(!lowHit||b.low)
 b.impactHeight=lowHit?338:284
 b.flash=.24
 b.parried=guard&&b.parry>0
 if(b.parried){
  b.parry=0
  b.bonus=.72
  b.energy=Math.min(100,b.energy+22)
  b.cd=0
  a.chain=0
  if(Math.abs(a.x-b.x)<150){
   a.stun=.34
   a.anim=0
   a.action=''
   a.v=-a.dir*180
   a.low=false
   a.pose=7
  }
  freeze=.085
  spark(b.x,b.impactHeight-b.y,'#76ffe9',28)
  beep(930,.2,.16,1640)
  return
 }
 const amount=guard?Math.ceil(d*.18):d
 b.hp=Math.max(0,b.hp-amount)
 b.v=a.dir*(guard?120:power?960:280)
 if(!guard){
 b.low=false
 b.block=false
 b.pose=7
 b.stun=power?.46:lift?.27:.21
 if(lift)b.launch=480
 b.anim=0;b.action=''
 a.combo=a.chain>0?a.combo+1:1;a.chain=.75
 }
 b.energy=Math.min(100,b.energy+d*.86);a.energy=Math.min(100,a.energy+(power?0:7))
 spark(b.x-b.dir*-24,b.impactHeight-b.y,guard?'#76eaff':'#ffb01f',power?56:18)
 shake=guard?2:power?15:6;freeze=power?.092:.042
 impact(guard?4200:1600,power?.45:.16,.52);beep(guard?950:245,.18,.3,guard?440:55,'triangle')
}
function cpuMove(a,b){
 const distance=Math.abs(b.x-a.x)
 const roll=Math.random()
 const up=b.y>a.y+35
 const approach=distance>110?a.dir:0
 const name=roster[a.hero].name
 if(!a.y&&distance<148&&b.low&&roll<.68){
  thought=.25
  return {act:'punch',x:0,y:1}
 }
 if(name==='EN'){
  thought=.55+roll*.23
  const act=roll<.32?'':a.energy>=100?'super':distance<112?'punch':'shot'
  return {act,x:distance>345?approach*.45:0,y:up?-1:0}
 }
 if(name==='SORA'){
  thought=.2+roll*.16
  const act=roll<.18?'guard':a.energy>=100?'super':distance<125?'punch':''
  return {act,x:approach*.85,y:up?-1:0}
 }
 if(name==='NAGI'){
  thought=.14+roll*.08
  const dodge=balls.some(p=>p.a===b&&!p.hit&&Math.abs(a.x-p.x)<215)
  const act=up||a.y>b.y+55?'':a.energy>=100?'super':distance<126?'punch':roll<.52?'shot':''
  return {act,x:approach,y:up||dodge||roll>.86?-1:0}
 }
 if(name==='KAI'){
  thought=.5+Math.random()*.35
  if(roll<.22)return {act:'',x:0,y:0}
  const act=a.energy>=100?'super':distance<118?'punch':roll<.5?'shot':''
  return {act,x:approach*.55,y:up?-1:0}
 }
 if(roster[a.hero].name==='HAKU'){
  thought=.1+Math.random()*.07
  const incoming=balls.some(p=>p.a===b&&!p.hit&&projectileInReach(p,a)&&
   (a.x-p.x)*p.dir>0&&(a.x-p.x)*p.dir<150)
  if(!a.y&&b.action==='sweep'&&b.anim>0&&!b.fired&&distance<160&&roll<.65)
   return {act:'guard',x:0,y:1}
  const attacking=b.anim>0&&!b.fired&&(b.action==='super'||distance<145)
  if((incoming||attacking)&&roll<.78)return {act:'guard',x:0,y:0}
  const aligned=Math.abs(b.y-a.y)<65
  let act=''
  if(aligned){
   if(a.energy>=100&&!b.block)act='super'
   else if(distance<130)act='punch'
   else if(distance>215&&roll<.62)act='shot'
  }
  return {act,x:approach,y:up?-1:a.y>b.y+35?1:0}
 }
 thought=.17+Math.random()*.24
 const act=roll<.18?'guard':a.energy>=100?'super':distance<118?'punch':roll<.55?'shot':''
 return {act,x:approach||(roll<.23?-a.dir:0),y:up||roll>.94?-1:0}
}
function command(a,b){
 if(solo&&a.i){
 if(thought<=0)a.brain=cpuMove(a,b)
 return a.brain
 }
 let k=inputs[a.i],keys=[...k.pressed.values()]
 let act=keys.includes('guard')?'guard':k.until>now&&k.tap?k.tap:keys.at(-1)
 return {x:k.x,y:k.y,act}
}
function projectileInReach(p,target){
 if(p.big)return Math.abs(284-target.y-p.y)<90
 // A regular shot crosses at shoulder height and passes over a low stance.
 const height=358-target.y-p.y
 return !target.low&&height>=-12&&height<=170
}
function step(dt){
 if(cutTime>0){cutTime=Math.max(0,cutTime-dt);return}
 if(freeze>0){freeze-=dt;return}
 if(ready>0){ready-=dt;if(ready<=0)beep(360,.18,.2,1080);return}
 clock-=dt;thought-=dt;shake*=Math.exp(-17*dt)
 for(let a of F){
 let b=F[1-a.i],k=command(a,b)
 a.cd-=dt;a.stun-=dt;a.anim-=dt;a.chain-=dt
 a.trail=Math.max(a.hp,a.trail-24*dt)
 a.energy=Math.min(100,a.energy+dt*3.7)
 a.x+=a.v*dt;a.v*=Math.exp(-8*dt)
 if(a.anim<=0)a.dir=b.x>=a.x?1:-1
 let free=a.stun<=0&&a.anim<=0
 a.flash-=dt
 a.bonus-=dt
 a.parry-=dt
 a.parryLock-=dt
 const down=k.y>.48
 const downBack=down&&k.x*a.dir<-.35&&!k.act
 a.block=free&&(k.act==='guard'||(!a.y&&downBack))
 if(a.block&&!a.guardHeld&&a.parryLock<=0){
  a.parry=.12
  a.parryLock=.48
 }
 a.guardHeld=k.act==='guard'||downBack
 if(!a.block)a.parry=0
 let moving=free&&!a.block&&Math.abs(k.x)>.16&&(a.y>0||!down)
 if(moving)a.x+=k.x*dt*345
 const oldHeight=a.y
 a.landing-=dt
 if(a.launch>0){
  a.y=Math.min(134,a.y+a.launch*dt)
  a.launch=Math.max(0,a.launch-2100*dt)
 }else{
  a.y=clamp(a.y+dt*(free&&k.y<-.2?-k.y*275:k.y>.4?-370:-182),0,134)
 }
 a.rising=a.y>oldHeight
 if(oldHeight>0&&!a.y){
  a.landing=.09
  spark(a.x,354,'#d1f5ff',6)
 }
 a.low=!a.y&&((free&&down)||(a.anim>0&&a.action==='sweep'))
 if(free&&!a.block&&a.cd<=0&&k.act){
 let v=a.low&&k.act==='punch'?'sweep':k.act
 if(v!=='super'||a.energy>=100){
 a.low=v==='sweep'
 a.action=v
 a.anim=v==='sweep'?.34:v==='super'?.75:v==='shot'?.33:.225
 a.cd=a.anim+(v==='punch'?.069:.18)
 // Leave a counterattack window on easy difficulty.
 if(solo&&a.i&&roster[a.hero].level==='やさしい'){
  a.cd+=.7
  a.brain={act:'',x:0,y:0}
  thought=a.cd
 }
 a.wind=v==='sweep'?.125:v==='super'?.32:v==='shot'?.14:.075
 if(v==='sweep'){a.v=0;impact(1250,.15,.16)}
 a.upper=v==='punch'&&(a.y>5||a.chain>0&&a.combo%4===2)
 a.fired=false;a.kick=v==='punch'&&a.chain>0&&a.combo%2===1
 inputs[a.i].tap=''
 if(v==='super'){cutTime=cutDuration;a.energy=0;beep(155,.34,.24,1290,'triangle')}
 if(v==='punch'){a.v=a.dir*480;impact(2800,.1,.13)}
 }
 }
 a.pose=fightPose(a,moving)
 }
 for(let a of F)a.x=clamp(a.x,61,W-61)
 let [l,r]=F[0].x<F[1].x?F:[F[1],F[0]]
 if(r.x-l.x<83&&Math.abs(l.y-r.y)<98){
 l.x=clamp((l.x+r.x-83)/2,61,W-144);r.x=l.x+83
 }
 let hits=[]
 for(let a of F){
 if(a.anim>0&&!a.fired&&(a.wind-=dt)<=0){
 a.fired=true
 a.pose=fightPose(a,false)
 let b=F[1-a.i]
 const distance=Math.abs(a.x-b.x)
 if(a.action==='sweep'){
  if(distance<150&&b.y<38)hits.push([a,b,12,false,false,true])
 }else if(a.action==='punch'){
 if(distance<131&&!b.low&&Math.abs(a.y-b.y)<80)hits.push([a,b,a.kick?13:10,false,a.upper])
 }else{
 let big=a.action==='super'
 balls.push({a,x:a.x+a.dir*57,y:(big?284:211)-a.y,dir:a.dir,big,life:big?.32:2,hit:false})
 beep(big?550:1050,big?.48:.19,.17,90,'sawtooth')
 if(big){impact(1300,.5,.5);shake=8}
 }
 }
 }
 for(let p of balls){
 p.life-=dt
 if(!p.big)p.x+=p.dir*560*dt
 let b=F[1-p.a.i]
 if(!p.hit&&(p.big?(b.x-p.x)*p.dir>-20:Math.abs(b.x-p.x)<48)&&projectileInReach(p,b)){
 hits.push([p.a,b,p.big?38:12,p.big]);p.hit=true;if(!p.big)p.life=0
 }
 }
 balls=balls.filter(p=>p.life>0&&p.x>-50&&p.x<W+50)
 for(let hit of hits)strike(...hit)
 if(clock<=0||F.some(a=>!a.hp)){
 clock=Math.max(0,clock)
 finishMatch()
 }
}
const c=ctx
function text(s,x,y,size,color='white',align='center'){
 c.textAlign=align;c.textBaseline='middle';c.font='italic '+size+'px Anton, sans-serif'
 c.strokeStyle='#070c24';c.lineJoin='round';c.lineWidth=size*.17;c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)
}
function oval(x,y,w,h,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()
}
function line(x,y,X,Y,w,col){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
const frames=[
 [[12,0,345,416,201],[428,24,392,382,617],[853,20,469,392,1044],[1326,23,443,396,1506],[23,465,342,411,211],[439,424,320,420,602],[826,471,455,406,1030],[1347,450,392,427,1555]],
 [[43,0,317,425,206],[428,18,400,403,637],[862,0,460,423,1082],[1340,0,429,424,1518],[42,442,324,436,199],[472,427,316,400,625],[840,451,433,427,1044],[1328,453,397,422,1544]],
 [[24,21,329,401,198],[433,41,385,370,642],[864,39,448,383,1060],[1335,11,427,411,1505],[24,487,342,387,202],[447,443,317,397,610],[825,492,447,382,1020],[1346,467,393,407,1558]],
 [[54,14,251,323,184],[375,47,288,277,519],[744,26,329,311,876],[1121,15,310,321,1242],[42,388,275,313,179],[401,369,218,302,512],[710,397,324,301,846],[1129,382,276,319,1275],[34,819,280,252,174],[405,724,225,344,519],[740,834,262,236,876],[1121,735,266,339,1256]],
 [[55,17,249,329,184],[373,44,300,290,523],[737,25,332,317,870],[1127,15,309,327,1247],[42,379,269,328,176],[417,363,209,315,523],[715,384,329,320,853],[1127,386,278,317,1274],[42,831,272,237,178],[421,721,205,347,525],[745,829,260,238,880],[1171,729,207,339,1276]],
 [[27,35,266,298,165],[375,50,282,275,516],[731,35,330,298,863],[1101,22,328,311,1229],[37,398,271,296,172],[395,370,237,297,515],[714,404,325,290,850],[1107,381,300,314,1265],[35,834,269,235,169],[410,726,237,341,530],[760,852,254,217,892],[1127,739,262,334,1260]]
]
// The extra sheet has one row per fighter and four 362px cells per row.
const crouch=8, uppercut=9, kneel=10, victory=11, sweep=12
const finishDuration=2.45
let winner=-1
function fightPose(a,moving){
 if(a.stun>0)return 7
 if(a.low)return a.action==='sweep'&&a.fired&&a.anim>.07?sweep:crouch
 if(a.anim>0){
  if(a.action==='punch'){
   if(!a.fired)return a.upper?crouch:a.kick?5:1
   if(a.anim<.035)return a.upper?5:0
   return a.upper?uppercut:a.kick?3:2
  }
  if(!a.fired)return a.action==='super'&&a.wind>.16?crouch:4
  return a.anim<.045?0:6
 }
 if(a.block)return 4
 if(a.y>5)return a.rising?5:1
 if(a.landing>0)return crouch
 return moving?1:0
}
function finishMatch(){
 winner=F[0].hp===F[1].hp?-1:Number(F[1].hp>F[0].hp)
 wait=finishDuration
 const [left,right]=F[0].x<F[1].x?F:[F[1],F[0]]
 mode('end')
 beep(440,.7,.2,90,'triangle')
 for(const a of F){
  a.block=false
  const side=a===left?-1:1
  const knockedOut=a.hp===0
  const target=clamp(a.x+side*(knockedOut?145:40),90,W-90)
  a.finish={x:a.x,y:a.y,pose:a.pose,target,side,landed:false}
 }
 // Leave room for the poses even if the last hit pinned someone in a corner.
 if(right.finish.target-left.finish.target<200){
  const center=clamp((left.x+right.x)/2,190,W-190)
  left.finish.target=center-100
  right.finish.target=center+100
 }
}
function advanceFinish(dt){
 const before=finishDuration-wait
 wait-=dt
 const elapsed=finishDuration-wait
 if(elapsed<.14)return
 balls=[]
 shake=0
 for(const a of F){
  a.flash-=dt
  a.trail=Math.max(a.hp,a.trail-130*dt)
  const start=a.finish
  const won=a.i===winner
  const launched=!a.hp
  const t=clamp((elapsed-.14)/(launched?.68:.46),0,1)
  a.x=start.x+(start.target-start.x)*t*(2-t)
  a.y=start.y*(1-t*t)+(launched?320*t*(1-t):0)
  a.dir=-start.side
  if(t<1){
   a.pose=launched?7:start.y>5?5:start.pose
   continue
  }
  if(!start.landed){
   start.landed=true
   if(launched||start.y>5){
    spark(a.x,353,'#ffdc91',16)
    impact(340,.22,.24)
   }
  }
  if(!won)a.pose=kneel
  else if(elapsed<.8)a.pose=crouch
  else a.pose=elapsed<1.05?0:victory
 }
 if(winner>=0&&before<1.05&&elapsed>=1.05){
  const hero=F[winner]
  spark(hero.x,245,'#ffdc54',34)
  for(const [i,hz] of [523,659,784,1047].entries())beep(hz,.32,.11,hz,'triangle',i*.105)
 }
 if(wait<=0){
  const title=winner<0?'DRAW':(winner&&solo?'CPU':winner+1+'P')+' WINS!'
  overlay('result',title,F.map(a=>roster[a.hero].name+'　'+a.hp+' HP').join('　　 '),'もう一度')
 }
}
function drawSprite(a,p){
 if(p===sweep){
  const bottom=[406,405,381,378,373,374][a.hero]
  c.drawImage(images.at(-2),a.hero%2*627,Math.floor(a.hero/2)*418,627,418,
    -67,-bottom*.34,627*.34,418*.34)
 }else if(p>=crouch&&a.hero<3){
  const size=362, scale=.49
  c.drawImage(images.at(-1),(p-crouch)*size,a.hero*size,size,size,
    -181*scale,-353*scale,size*scale,size*scale)
 }else{
  const [sx,sy,sw,sh,mid]=frames[a.hero][p]
  const scale=a.hero<3?.375:155/frames[a.hero][0][3]
  c.drawImage(images[1+a.hero],sx,sy,sw,sh,(sx-mid)*scale,-sh*scale,sw*scale,sh*scale)
 }
}
function drawFighter(a){
 const col=colors[a.i],p=a.pose
 const x=a.x,y=358-a.y+(p===0?Math.sin(now*6+a.i)*2:0)
 oval(x,359,65-a.y*.16,10,'#31183955')
 c.save()
 c.translate(x,y)
 c.scale(a.dir,1)
 if(p===victory){
  const glow=c.createRadialGradient(0,-90,10,0,-90,140)
  glow.addColorStop(0,'#fff9bbed')
  glow.addColorStop(1,'#ffbc1600')
  oval(0,-90,140,140,glow)
  c.shadowColor='#ffda50'
  c.shadowBlur=18
 }else if(!a.finish&&(a.energy>=100||a.action==='super'&&a.anim>0)){
  for(let j=0;j<16;j++){
   const u=(j*17+now*140)%158
   line(Math.sin(j*35)*60,-u,Math.sin(j*35)*64,-u-15,3,col+'cc')
  }
  c.shadowBlur=16;c.shadowColor=col
 }
 if(!a.finish&&p===sweep){
  const t=clamp((.215-a.anim)/.145,0,1)
  c.translate(13*Math.sin(t*Math.PI),0)
  line(16,-9,130,-9,6,col+'bb')
  line(36,-17,145,-17,2,'white')
 }else if(!a.finish&&p===uppercut){
  const lift=Math.sin(Math.PI*clamp((.15-a.anim)/.16,0,1))
  c.translate(16*lift,-32*lift)
  for(let j=0;j<3;j++){
   c.beginPath()
   c.arc(-6,-105,72+j*6,-.25,-1.37,true)
   c.strokeStyle=j===1?'#fff':col
   c.lineWidth=4
   c.stroke()
  }
 }else if(!a.finish&&p===6){
  c.translate(-12*Math.exp(-15*((a.action==='super'?.43:.19)-a.anim)),0)
 }
 drawSprite(a,p)
 c.restore()
 if(a.block){
  c.beginPath();c.arc(x,y-(a.low?48:78),a.low?69:84,a.dir>0?-.88:2.26,a.dir>0?.88:4.02);c.fillStyle=a.parry>0?'#4dffdfca':'#89eeff77';c.fill();c.strokeStyle='white';c.lineWidth=4;c.stroke()
 }
 if(!a.finish&&a.y<92&&a.hp)text(solo&&a.i?'CPU':a.i+1+'P',x,y-(p===uppercut?220:174),19,col)
}
function hud(a){
 const i=a.i,col=colors[i],w=W*.415
 c.save();c.translate(i?W-30:30,16);c.scale(i?-1:1,1);c.transform(1,0,-.18,1,0,0)
 c.fillStyle='#0b0e24';c.fillRect(0,19,w,29);c.fillRect(0,45,w*.74,15)
 c.fillStyle='#ee3142';c.fillRect(4,23,(w-8)*a.trail/160,21)
 c.fillStyle=a.hp<40?'#ff9736':'#9af041';c.fillRect(4,23,(w-8)*a.hp/160,21)
 c.fillStyle='#fff9';c.fillRect(4,23,(w-8)*a.hp/160,5)
 c.fillStyle=a.energy>=100?'#ffef43':col;c.fillRect(4,48,(w*.74-8)*a.energy/100,8)
 c.restore()
 const align=i?'right':'left'
 const name=roster[a.hero].name
 text(i?name+(solo?'   CPU':'   2P'):'1P   '+name,i?W-33:33,22,24,col,align)
 if(!a.finish&&a.bonus>0)text('JUST GUARD',i?W-42:42,113,30,'#7ffff0',align)
 else if(!a.finish&&a.chain>0&&a.combo>=2)text(a.combo+' HIT',i?W-42:42,113,34,'#ffec39',align)
 const pad=inputs[i].el
 if(pad.classList.contains('low')!==a.low){
  pad.classList.toggle('low',a.low)
  pad.querySelector('.punch span').textContent=a.low?'足払':'打撃'
  pad.querySelector('.guard span').textContent=a.low?'下段':'防御'
 }
 inputs[i].el.querySelector('.super').classList.toggle('ready',a.energy>=100)
}
const cutDuration=.53
let cutTime=0
function drawCutIn(a,top,height){
 const hero=roster[a.hero]
 const t=1-cutTime/cutDuration
 const side=a.i?-1:1
 const offset=side*W*(Math.pow(t,8)-Math.pow(1-t,8))
 c.save()
 c.translate(offset,top)
 c.beginPath()
 c.moveTo(0,26);c.lineTo(W,0);c.lineTo(W,height-26);c.lineTo(0,height);c.closePath()
 c.clip()
 const grad=c.createLinearGradient(0,0,W,0)
 grad.addColorStop(a.i?1:0,hero.glow)
 grad.addColorStop(.53,'#100f31')
 grad.addColorStop(a.i?0:1,'#06071b')
 c.fillStyle=grad
 c.fillRect(0,0,W,height)
 for(let j=0;j<38;j++){
  const x=((j*233+t*W*side*2+2*W)%(W+400))-200
  const y=(j*47)%height
  line(x,y,x+190,y-14,1+j%5,hero.glow+'66')
 }
 c.save()
 c.translate(W*(a.i?.76:.24)+side*(t-.5)*75,height*.13)
 const scale=height/104
 c.scale(side*scale,scale)
 c.translate(0,146)
 c.shadowBlur=18;c.shadowColor='white'
 drawSprite(a,2)
 c.restore()
 const align=a.i?'right':'left'
 const x=W*(a.i?.52:.48)
 text(hero.name,x,height*.34,height*.17,hero.glow,align)
 text(hero.special,x,height*.63,Math.min(height*.31,W*.075),'white',align)
 line(0,28,W,2,7,'white')
 line(0,height-3,W,height-29,7,hero.glow)
 c.restore()
}
function drawImpact(a){
 if(a.flash<=0)return
 const t=1-a.flash/.24
 const col=a.parried?'#80fff5':'#ffe58a'
 c.save()
 c.translate(a.x+a.dir*24,a.impactHeight-a.y)
 c.globalAlpha=1-t
 c.strokeStyle=col
 c.lineWidth=8*(1-t)
 c.beginPath();c.arc(0,0,14+78*t,0,Math.PI*2);c.stroke()
 for(let j=0;j<10;j++){
  c.rotate(Math.PI/5)
  line(10+45*t,0,58+60*t,0,4,j%2?col:'white')
 }
 c.restore()
}
function celebration(age){
 if(winner<0||age<1.05)return
 const t=age-1.05
 const hero=F[winner]
 c.save()
 for(let j=0;j<66;j++){
  const vx=Math.sin(j*31)*420
  const vy=210+j*97%350
  c.save()
  c.translate(hero.x+Math.sign(vx)*60+vx*t,260-vy*t+355*t*t)
  c.rotate(j+t*(4+j%7))
  c.fillStyle=['#ffcf32','white',roster[hero.hero].glow][j%3]
  c.fillRect(-5,-3,11,6)
  c.restore()
 }
 c.restore()
}

function draw(){
 c.save()
 if(shake>1)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)
 c.drawImage(images[0],-10,-6,W+20,513)
 if(balls.some(b=>b.big)){c.fillStyle='#10063070';c.fillRect(0,0,W,H)}
 if(phase==='end'){
  c.fillStyle='#0c093a4d'
  c.fillRect(0,0,W,H)
 }
 if(phase==='end')celebration(finishDuration-wait)
 F.forEach(drawFighter)
 F.forEach(drawImpact)
 for(let b of balls){
 const col=roster[b.a.hero].glow,x=b.x,y=b.y,X=b.big?x+W*b.dir:x-68*b.dir,r=b.big?36:19
 c.save();c.shadowBlur=24;c.shadowColor=col
 line(x,y,X,y,2*r,col);line(x,y,X,y,r*1.16,'#fff')
 oval(x,y,r*1.25,r*1.25,col);oval(x,y,r,r,'white')
 if(b.big)for(let j=0;j<18;j++){
 let t=Math.random()*W*b.dir,h=y+(Math.random()-.5)*135
 line(x+t,h,x+t+160*b.dir,h,3,col)
 }
 c.restore()
 }
 for(let p of particles)line(p.x,p.y,p.x+p.vx*.052,p.y+p.vy*.052,4,p.color)
 c.restore()
 if(cutTime>0){
  const casting=F.filter(a=>a.action==='super'&&!a.fired&&a.anim>0)
  casting.forEach((a,i)=>drawCutIn(a,casting.length===1?120:85+i*169,casting.length===1?250:172))
 }
 F.forEach(hud)
 text(Math.ceil(clock),W/2,40,48,clock<=10?'#ff4932':'#fff')
 if(ready>0){
  const fight=ready<=.43
  const age=fight?.43-ready:1.25-ready
  const scale=1+.44*Math.exp(-age*15)
  c.save()
  c.translate(W/2,218)
  c.scale(scale,scale)
  c.transform(1,-.045,0,1,0,0)
  c.fillStyle='#060c26a6'
  c.fillRect(-W,-46,W*2,92)
  line(-W,-46,W,-46,3,colors[0])
  line(-W,46,W,46,3,colors[1])
  text(fight?'FIGHT!':'READY',0,0,80,fight?'#ffdb29':'white')
  c.restore()
 }
 if(phase==='end'){
  const age=finishDuration-wait
  let title=F.some(a=>!a.hp)?'K.O.':'TIME UP'
  if(age>=1.05){
   title='DRAW'
   if(winner>=0){
    const player=winner&&solo?'CPU':winner+1+'P'
    title=player+'  '+roster[F[winner].hero].name+' WINS!'
   }
  }
  text(title,W/2,age<.55?195:133,age<.55?90:55,'#ffda30')
 }
}
let last=0
function frame(ms){
 let dt=Math.min(.05,(ms-last)/1000);last=ms;now+=dt
 if(phase==='fight'||phase==='end'){
 for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}
 particles=particles.filter(p=>p.t>0)
 if(phase==='end'){
  advanceFinish(dt)
 }else while(dt>0&&phase==='fight'){let d=Math.min(.012,dt);step(d);dt-=d}
 draw()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
