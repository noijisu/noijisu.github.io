const $=id=>document.getElementById(id), c=document.querySelector('canvas').getContext('2d')
let W,H,topCrop
function resize(){
 const canvas=c.canvas,ratio=canvas.clientWidth/canvas.clientHeight
 H=Math.round(Math.max(232,Math.min(270,480/ratio)))
 W=Math.round(H*ratio)
 topCrop=Math.round((270-H)*.46)
 canvas.width=W;canvas.height=H
}
new ResizeObserver(resize).observe(c.canvas)
resize()
const ink='#242344',white='#fffdf1', gold='#ffdb37', pi=Math.PI
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function ball(x,y,r,color){
 for(let i=-r;i<=r;i++){let w=Math.round(Math.sqrt(r*r-i*i));box(x-w,y+i,w*2+1,1,color)}
}
function label(s,x,y,size){
 c.font='1000 '+size+'px system-ui';c.textAlign='center';c.lineWidth=4;c.lineJoin='round';c.strokeStyle=ink;c.strokeText(s,x,y);c.fillStyle=white;c.fillText(s,x,y)
}
const palette={'#':ink,w:white,p:'#ff91a0',b:'#adc5ee',r:'#ed3647',o:'#ff9234',y:gold,v:'#7853bb',d:'#503991',l:'#b38afa'}
function sprite(rows,x,y,s=1,flip=false){
 rows.forEach((row,j)=>[...row].forEach((a,i)=>{if(palette[a])box(x+(flip?row.length-i-1:i)*s,y+j*s,s,s,palette[a])}))
}
const rabbit=[
'...###..###.....',
'..#www##www#....',
'..#wpw##wpw#....',
'..#wpw##wpw#....',
'..#wpw##wpw#....',
'...#wwwwwww##...',
'..#wwwwwwwwww#..',
'.#wwwwwwwwwwww#.',
'.#wwwww##www###.',
'.#wwwww##www###.',
'.#wwwppwww#wwp#.',
'..#bwwwwwwwww#..',
'##.##bbbbbb##...',
'#rr##rrrrrrr#...',
'.##rr#rrroo#....',
'..###wwwwwb#....',
'.#wb#wwbwww#....',
'..##bbwwwwb#....']
function bunny(x,y,s,dir,step){
 sprite([...rabbit,...(step?['..#ww#####ww#...','...##.....##....']:['...#www#www#....','....#######.....'])],x-8*s,y-20*s,s,dir<0)
}
const foe=['....##..##....','.....####.....','...##llll##...','..#llvvvvvv#..','.#lvvvvvvvvv#.','#vvvvvvvvvvvv#','#vv##vvvv##vv#','#vv#w####w#vv#','#ddwwddddwwdd#','.##dddddddd##.','..#oo####oo#..','..###....###..']
const star=['.....#.....','....#y#....','....#y#....','####ywy####','#yywwyyyyy#','.#yyyyyyy#.','..#yyoyo#..','..#yoyoy#..','.#yo###oy#.','..##...##..']
const letters={S:'01111 11000 11000 01110 00011 00011 11110',T:'11111 01110 00100 00100 00100 00100 00100',A:'01110 11011 11011 11111 11011 11011 11011',R:'11110 11011 11011 11110 11110 11011 11011',H:'11011 11011 11011 11111 11011 11011 11011',O:'01110 11011 11011 11011 11011 11011 01110',P:'11110 11011 11011 11110 11000 11000 11000'}
function logo(){
 for(let [pad,dy,col] of [[6,3,white],[5,4,ink],[4,0,ink],[1,3,'#ac493a'],[0,0,null]]){
 let x=64
 for(let a of 'STAR HOP'){
 if(a===' '){x+=17;continue}
 letters[a].split(' ').forEach((row,j)=>[...row].forEach((n,i)=>{
 if(n==='1')box(x+i*8-pad,46+j*8-pad+dy,8+pad*2,8+pad*2,col||(x<260?['#fff790','#ffe751',gold,gold,'#ffc62b','#ffae26','#ff9626'][j]:j<4?white:'#c1f4ff'))
 }))
 x+=49
 }}
 label('ほ し の 浮 島',240,123,12)
}
let t=0,cam=0,level=0
function cloud(x,y,s){
 for(let [off,color] of [[4,'#b3edf6'],[0,white]]){
 for(let [a,r] of [[0,7],[10,13],[24,18],[40,10],[49,5]])ball(x+a*s,y+off,Math.round(r*s),color)
 box(x,y+off,49*s,7*s,color)
 }
}
function mill(x,y,s){
 for(let i=0;i<36;i++)box(x-6*s-i*s/7,y+i*s,(12+2*Math.floor(i/7))*s,s,'#ffedcd')
 box(x-2*s,y+18*s,4*s,6*s,'#574c70')
 for(let i=0;i<12;i++)box(x-i*s,y+(i-10)*s,2*i*s,s,'#dc5654')
 c.save();c.translate(x,y);c.rotate(t*.6)
 for(let i=0;i<4;i++){c.rotate(pi/2);box(0,-1,30*s,2*s,'#754655');box(9*s,-5*s,21*s,5*s,white);for(let j=10;j<=30;j+=5)box(j*s,-5*s,s,5*s,'#e3a871')}
 c.restore();ball(x,y,3*s,'#8e4652')
}
function sky(){
 let g=c.createLinearGradient(0,0,0,220)
 g.addColorStop(0,['#288cef','#a959ac','#302472'][level]);g.addColorStop(.64,['#77e6fa','#ffa487','#608fec'][level]);g.addColorStop(1,['#fffcca','#fff0ac','#ffb4b5'][level])
 c.fillStyle=g;c.fillRect(0,0,W,270)
 for(let i=0;i<22;i++){
 let x=(i*173-t*3-cam*.09)%(W+120);if(x< -80)x+=W+120
 if(i%3===0)cloud(x,42+i*37%112,1)
 else{let y=17+i*51%138;box(x,y,11,1,white);box(x+13,y,3,1,white)}
 }
 for(let k=0;k<2;k++){
 let d=cam*(.14+k*.13)
 for(let i=Math.floor(d/72)-1;i<W/72+3+Math.floor(d/72);i++){
 let x=i*72-d,y=161+k*27+Math.round(21*Math.sin(i*17+k))
 let color=k?'#44b6bd':'#76d5de'
 ball(x,y,43,color);box(x-43,y,87,110,color)
 for(let j=0;j<4;j++)box(x-27+j*6,y-26-j%3*3,3,12+j*4,k?'#69d2cb':'#9ae4e0')
 }}
 for(let i=-1;i<W/193+2;i++){
 let x=i*193-(cam*.42%193)+42,y=159+(i+1)%2*33
 mill(x,y-32,1)
 ball(x,y+42,48,'#47b491');ball(x-8,y+34,41,'#92dc77')
 }
 for(let i=0;i<W/55+3;i++)cloud(i*55-cam*.5%55-25,229+Math.round(8*Math.sin(i)),1)
}
function tree(x,y){
 box(x-6,y-48,13,48,'#723b48');box(x-4,y-46,5,44,'#ce7856')
 for(let [dx,dy,r] of [[0,-63,28],[-22,-47,19],[21,-48,20],[1,-42,20],[-8,-70,16]]){
 for(let [h,col] of [[3,'#993859'],[0,'#e95983'],[-5,'#ff91a3']])ball(x+dx,y+dy+h,r,col)
 for(let j=0;j<6;j++)box(x+dx+j*7%23-12,y+dy-10+j*17%13,4,3,'#ffd3be')
 }
}
function land(x,y,w,thin=false){
 let h=thin?19:280-y
 box(x,y,w,h,ink);box(x+2,y+3,w-4,h-5,'#ae5343')
 for(let j=11;j<h-10;j+=11)for(let i=4+(j%2)*8;i<w-14;i+=16){
 box(x+i,y+j,12,9,'#d97447');box(x+i+1,y+j,8,2,'#f69954');box(x+i+11,y+j+7,2,2,'#933d42')
 }
 box(x+1,y+1,w-2,10,'#19715a')
 for(let i=2;i<w-6;i+=6){
 let n=i*37%7
 box(x+i,y+6,6,6+n,'#763745');box(x+i,y+5,6,5+n,'#19715a');box(x+i,y+3,6,4+n,'#55c638')
 }
 box(x+1,y+1,w-2,4,'#ace737');box(x+3,y+1,w-6,1,'#f9ff78')
 if(thin)return
 for(let i=14;i<w-6;i+=23){
 let a=x+i
 box(a,y-5,2,5,'#286343');box(a-3,y-4,3,2,'#67b932')
 if(i%3){ball(a,y-7,3,i%2?white:'#ff7971');box(a-1,y-8,3,3,gold)}
 }
}
let mode='title',p,grounds,stars,enemies,checkpoint,end,hp,score,total,bank,particles=[],buffer=0
const touch=navigator.maxTouchPoints>0,keys=new Set(),pointers=new Map()
const held=k=>keys.has(k)||[...pointers.values()].includes(k)
let ac,master,enabled=true
const music=document.querySelector('audio')
function unlock(){
 try{
  if(navigator.audioSession)navigator.audioSession.type='playback'
  const Context=window.AudioContext||window.webkitAudioContext
  if(!ac&&Context){
   ac=new Context()
   master=ac.createGain()
   master.connect(ac.destination)
  }
  if(ac){
   master.gain.value=enabled?1:0
   if(ac.state!=='running')ac.resume().catch(()=>{})
  }
 }catch{}
}
function syncMusic(){
 if(enabled&&mode==='play'&&!document.hidden)music.play().catch(()=>{})
 else music.pause()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
document.addEventListener('pointerdown',()=>{
 if(enabled&&mode==='play'&&(music.paused||ac?.state!=='running')){unlock();syncMusic()}
})
function beep(hz,d=.09,delay=0){
 if(!enabled||!ac)return
 let o=ac.createOscillator(),v=ac.createGain(),start=ac.currentTime+delay
 o.type='square';o.frequency.value=hz;v.gain.setValueAtTime(.14,start);v.gain.exponentialRampToValueAtTime(.0001,start+d)
 o.connect(v).connect(master);o.start(start);o.stop(start+d)
}
function ui(){
 syncMusic()
 let play=mode==='play'
 $('menu').hidden=play;$('pause').hidden=!play;$('pad').hidden=!play||!touch;$('stats').hidden=mode==='title'
 $('go').textContent='▶　'+({title:'スタート',pause:'つづける',lost:'リトライ',clear:'次の島へ',win:'もう一度'})[mode]
 $('hint').textContent=touch?'◀ ▶ 移動　≫ ダッシュ　↑ ジャンプ':'← → 移動　 Shift ダッシュ　 Space ジャンプ'
 if(!play){keys.clear();pointers.clear();buffer=0}
}
function spawn(){
 p={x:checkpoint||58,y:checkpoint?186:201,vx:0,vy:0,dir:1,grace:0,safe:1}
 cam=Math.max(0,p.x-140)
}
function course(){
 grounds=[];stars=[];enemies=[];checkpoint=0;score=bank;hp=3;particles=[]
 let x=0
 const heights=[[201,176,202,182,186,155,191,161,200],[201,169,139,189,186,150,125,169,197],[201,162,194,156,186,148,184,144,192]][level]
 heights.forEach((y,i)=>{
 let w=i===0?264:i===8?255:160-14*level+24*(i%2)
 grounds.push([x,y,w,false])
 if(i===4)marker=x+38
 if(i===8)end=x+w-60
 if(i!==4&&i!==8)enemies.push({x:x+w-45,y,l:x+24,r:x+w-15,v:-30-level*9})
 if(i<8){
 for(let j=0;j<3;j++)stars.push([x+w-26+j*36,y-44-(j===1?17:0)])
 }
 if(i===1||i===5){
 for(let j=0;j<3;j++){
 let a=x+16+j*111,b=y-53-(j===1?33:0)
 grounds.push([a,b,75,true])
 stars.push([a+25,b-18],[a+51,b-18])
 }}
 x+=w+43+level*9+(i%3)*6
 })
 total=stars.length;spawn()
}
let marker
function start(){
 if(mode==='play')return
 unlock()
 if(mode==='title'||mode==='win'){level=0;bank=0}
 if(mode==='clear'){level++;bank=score}
 if(mode!=='pause')course()
 mode='play';ui();beep(440);beep(660,.15,.09);$('go').blur()
}
function pause(){if(mode==='play'){mode='pause';ui()}}
$('go').onclick=start;$('pause').onclick=pause
$('sound').onclick=()=>{
 enabled=!enabled
 $('wave').setAttribute('d',enabled?'M15 8q4 4 0 8M18 5q7 7 0 14':'M15 9l7 7m0-7-7 7')
 unlock();syncMusic();beep(600);$('sound').blur()
}
window.onblur=pause
const mapping={ArrowRight:'right',KeyD:'right',KeyA:'left',ArrowLeft:'left',Space:'jump',ArrowUp:'jump',KeyW:'jump',ShiftLeft:'dash',ShiftRight:'dash'}
window.onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Escape'){mode==='pause'?start():pause();return}
 if(mode!=='play'&&['Enter','Space'].includes(e.code)){e.preventDefault();start();return}
 let k=mapping[e.code];if(k){e.preventDefault();keys.add(k);if(k==='jump')buffer=.13}
}
window.onkeyup=e=>keys.delete(mapping[e.code])
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.key);if(b.dataset.key==='jump')buffer=.13}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>pointers.delete(e.pointerId)
}
function burst(x,y){
 for(let i=0;i<9;i++)particles.push({x,y,v:75*Math.cos(i*2.4),u:-50+70*Math.sin(i*2.4),life:.38})
}
function hurt(fall){
 hp--;beep(130,.25)
 if(!hp){mode='lost';ui()}
 else if(fall)spawn()
 else{p.safe=1.65;p.vy=-195}
}
function update(dt){
 let dir=Number(held('right'))-Number(held('left'))
 if(dir)p.dir=dir
 let speed=dir*(held('dash')?232:164)
 p.vx+=Math.max(-1100*dt,Math.min(1100*dt,speed-p.vx))
 p.x=Math.max(9,p.x+p.vx*dt)
 p.safe-=dt;p.grace-=dt;buffer-=dt
 if(buffer>0&&p.grace>0){p.vy=-350;p.grace=buffer=0;beep(380);beep(540,.1,.055)}
 let old=p.y
 p.vy+=(p.vy<0&&!held('jump')?1760:840)*dt
 p.y+=p.vy*dt
 for(let [x,y,w] of grounds)if(p.x>x-5&&p.x<x+w+5&&old<=y&&p.y>=y){p.y=y;p.vy=0;p.grace=.1}
 if(p.y>292){hurt(true);return}
 cam=Math.min(end-W+135,Math.max(0,p.x-Math.min(146,W*.31)))
 if(!checkpoint&&p.x>=marker&&p.y<=186){checkpoint=marker;hp=3;burst(marker,150);beep(660);beep(990,.18,.12)}
 for(let e of enemies){
 e.x+=e.v*dt
 if(e.x<e.l||e.x>e.r)e.v*=-1
 if(Math.abs(e.x-p.x)<13&&p.y>e.y-12&&p.y<e.y+15){
 if(old<=e.y-10&&p.vy>0){e.dead=true;p.vy=held('jump')?-320:-221;p.grace=0;burst(e.x,e.y-8);beep(240)}
 else if(p.safe<=0){hurt(false);if(!hp)return}
 }}
 enemies=enemies.filter(e=>!e.dead)
 stars=stars.filter(([x,y])=>{
 if(Math.abs(p.x-x)>12||Math.abs(p.y-10-y)>17)return true
 score++;burst(x,y);beep(880);beep(1320,.15,.07);return false
 })
 for(let z of particles){z.x+=z.v*dt;z.y+=z.u*dt;z.u+=290*dt;z.life-=dt}
 particles=particles.filter(z=>z.life>0)
 if(p.x>=end){mode=level===2?'win':'clear';ui();[523,659,784,1047].forEach((f,i)=>beep(f,.3,i*.12))}
}
function draw(){
 c.setTransform(1,0,0,1,0,-topCrop)
 const offset=Math.round((W-480)/2)
 sky()
 if(mode==='title'){
 c.translate(offset,0)
 tree(9,217);tree(462,195)
 land(-4-Math.max(0,offset),217,186+Math.max(0,offset));land(258,219,113);land(391,195,103+Math.max(0,offset))
 bunny(112,217,2,1,Math.sin(t*3)>0)
 sprite(foe,304,195+Math.round(Math.sin(t*4)),2)
 for(let i=0;i<3;i++)sprite(star,166+39*i,195-(i===1?5:0)+Math.sin(t*3+i)*3,2)
 c.save();c.translate(240,92);c.scale(Math.min(1,W/432),Math.min(1,W/432));c.translate(-240,-92);logo();c.restore()
 for(let [x,y] of [[37,83],[426,42],[412,112],[72,119]]){
 box(x-5,y,11,2,white);box(x-1,y-5,3,12,white);box(x-2,y-2,5,5,gold)
 }
 return
 }
 c.save();c.translate(-Math.round(cam),Math.max(0,Math.round(topCrop+42-p.y)))
 for(let [x,y,w,thin] of grounds){
 if(x>cam+W+5||x+w<cam-5)continue
 if(!thin&&w>=180)tree(x+20,y)
 land(x,y,w,thin)
 }
 for(let x of [marker,end]){
 let y=x===end?grounds.at(-1)[1]:186
 box(x-2,y-48,4,48,ink);box(x-1,y-48,2,48,white)
 for(let i=0;i<19;i++)box(x+2,y-48+i,28-(9-Math.abs(i-9)),1,x===end?'#fe4644':checkpoint?gold:'#5f65cd')
 sprite(star,x-5,y-56)
 }
 for(let [x,y] of stars)sprite(star,x-5,y-5+2*Math.sin(t*4+x))
 for(let e of enemies)sprite(foe,e.x-7,e.y-12+Math.round(Math.sin(t*9)),1,e.v>0)
 if(p.safe<=0||Math.floor(t*12)%2||p.safe>.7||p.x===58)bunny(p.x,p.y,1,p.dir,p.vy||Math.abs(p.vx)>5&&Math.sin(t*22)>0)
 for(let z of particles)box(z.x,z.y,3,3,z.life>.2?gold:white)
 c.restore()
 $('stats').textContent='島 '+(level+1)+'/3　'+'♥'.repeat(hp)+'　★ '+score
 if(mode!=='play'){
 box(0,0,W,270,'#19204477')
 label(({pause:'ひとやすみ',lost:'もう一度挑戦！',clear:'島をクリア！',win:'全コースクリア！'})[mode],W/2,95,24)
 label('★ '+(mode==='win'?score:score-bank)+' / '+(mode==='win'?total*3:total),W/2,117,14)
 }
}
let last=performance.now()
function frame(now){
 let dt=Math.min(.06,(now-last)/1000);last=now
 if(mode==='title'||mode==='play')t+=dt
 while(dt>0&&mode==='play'){let d=Math.min(dt,1/120);update(d);dt-=d}
 draw();requestAnimationFrame(frame)
}
ui();requestAnimationFrame(frame)
