const frames=[
 [[12,0,345,416,201],[428,24,392,382,617],[853,20,469,392,1044],[1326,23,443,396,1506],[23,465,342,411,211],[439,424,320,420,602],[826,471,455,406,1030],[1347,450,392,427,1555]],
 [[43,0,317,425,206],[428,18,400,403,637],[862,0,460,423,1082],[1340,0,429,424,1518],[42,442,324,436,199],[472,427,316,400,625],[840,451,433,427,1044],[1328,453,397,422,1544]],
 [[24,21,329,401,198],[433,41,385,370,642],[864,39,448,383,1060],[1335,11,427,411,1505],[24,487,342,387,202],[447,443,317,397,610],[825,492,447,382,1020],[1346,467,393,407,1558]],
 [[54,14,251,323,184],[375,47,288,277,519],[744,26,329,311,876],[1121,15,310,321,1242],[42,388,275,313,179],[401,369,218,302,512],[710,397,324,301,846],[1129,382,276,319,1275],[34,819,280,252,174],[405,724,225,344,519],[740,834,262,236,876],[1121,735,266,339,1256]],
 [[55,17,249,329,184],[373,44,300,290,523],[737,25,332,317,870],[1127,15,309,327,1247],[42,379,269,328,176],[417,363,209,315,523],[715,384,329,320,853],[1127,386,278,317,1274],[42,831,272,237,178],[421,721,205,347,525],[745,829,260,238,880],[1171,729,207,339,1276]],
 [[27,35,266,298,165],[375,50,282,275,516],[731,35,330,298,863],[1101,22,328,311,1229],[37,398,271,296,172],[395,370,237,297,515],[714,404,325,290,850],[1107,381,300,314,1265],[35,834,269,235,169],[410,726,237,341,530],[760,852,254,217,892],[1127,739,262,334,1260]]
]
const $=id=>document.getElementById(id)
const names=['KAI','RIN','HAKU','SORA','EN','NAGI']
const [bg,moves,...heroes]=['arena.jpg','moves.webp',...names.map(n=>n.toLowerCase()+'.webp')].map(file=>{
 const img=new Image()
 img.src='../sky-clash/'+file
 return img
})
const ring=$('ring'), c=ring.getContext('2d'), panel=$('panel'), music=document.querySelector('audio')
const bars=[...document.querySelectorAll('progress')]
let team=[0,1],stage=1,level=0,question,deck,review,missed,hp,total,combo,best,correct,attack,ended
let sound=localStorage.kukuSound!=='off',audio
let remaining=0,limit=0,lastTick=0,warning=0
music.volume=.24
function unlock(){
 if(sound&&!audio&&window.AudioContext)audio=new AudioContext()
 if(sound)audio?.resume()
 setSound()
}
function tick(){
 const now=performance.now()
 if(!question||attack||ended||panel.open||document.hidden){lastTick=now;return}
 remaining=Math.max(0,remaining-(now-lastTick))
 lastTick=now
 const seconds=Math.ceil(remaining/1000)
 $('time').style.transform='scaleX('+remaining/limit+')'
 $('timer').classList.toggle('danger',seconds<=3)
 if(seconds!==warning){
  warning=seconds
  $('seconds').textContent=seconds
  if(seconds>0&&seconds<=3)tone(660,440,.11)
 }
 if(!remaining)answer(null)
}
function setSound(){
 $('wave').setAttribute('d',sound?'M16 9q3 3 0 6M19 6q6 6 0 12':'M16 9l6 6m0-6l-6 6')
 $('sound').setAttribute('aria-pressed',sound)
 if(!sound||document.hidden||panel.open)music.pause()
 else music.play().catch(()=>{})
}
function tone(from,to,duration,delay=0){
 if(!sound||!audio)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 o.type='triangle'
 o.frequency.setValueAtTime(from,t)
 o.frequency.exponentialRampToValueAtTime(to,t+duration)
 g.gain.setValueAtTime(.32,t)
 g.gain.exponentialRampToValueAtTime(.001,t+duration)
 o.connect(g).connect(audio.destination)
 o.start(t);o.stop(t+duration)
}
$('sound').onclick=()=>{localStorage.kukuSound=(sound=!sound)?'on':'off';setSound()}
document.addEventListener('visibilitychange',()=>{lastTick=performance.now();setSound()})
function portraits(){
 document.querySelectorAll('section').forEach((el,i)=>{
  const id=team[i],ctx=el.querySelector('canvas').getContext('2d')
  el.querySelector('b').textContent=names[id]
  const [x,y,w,h]=frames[id][0],size=h*.31
  ctx.clearRect(0,0,130,130)
  ctx.drawImage(heroes[id],x+w*.425,y+h*.04,size,size,0,0,130,130)
 })
}
function shuffle(list){
 for(let i=list.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
function start(){
 panel.close()
 document.body.classList.remove('intro')
 unlock()
 tone(440,660,.16);tone(660,990,.23,.12)
 team[1]=(team[0]+stage)%6
 portraits()
 hp=[100,100]
 bars.forEach(b=>b.value=100)
 combo=correct=total=best=0
 ended=false
 missed=new Set()
 review=[]
 deck=[]
 $('level').textContent=(level?level+'の段':'すべての段')+' ▾'
 ask()
}
function ask(){
 limit=remaining=(9-stage)*1000
 lastTick=performance.now()
 tick()
 if(!deck.length){
  for(let a=1;a<=9;a++)if(!level||a===level)
   for(let b=1;b<=9;b++)deck.push([a,b])
  shuffle(deck)
 }
 const retry=review.length&&review[0].due<=total
 question=retry?review.shift().q:deck.pop()
 const [a,b]=question,n=a*b
 const near=shuffle([...new Set([n+a,n-a,n+b,n-b,n+1,n-1,n+10,n-10])].filter(x=>x>0&&x<=81))
 $('sum').innerHTML=a+' × '+b+' = <span>?</span>'
 $('count').innerHTML='第<b>'+(total+1)+'</b>問'
 $('combo').innerHTML='<b>'+combo+'</b>コンボ'
 $('hint').textContent=retry?'もう一度チャレンジ！':combo%3===2?'次の正解で必殺技！':'答えをえらんで攻撃！　3連続正解で必殺技！'
 $('choices').replaceChildren()
 shuffle([n,...near.slice(0,3)]).forEach((x,i)=>{
  const btn=document.createElement('button')
  btn.innerHTML='<kbd aria-hidden="true">'+(i+1)+'</kbd>'+x
  btn.value=x
  btn.onclick=()=>answer(btn)
  $('choices').append(btn)
 })
}
function answer(btn){
 if(attack||ended||panel.open||document.hidden)return
 if(btn){
  tick()
  if(attack)return
  unlock()
 }
 const [a,b]=question,n=a*b,ok=btn&&+btn.value===n
 total++
 if(ok){correct++;best=Math.max(best,++combo)}
 else{
  combo=0
  missed.add(a+' × '+b+' = '+n)
  review.push({q:question,due:total+2})
 }
 const special=ok&&combo%3===0
 for(const el of $('choices').children){
  el.disabled=true
  if(+el.value===n)el.className='good'
  else if(el===btn)el.className='bad'
 }
 $('sum').querySelector('span').textContent=n
 $('combo').innerHTML='<b>'+combo+'</b>コンボ'
 $('hint').textContent=ok?(special?'必殺技！　天空波！':'正解！　'+(combo%3===1?'パンチ！':'キック！')):(btn?'おしい！　':'時間切れ！　')+a+' × '+b+' は '+n+' だよ'
 attack={time:performance.now(),side:ok?0:1,timeout:!btn,special,damage:ok?(special?30:10):20,hit:false}
 tone(ok?450:210,ok?990:85,.22)
}
function impact(){
 const {side,special,damage}=attack,target=1-side
 attack.hit=true
 hp[target]=Math.max(0,hp[target]-damage)
 bars[target].value=hp[target]
 ended=!hp[target]
 $('hit').textContent=ended?'K.O.':special?'SUPER!':attack.timeout?'TIME UP!':side?'MISS!':combo+' HIT!'
 $('hit').style.color=side?'#ff8460':'#ffdf35'
 tone(special?450:230,35,special?.55:.29)
 if(special)tone(700,120,.45,.1)
}
function show(title,body=''){
 panel.classList.remove('opening')
 panel.innerHTML='<h2>'+title+'</h2>'+body
 panel.showModal()
 music.pause()
}
function button(label,fn,cls='',parent=panel){
 const el=document.createElement('button')
 el.textContent=label
 el.onclick=fn
 el.className=cls
 parent.append(el)
}
function resume(){lastTick=performance.now();panel.close();unlock()}
function finish(){
 const won=hp[0]>0
 show(won?(stage===5?'全員撃破！':'勝利！'):'もう一度挑戦しよう！',
 '<p>'+total+'問中 '+correct+'問正解　最高 '+best+' コンボ</p>'+
 (missed.size?'<p>おさらい<br>'+[...missed].join('<br>')+'</p>':'<p>全問正解！</p>'))
 if(won&&stage<5)button('次の相手へ',()=>{stage++;start()},'primary')
 button('もう一度',start,won&&stage<5?'':'primary')
 button('段をえらぶ',levels)
 button('キャラクターをえらぶ',characters)
}
function grid(){
 const box=document.createElement('div')
 box.className='grid'
 panel.append(box)
 return box
}
function cancel(){button('もどる',ended?finish:resume)}
function levels(){
 show('段をえらんでスタート！','<p>8秒以内に答えよう！ 時間切れで相手が攻撃！</p>')
 panel.classList.add('opening')
 const art=new Image()
 art.src='cover.jpg?v=2'
 art.alt='九九バトル'
 panel.prepend(art)
 const box=grid()
 for(let n=1;n<=9;n++)button(n+'の段',()=>{level=n;stage=1;start()},level===n?'selected':'',box)
 button('すべての段',()=>{level=0;stage=1;start()},!level?'selected':'')
 if(question)cancel()
 else{
  const toggle=document.createElement('button')
  toggle.className='soundSwitch'
  const sync=()=>{toggle.textContent=sound?'♪ 音あり':'♪ 音なし';toggle.setAttribute('aria-pressed',sound)}
  toggle.onclick=()=>{$('sound').click();sync()}
  sync()
  panel.append(toggle)
 }
}
function characters(){
 show('キャラクターをえらぼう','<p>選ぶと新しい試合が始まるよ</p>')
 const box=grid()
 names.forEach((name,i)=>button(name,()=>{team[0]=i;stage=1;start()},i===team[0]?'selected':'',box))
 cancel()
}
$('menu').onclick=()=>{
 if(attack)return
 show('第 '+stage+' 戦　／　全 5 戦','<p>正解で攻撃！ まちがい・時間切れで反撃！<br>3連続正解で必殺技が出るよ。<br>答えをタップ、または数字キー 1〜4</p>')
 button('つづける',resume,'primary')
 button('段をえらぶ',levels)
 button('キャラクターをえらぶ',characters)
 button('この試合をやり直す',start)
}
$('level').onclick=()=>{if(!attack)levels()}
panel.oncancel=e=>{e.preventDefault();if(question&&!ended)resume()}
addEventListener('keydown',e=>{
 if(e.repeat||panel.open||e.metaKey||e.ctrlKey||e.altKey)return
 if(/^[1-4]$/.test(e.key))$('choices').children[e.key-1]?.click()
 if(e.key==='Escape')$('menu').click()
})
function fighter(i,x,y,h,pose){
 const id=team[i],scale=h/frames[id][0][3]
 c.save()
 c.translate(x,y)
 c.scale(i?-1:1,1)
 c.fillStyle='#26141a66'
 c.beginPath();c.ellipse(0,0,h*.47,h*.06,0,0,Math.PI*2);c.fill()
 if(pose>=8&&id<3)c.drawImage(moves,(pose-8)*362,id*362,362,362,-h*.56,-h*1.1,h*1.13,h*1.13)
 else{
  const [sx,sy,w,sh,mid]=frames[id][pose]
  c.drawImage(heroes[id],sx,sy,w,sh,(sx-mid)*scale,-sh*scale,w*scale,sh*scale)
 }
 c.restore()
}
function burst(x,y,r,color){
 c.save()
 c.translate(x,y)
 const glow=c.createRadialGradient(0,0,0,0,0,r)
 glow.addColorStop(0,'white');glow.addColorStop(.26,'white');glow.addColorStop(.48,color);glow.addColorStop(1,color+'00')
 c.fillStyle=glow;c.fillRect(-r,-r,r*2,r*2)
 c.fillStyle='#fffcca'
 for(let j=0;j<15;j++){
  c.rotate(2*Math.PI/15)
  c.beginPath();c.moveTo(0,0);c.lineTo(r*(.7+.6*Math.sin(j*8)),0);c.lineTo(.22*r,.06*r);c.fill()
 }
 c.restore()
}
function draw(now){
 tick()
 const W=ring.clientWidth,H=ring.clientHeight,d=Math.min(devicePixelRatio,2)
 if(ring.width!==Math.round(W*d)||ring.height!==Math.round(H*d)){
  ring.width=Math.round(W*d);ring.height=Math.round(H*d)
 }
 c.setTransform(d,0,0,d,0,0)
 const h=Math.min(H*.59,W*.46),floor=H*.87,dist=Math.min(W*.26,h*1.33)
 const t=attack?(now-attack.time)/1000:0
 if(attack&&t>=.32&&!attack.hit)impact()
 const shake=t>.32&&t<.46?Math.sin(t*190)*h*.022:0
 c.translate(shake,0)
 const width=Math.max(W+20,H*1.5)
 c.drawImage(bg,(W-width)/2,0,width,H)
 const side=attack?.side,superMove=attack?.special
 if(superMove&&t<.6){c.fillStyle='#0c1d5288';c.fillRect(0,0,W,H)}
 for(const i of attack?[1-side,side]:[0,1]){
  const dir=i?-1:1
  let x=W/2-dir*dist,pose=0,height=h*(1+.012*Math.sin(now*.005+i*3))
  if(attack&&i===side){
   const rush=Math.min(1,t/.28,Math.max(0,(.85-t)/.32))
   if(!superMove)x+=dir*(dist*2-h*.72)*rush
   pose=t<.24?(superMove?4:1):t<.6?(superMove?6:combo%3===2?3:2):0
  }else if(attack&&t>=.32){
   pose=t<.72?7:0
   x-=dir*h*.075*Math.max(0,1-(t-.32)/.45)
  }
  if(ended&&t>.78)pose=hp[i]?11:10
  fighter(i,x,floor,height,pose)
 }
 if(attack){
  const dir=side?-1:1
  if(superMove&&t<.32)burst(W/2+dir*((2*dist-.57*h)*Math.pow(t/.32,3)-dist+.57*h),floor-h*.59,h*(.1+t*.64),'#00cfff')
  if(t>=.32&&t<.62)burst(W/2+dir*(dist-.13*h),floor-h*.61,h*(superMove?1:.52)*(.62-t)/.3,superMove?'#12dbff':'#ff8400')
  if(t>(ended||side?1.85:superMove?1.2:.96)){
   attack=null
   $('hit').textContent=''
   if(ended)finish()
   else ask()
  }
 }
 requestAnimationFrame(draw)
}
Promise.all([bg,moves,...heroes].map(img=>img.decode())).then(()=>{
 portraits()
 levels()
 $('sound').setAttribute('aria-pressed',sound)
 if(!sound)setSound()
 requestAnimationFrame(draw)
})
