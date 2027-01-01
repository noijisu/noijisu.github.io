const $=id=>document.getElementById(id),cv=document.querySelector('canvas'),ctx=cv.getContext('2d')
const music=document.querySelector('audio'),colors=['#18eaff','#ff7323']
const roster=[
 {name:'KAI',label:'カイ',sprite:'kai.webp',level:'やさしい'},
 {name:'RIN',label:'リン',sprite:'rin.webp',level:'ふつう'},
 {name:'HAKU',label:'ハク',sprite:'haku.webp',level:'つよい'}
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
const inputs=[],images=['arena.jpg',...roster.map(hero=>hero.sprite)].map(src=>{let i=new Image;i.src=src;return i})
Promise.all(images.map(i=>i.decode())).then(()=>{
 document.querySelectorAll('.pick').forEach((button,side)=>{
  const preview=button.querySelector('canvas').getContext('2d')
  function refresh(){
   const index=selected[side]
   const [x,y,w,h]=frames[index][0]
   const scale=Math.min(160/w,200/h)
   preview.clearRect(0,0,160,200)
   preview.drawImage(images[index+1],x,y,w,h,(160-w*scale)/2,200-h*scale,w*scale,h*scale)
   const hero=roster[index]
   button.querySelector('strong').textContent=hero.label
   if(side)button.querySelector('small').textContent='CPU '+hero.level
  }
  button.onclick=()=>{
   selected[side]=(selected[side]+1)%roster.length
   refresh()
   beep(620)
  }
  refresh()
  button.disabled=false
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
 $('pause').hidden=$('pads').hidden=next!=='fight'
 $('overlay').hidden=next==='end'||next==='fight'||next==='menu'
 $('sound').hidden=next==='fight'||next==='end'
 sync()
}
function start(cpu){
 unlock();solo=cpu;resize()
 F=[0,1].map(i=>({i,hero:selected[i],x:W*(i?.72:.28),y:0,dir:i?-1:1,hp:160,trail:160,energy:35,stun:0,cd:0,v:0,combo:0,chain:0,anim:0,action:'',pose:0,block:false,brain:{}}))
 $('pads').classList.toggle('solo',solo);inputs[1].el.hidden=solo
 balls=[];particles=[];freeze=shake=thought=0;clock=60;ready=1.25;music.currentTime=0
 mode('fight');beep(440,.33,.18,880)
}
$('two').onclick=()=>start(false);$('one').onclick=()=>start(true)
function overlay(type,title,desc,ok){
 mode(type);document.querySelector('h2').textContent=title;$('details').textContent=desc;$('ok').textContent=ok;$('home').hidden=type==='help'
}
$('help').onclick=()=>overlay('help','HOW TO PLAY','スマホを横に持ち、左が1P、右が2P。60秒一本勝負！\n丸いパッドで移動。上で飛行、離すと着地。\n打撃は長押しで連続技。気弾で遠距離攻撃。\n防御でダメージを軽減。ゲージ満タンで必殺技！','戻る')
$('ok').onclick=()=>{unlock();if(phase==='paused'){resize();mode('fight')}else if(phase==='result')start(solo);else mode('menu')}
$('home').onclick=()=>mode('menu')
function pause(){if(phase==='fight')overlay('paused','PAUSE','上にスライドで飛行　／　打撃長押しで連続攻撃','再開')}
$('pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function spark(x,y,color,n=14){
 for(let i=0;i<n;i++){
 let a=Math.random()*Math.PI*2,s=70+Math.random()*500
 particles.push({x,y,color:i%2?color:'white',vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.08+Math.random()*.22})
 }
}
function strike(a,b,d,power){
 let guard=b.block,amount=guard?Math.ceil(d*.18):d
 b.hp=Math.max(0,b.hp-amount)
 b.v=a.dir*(guard?120:power?960:280)
 if(!guard){
 b.stun=power?.46:.21
 b.anim=0;b.action=''
 a.combo=a.chain>0?a.combo+1:1;a.chain=.75
 }
 b.energy=Math.min(100,b.energy+d*.86);a.energy=Math.min(100,a.energy+(power?0:7))
 spark(b.x-b.dir*-24,284-b.y,guard?'#76eaff':'#ffb01f',power?56:18)
 shake=guard?2:power?15:6;freeze=power?.092:.042
 impact(guard?4200:1600,power?.45:.16,.52);beep(guard?950:245,.18,.3,guard?440:55,'triangle')
}
function cpuMove(a,b){
 const distance=Math.abs(b.x-a.x)
 const roll=Math.random()
 const up=b.y>a.y+35
 const approach=distance>110?a.dir:0
 if(roster[a.hero].name==='KAI'){
  thought=.5+Math.random()*.35
  if(roll<.22)return {act:'',x:0,y:0}
  const act=a.energy>=100?'super':distance<118?'punch':roll<.5?'shot':''
  return {act,x:approach*.55,y:up?-1:0}
 }
 if(roster[a.hero].name==='HAKU'){
  thought=.1+Math.random()*.07
  const incoming=balls.some(p=>p.a===b&&!p.hit&&Math.abs(p.y-(284-a.y))<65&&
   (a.x-p.x)*p.dir>0&&(a.x-p.x)*p.dir<150)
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
function step(dt){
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
 a.block=free&&k.act==='guard'
 let moving=free&&!a.block&&Math.abs(k.x)>.16
 if(moving)a.x+=k.x*dt*345
 a.y=clamp(a.y+dt*(free&&k.y<-.2?-k.y*275:k.y>.4?-370:-182),0,134)
 if(free&&!a.block&&a.cd<=0&&k.act){
 let v=k.act
 if(v!=='super'||a.energy>=100){
 a.action=v;a.anim=v==='super'?.75:v==='shot'?.33:.225
 a.cd=a.anim+(v==='punch'?.069:.18)
 // Give beginners a clear opening after each of Kai's attacks.
 if(solo&&a.i&&roster[a.hero].name==='KAI'){
  a.cd+=.7
  a.brain={act:'',x:0,y:0}
  thought=a.cd
 }
 a.wind=v==='super'?.32:v==='shot'?.14:.075
 a.fired=false;a.kick=v==='punch'&&a.chain>0&&a.combo%2===1
 inputs[a.i].tap=''
 if(v==='super'){a.energy=0;beep(155,.34,.24,1290,'triangle')}
 if(v==='punch'){a.v=a.dir*480;impact(2800,.1,.13)}
 }
 }
 a.pose=a.stun>0?7:a.anim>0?(a.action==='punch'?(a.kick?3:2):a.action==='super'&&!a.fired?4:6):a.block?4:a.y>5?5:moving?1:0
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
 let b=F[1-a.i]
 if(a.action==='punch'){
 if(Math.abs(a.x-b.x)<131&&Math.abs(a.y-b.y)<80)hits.push([a,b,a.kick?13:10,false])
 }else{
 let big=a.action==='super'
 balls.push({a,x:a.x+a.dir*57,y:284-a.y,dir:a.dir,big,life:big?.32:2,hit:false})
 beep(big?550:1050,big?.48:.19,.17,90,'sawtooth')
 if(big){impact(1300,.5,.5);shake=8}
 }
 }
 }
 for(let p of balls){
 p.life-=dt
 if(!p.big)p.x+=p.dir*560*dt
 let b=F[1-p.a.i]
 if(!p.hit&&(p.big?(b.x-p.x)*p.dir>-20:Math.abs(b.x-p.x)<48)&&Math.abs(284-b.y-p.y)<(p.big?90:62)){
 hits.push([p.a,b,p.big?38:12,p.big]);p.hit=true;if(!p.big)p.life=0
 }
 }
 balls=balls.filter(p=>p.life>0&&p.x>-50&&p.x<W+50)
 for(let hit of hits)strike(...hit)
 if(clock<=0||F.some(a=>!a.hp)){
 clock=Math.max(0,clock)
 mode('end');wait=1.25;beep(440,.7,.2,90,'triangle')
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
 [[24,21,329,401,198],[433,41,385,370,642],[864,39,448,383,1060],[1335,11,427,411,1505],[24,487,342,387,202],[447,443,317,397,610],[825,492,447,382,1020],[1346,467,393,407,1558]]
]
function drawFighter(a){
 let col=colors[a.i],p=a.hp?a.pose:7,[sx,sy,sw,sh,mid]=frames[a.hero][p]
 let y=358-a.y+(p===0?Math.sin(now*6+a.i)*2:0),x=a.x
 oval(x,359,65-a.y*.16,10,'#31183955')
 c.save();c.translate(x,y);c.scale(a.dir,1)
 if(a.energy>=100||a.action==='super'&&a.anim>0){
 for(let j=0;j<16;j++){
 let u=(j*17+now*140)%158
 line(Math.sin(j*35)*60,-u,Math.sin(j*35)*64,-u-15,3,col+'cc')
 }
 c.shadowBlur=16;c.shadowColor=col
 }
 if(!a.hp){c.rotate(-1.2);c.translate(58,-5)}
 let s=.375
 c.drawImage(images[1+a.hero],sx,sy,sw,sh,(sx-mid)*s,-sh*s,sw*s,sh*s)
 c.restore()
 if(a.block){
 c.beginPath();c.arc(x,y-78,84,a.dir>0?-.88:2.26,a.dir>0?.88:4.02);c.fillStyle='#89eeff77';c.fill();c.strokeStyle='white';c.lineWidth=4;c.stroke()
 }
 if(a.y<92&&a.hp)text(solo&&a.i?'CPU':a.i+1+'P',x,y-174,19,col)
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
 if(a.chain>0&&a.combo>=2)text(a.combo+' HIT',i?W-42:42,113,34,'#ffec39',align)
 inputs[i].el.querySelector('.super').classList.toggle('ready',a.energy>=100)
}
function draw(){
 c.save()
 if(shake>1)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)
 c.drawImage(images[0],-10,-6,W+20,513)
 if(balls.some(b=>b.big)){c.fillStyle='#10063070';c.fillRect(0,0,W,H)}
 F.forEach(drawFighter)
 for(let b of balls){
 const col=b.a.hero===2?'#58ffad':colors[b.a.i],x=b.x,y=b.y,X=b.big?x+W*b.dir:x-68*b.dir,r=b.big?36:19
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
 F.forEach(hud)
 text(Math.ceil(clock),W/2,40,48,clock<=10?'#ff4932':'#fff')
 if(ready>0)text(ready>.43?'READY':'FIGHT!',W/2,222,84,'#ffdb29')
 if(phase==='end')text(clock?'K.O.':'TIME UP',W/2,221,96,'#ffda30')
}
let last=0
function frame(ms){
 let dt=Math.min(.05,(ms-last)/1000);last=ms;now+=dt
 if(phase==='fight'||phase==='end'){
 for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}
 particles=particles.filter(p=>p.t>0)
 if(phase==='end'){
 shake=0
 if((wait-=dt)<=0){
 let n=F[0].hp===F[1].hp?-1:F[0].hp>F[1].hp?0:1
 overlay('result',n<0?'DRAW':(n&&solo?'CPU':n+1+'P')+' WINS!', F.map(a=>roster[a.hero].name+'　'+a.hp+' HP').join('　　 '),'もう一度')
 }
 }else while(dt>0&&phase==='fight'){let d=Math.min(.012,dt);step(d);dt-=d}
 draw()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
