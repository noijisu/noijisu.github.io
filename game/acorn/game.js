const $=id=>document.getElementById(id)
const ctx=$('field').getContext('2d'),sheet=new Image()
sheet.src='team.png'
const rects=[[0,80,506,416],[520,41,493,457],[1054,3,482,492],[37,658,355,343],[401,555,525,451],[951,512,579,494]]
const units=[
 // name, cost, cooldown, hp, damage, delay, range, speed, size
 ['リス剣士',30,1.6,85,21,.85,74,81,101],
 ['盾ハム',60,4,285,12,1.2,77,48,118],
 ['弓うさぎ',85,5,60,32,1.45,270,58,105],
 ['コキノコ',0,0,78,15,1,68,55,84],
 ['オニタケ',0,0,215,33,1.35,96,43,135],
 ['キノコ王',0,0,650,55,1.65,137,29,200]
].map(([name,cost,cd,hp,atk,delay,range,speed,size])=>({name,cost,cd,hp,atk,delay,range,speed,size}))
const stages=['花の草原','赤い軍団','王の決戦']
let mode='loading',stage,time,nuts,farm,charge,cd,bases,army,fx,serial,next,wave,notice,boss,unlocked=Math.max(1,Math.min(3,Number(localStorage.acornStage)||1))
let speed=1,aspect=1
$('speed').onclick=()=>{speed=3-speed;$('speed').textContent='×'+speed}
let audio,sound=localStorage.acornSound!=='off',beat=0
function tone(f,d=.12,vol=.06,to=f,lag=0){
 if(!sound||!audio||document.hidden)return
 const t=audio.currentTime+lag,o=audio.createOscillator(),g=audio.createGain()
 o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d)
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d)
}
function unlock(){
 if(sound&&!audio&&window.AudioContext)audio=new AudioContext()
 if(sound)audio?.resume()
}
function setSound(){$('sound').textContent=sound?'♪ ON':'♪ OFF'}
$('sound').onclick=()=>{sound=!sound;localStorage.acornSound=sound?'on':'off';setSound();unlock();tone(660)}
setSound()
function sprite(c,k,x,y,w,angle=0){
 const [sx,sy,sw,sh]=rects[k],h=w*sh/sw
 c.save();c.translate(x,y);if(c===ctx)c.scale(1,aspect);c.rotate(angle)
 c.drawImage(sheet,sx,sy,sw,sh,-w/2,-h,w,h)
 c.restore()
}
function home(){
 mode='home'
 $('overlay').hidden=$('hud').hidden=$('speed').hidden=$('pause').hidden=document.querySelector('footer').hidden=true
 $('home').hidden=false
 $('notice').textContent=''
 $('stages').replaceChildren()
 stages.forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=(i+1)+'　'+name
  b.disabled=i>=unlocked
  b.onclick=()=>start(i)
  $('stages').append(b)
 })
}
function start(i){
 unlock()
 mode='battle';stage=i;time=wave=serial=farm=beat=0
 nuts=135;charge=7;next=2.8;boss=false;cd=[0,0,0]
 army=[];fx=[]
 bases=[0,1].map(j=>{
  const hp=j?480+stage*260:600
  return {x:j?1020:180,y:440,hp,max:hp,side:j,base:true}
 })
 $('home').hidden=$('overlay').hidden=true
 $('hud').hidden=$('speed').hidden=$('pause').hidden=document.querySelector('footer').hidden=false
 $('stage').textContent=(i+1)+'　'+stages[i]
 for(const id of ['left','right'])$(id).innerHTML='<i></i><b></b>'
 say('下の仲間をタップして出撃！',3)
 spawn(3)
 tone(440,.25);tone(660,.35,.1,660,.1)
 refresh()
}
function say(msg,seconds=1.5){$('notice').textContent=msg;notice=time+seconds}
function spawn(k){
 const u=units[k],side=+(k>=3),max=Math.round(u.hp*(side?1+stage*.18:1))
 army.push({...u,k,side,id:serial++,x:side?1020:180,y:468+((serial*17)%46),hp:max,max,wait:.35,swing:0,flash:0,walk:true,dir:side?-1:1})
 if(k===5){boss=true;say('キノコ王があらわれた！',2.5);tone(250,.7,.24,55)}
}
function buy(k){
 if(mode!=='battle'||cd[k]>0||nuts<units[k].cost)return
 nuts-=units[k].cost;cd[k]=units[k].cd;spawn(k);tone(370+90*k,.16,.14,850);refresh()
}
const price=()=>70+farm*45
$('farm').onclick=()=>{
 if(mode!=='battle'||farm>=3||nuts<price())return
 nuts-=price();farm++
 say('収穫アップ！　毎秒 '+(12+farm*5)+' 個')
 tone(500,.35,.18,1100);refresh()
}
$('power').onclick=()=>{
 if(mode!=='battle'||charge<18)return
 charge=0
 for(const u of army)if(u.side){
  hit(u,125)
  u.x=Math.min(1020,u.x+85)
  fx.push({type:'star',x:u.x,y:u.y-50,t:.48,life:.48})
 }
 tone(1400,.55,.27,42);say('流星アタック！');refresh()
}
function refresh(){
 bases.forEach((a,j)=>{
  const el=$(j?'right':'left')
  el.firstChild.style.transform='scaleX('+Math.max(0,a.hp/a.max)+')'
  el.lastChild.textContent=(j?'キノコ城 ':'木の実の家 ')+Math.max(0,a.hp)
 })
 $('nut').textContent=Math.floor(nuts)
 $('farm').disabled=farm>=3||nuts<price()
 $('farm').textContent=farm===3?'収穫 MAX':'収穫UP　'+price()
 ;[...$('army').children].forEach((b,k)=>{
  b.disabled=nuts<units[k].cost||cd[k]>0
  b.style.setProperty('--cool',cd[k]/units[k].cd)
 })
 $('power').disabled=charge<18
 $('power').textContent=charge<18?'あと '+Math.ceil(18-charge)+' 秒':'流星アタック'
}
function hit(target,n){
 target.hp-=n;target.flash=.12
 fx.push({type:'hit',x:target.x+Math.random()*24-12,y:target.y-70*aspect,t:.5,life:.5,n})
 if(target.hp<=0&&!target.base&&target.side)nuts+=target.k===3?9:22
}
function update(dt){
 time+=dt;charge=Math.min(18,charge+dt);nuts=Math.min(999,nuts+dt*(12+farm*5))
 cd=cd.map(x=>Math.max(0,x-dt))
 if(time>=notice)$('notice').textContent=''
 if(time>beat*.32){
  const n=[392,494,587,659,587,494,440,330,349,440,523,587,523,440,392,294][beat%16]
  tone(n,.25,.038);if(beat%4===0)tone(n/2,.49,.06)
  beat++
 }
 if(time>=next){
  wave++
  spawn(wave%[5,3,2][stage]===0?4:3)
  if(stage&&wave%5===0)spawn(3)
  next=time+Math.max(1.35,3.65-stage*.52-Math.min(.52,time*.009))
 }
 if(stage===2&&!boss&&(time>16||bases[1].hp<850))spawn(5)
 for(const u of army){
  if(u.hp<=0)continue
  u.wait-=dt;u.swing-=dt;u.flash-=dt
  let target=bases[1-u.side],dist=Math.abs(target.x-u.x)
  for(const v of army){
   if(v.side===u.side||v.hp<=0)continue
   const gap=Math.abs(v.x-u.x)
   if(gap<=dist){target=v;dist=gap}
  }
  u.walk=dist>u.range
  if(u.walk){
   let step=Math.min(u.speed*dt,dist-u.range)
   for(const v of army){
    if(v.side!==u.side||v.k!==u.k||v.id>=u.id||v.hp<=0)continue
    const gap=(v.x-u.x)*u.dir
    if(gap>=0&&gap<43&&gap+u.range<dist&&v.walk)step=0
   }
   u.x+=step*u.dir
  }else if(u.wait<=0){
   u.wait=u.delay;u.swing=.25
   if(u.k===2)fx.push({type:'arrow',x:u.x,y:u.y-60,end:target.x,t:.18,life:.18})
   hit(target,u.atk+(u.side?stage*3:0))
   tone(u.k===2?850:155,.1,.095,60)
   if(target.base&&target.hp<=0){refresh();end(!u.side);return}
  }
 }
 army=army.filter(u=>u.hp>0)
 fx=fx.filter(e=>(e.t-=dt)>0)
 refresh()
}
function popup(title,msg,label,action){
 $('overlay').hidden=false
 document.querySelector('h2').textContent=title
 document.querySelector('article p').textContent=msg
 $('again').textContent=label;$('again').onclick=action
}
function end(win){
 mode='end'
 if(win){unlocked=Math.max(unlocked,Math.min(3,stage+2));localStorage.acornStage=unlocked}
 const more=win&&stage<2
 popup(win?(more?'キノコ城を攻略！':'森に平和がもどった！'):'木の実の家が陥落…',
 win?stages[stage]+'　'+Math.floor(time)+'秒でクリア！':'盾ハムで弓うさぎを守ってみよう！',
 more?'次のステージへ':'もう一度',()=>start(stage+(more?1:0)))
 ;(win?[523,659,784,1047]:[440,349,220]).forEach((n,i)=>tone(n,.45,.16,n,.15*i))
}
$('back').onclick=home
$('pause').onclick=()=>{
 if(mode!=='battle')return
 mode='paused'
 popup('ひとやすみ','どんぐりをためて仲間を出撃！\n収穫UPでどんぐりが増えるよ。\n★ 流星アタックで敵全体を攻撃！','つづける',()=>{mode='battle';$('overlay').hidden=true})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('pause').click()})
addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey)return
 if(mode==='battle'){
  if(['1','2','3'].includes(e.key))buy(+e.key-1)
  if(e.key==='4')$('farm').click()
  if(e.key==='5')$('power').click()
  if(e.key==='Escape')$('pause').click()
 }else if(mode==='paused'&&e.key==='Escape')$('again').click()
})
function star(x,y,r){
 ctx.beginPath()
 for(let j=0;j<10;j++){
  const a=j*Math.PI/5-1.57,s=j%2?r*.45:r
  ctx.lineTo(x+s*Math.cos(a),y+s*Math.sin(a))
 }
 ctx.closePath();ctx.fillStyle='#ffed43';ctx.strokeStyle='#e56719';ctx.lineWidth=4;ctx.stroke();ctx.fill()
}
function draw(t){
 aspect=Math.min(mode==='home'?1.14:1.48,$('field').clientWidth/($('field').clientHeight*2))
 ctx.clearRect(0,0,1200,600)
 if(mode==='home'){
  for(const [k,x,y,w] of [[2,301,437,182],[1,452,443,191],[0,566,472,216],[3,719,468,141],[5,886,439,232]]){
   sprite(ctx,k,x,y+4*Math.sin(t*3+k),w)
  }
  return
 }
 for(const u of [...army].sort((a,b)=>a.y-b.y)){
  const step=u.walk?Math.sin(t*13+u.id):0,lunge=Math.max(0,u.swing*4)
  ctx.fillStyle='#622e1755'
  ctx.beginPath();ctx.ellipse(u.x,u.y,u.size*.4,9,0,0,Math.PI*2);ctx.fill()
  ctx.globalAlpha=u.flash>0?.64:1
  sprite(ctx,u.k,u.x+u.dir*lunge*18,u.y-3-Math.abs(step)*10,u.size,.065*step+.15*u.dir*lunge)
  ctx.globalAlpha=1
  if(u.hp<u.max){
   ctx.fillStyle='#3a2021';ctx.fillRect(u.x-28,u.y+1,56,8)
   ctx.fillStyle=u.side?'#ff487e':'#00f3bd';ctx.fillRect(u.x-26,u.y+3,52*Math.max(0,u.hp/u.max),4)
  }
 }
 for(const e of fx){
  const p=1-e.t/e.life
  if(e.type==='arrow'){
   const x=e.x+(e.end-e.x)*p,y=e.y-40*Math.sin(p*Math.PI)
   ctx.fillStyle='#73371f';ctx.fillRect(x-42,y,42,5)
   ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x+15,y+2);ctx.lineTo(x,y+10);ctx.fill()
  }else if(e.type==='star')star(e.x-140*(1-p),e.y-430*(1-p),55)
  else{
   if(p<.4)star(e.x,e.y,32*(1-p))
   ctx.font='900 32px system-ui';ctx.lineWidth=6;ctx.strokeStyle='#592019';ctx.fillStyle='#fffbc2'
   ctx.save();ctx.translate(e.x-16,e.y-90*p);ctx.scale(1,aspect);ctx.strokeText(e.n,0,0);ctx.fillText(e.n,0,0);ctx.restore()
  }
 }
}
let last=0
function frame(now){
 if(mode==='battle'){for(let i=0;i<speed&&mode==='battle';i++)update(Math.min(.06,(now-last)/1000))}
 last=now
 if(mode==='battle'||mode==='home'||mode==='end')draw(now/1000)
 requestAnimationFrame(frame)
}
sheet.decode().then(()=>{
 for(let i=0;i<3;i++){
  const b=document.createElement('button')
  b.innerHTML='<canvas width="164" height="128"></canvas><span>'+units[i].name+'</span><b>'+units[i].cost+'</b>'
  sprite(b.firstChild.getContext('2d'),i,77,127,126)
  b.onclick=()=>buy(i)
  $('army').append(b)
 }
 home()
 requestAnimationFrame(frame)
})
