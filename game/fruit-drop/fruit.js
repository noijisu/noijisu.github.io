const $=s=>document.querySelector(s), cv=$('canvas')
let ctx=cv.getContext('2d')
ctx.scale(2,2)
const pi=Math.PI,tau=pi*2,rand=Math.random,clamp=(a,min,max)=>Math.max(min,Math.min(max,a))
function circle(x,y,r,col,h=r){ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,tau);ctx.fillStyle=col;ctx.fill()}
function box(x,y,w,h,r,col,line){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=col;ctx.fill()
 if(line){ctx.strokeStyle=line;ctx.lineWidth=2;ctx.stroke()}
}
function txt(str,x,y,size,col='white',align='center'){
 ctx.font='900 '+size+'px system-ui,sans-serif';ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=col;ctx.fillText(str,x,y)
}
function star(x,y,r,col){
 ctx.save();ctx.translate(x,y);ctx.beginPath()
 for(let i=0;i<8;i++){ctx.rotate(pi/4);ctx.lineTo(i%2?r:r*.27,0)}
 ctx.fillStyle=col;ctx.fill();ctx.restore()
}
const radius=[15,20,26,33,41,50,60,73,87]
const colors=[['#bdbfff','#6874ff','#3d32bd'],['#ffb4b0','#ff354a','#cc1042'],['#fffbb8','#ffd429','#f99010'],['#ddff94','#88da34','#368729'],['#ffe5ce','#ff8fa5','#e64771'],['#fff083','#ff9111','#ee490a'],['#ffc4f3','#ff56c1','#bc1d9e'],['#dcffed','#73ebc7','#1daba4'],['#b1ff87','#4cde66','#099362']]
function paint(t){
 const old=ctx,s=document.createElement('canvas');s.width=s.height=480;ctx=s.getContext('2d')
 ctx.translate(240,240);ctx.scale(1.85,1.85)
 let [hi,mid,lo]=colors[t],g=ctx.createRadialGradient(-38,-52,4,0,0,106)
 g.addColorStop(0,hi);g.addColorStop(.61,mid);g.addColorStop(.95,lo);g.addColorStop(1,mid)
 circle(0,2,101,'#190d47');circle(0,0,98,'#fffae9');circle(0,0,94,g)
 ctx.save();ctx.clip()
 if(t===7||t===8){
  for(let i=-3;i<=3;i++){
   ctx.beginPath()
   for(let j=-100;j<=100;j+=9){let x=i*(25-j*j*.0012)+Math.sin(j*.21+i)*3;ctx.lineTo(x,j)}
   ctx.strokeStyle=t===8?'#027e52ad':'#eefec78c';ctx.lineWidth=t===8?11:4;ctx.stroke()
  }
 }
 if(t===3||t===6||t===2){
  circle(0,0,78,t===3?'#c6f857':t===6?'#fff2ed':'#ffef86')
  for(let i=0;i<18;i++){
   ctx.rotate(tau/18)
   if(t===2){if(i%2===0)box(-3,22,6,54,3,'#fffddf')}
   else circle(0,64,3,'#40314b',5)
  }
 }
 if(t===5)for(let i=0;i<60;i++)circle(Math.sin(i*4)*87,Math.cos(8.3*i)*84,2,'#c8580d6b')
 if(t===4){circle(-26,-64,40,'#ffdfa470',36);circle(37,-64,42,'#ffdfa470',36)}
 ctx.restore()
 if(t===0)star(0,-63,29,'#382290')
 else{
  ctx.save();ctx.translate(-2,-80);ctx.rotate(.42)
  box(-5,-39,10,43,4,'#63371c');ctx.rotate(-.91)
  circle(-20,-18,34,'#0d6347',16);circle(-21,-21,31,'#4bdb75',13);circle(-27,-26,20,'#b5fc68',4)
  ctx.restore()
 }
 circle(-44,-45,17,'#ffffffb0',11);circle(-65,-25,7,'#fff8')
 for(let sign of [-1,1]){
  let x=sign*28
  circle(sign*46,23,14,'#ff45788f',8)
  circle(x,1,10,'#301333',15);circle(x-2,-5,4,'#fff')
 }
 ctx.beginPath();ctx.arc(0,13,12,.1,pi-.1);ctx.strokeStyle='#301333';ctx.lineWidth=6;ctx.lineCap='round';ctx.stroke()
 ctx=old;return s
}
const sprites=radius.map((_,t)=>paint(t))
function draw(t,x,y,r,a=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);let w=2.58*r
 ctx.drawImage(sprites[t],-w/2,-w/2,w,w);ctx.restore()
}
let sound=localStorage.starSound!=='0',audio,beat=0
function note(f,d=.18,v=.09,type='sine',delay=0,end=f){
 if(!audio||!sound||document.hidden)return
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);o.type=type
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d)
}
function wake(){
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 const A=window.AudioContext||window.webkitAudioContext
 if(sound&&A){audio??=new A();audio.resume()}
}
function icon(){$('#music').textContent=sound?'♪ ON':'♪ OFF'}
icon()
$('#music').onclick=()=>{sound=!sound;localStorage.starSound=sound?1:0;icon();if(sound){wake();note(880)}else audio?.suspend()}
setInterval(()=>{
 if(!audio||!sound||over||document.hidden)return
 const bass=[261.63,220,174.61,196][Math.floor(beat/8)%4]
 if(beat%4===0)note(bass/2,.78,.075,'triangle')
 const melody=[523,659,784,987,880,784,659,587,523,0,659,880,1047,987,784,659,698,880,1047,1175,1047,880,659,523,587,784,987,0,880,784,659,587]
 if(melody[beat%32])note(melody[beat%32],.43,.031)
 beat++
},235)
let pieces,fx,score,time,cool,tilt,aim,next,active,over,combo,last,release,pointer,best=Number(localStorage.starBest||0)
const randomType=()=>Math.floor(rand()*4)
function add(x,y,t){let p={x,y,t,vx:0,vy:0,r:radius[t],a:0,age:0,warn:0};pieces.push(p);return p}
function reset(){
 pieces=[];fx=[];time=score=cool=tilt=combo=release=0;last=-5;over=false;pointer=null;aim=195;active=2;next=1
 for(let [x,y,t] of [[80,490,5],[171,490,3],[252,490,4],[323,490,2],[100,390,0],[171,398,1],[245,398,2],[310,399,1]])add(x,y,t)
 $('#end').hidden=true
}
reset()
function end(){
 over=true;pointer=null;$('#end').hidden=false
 $('#end p').textContent='スコア '+score+'　ベスト '+best
 ;[659,523,392,261].forEach((f,i)=>note(f,.55,.11,'triangle',i*.14))
}
$('#again').onclick=()=>{wake();reset()}
function move(e){let b=cv.getBoundingClientRect();aim=clamp((e.clientX-b.left)*390/b.width,22+radius[active],368-radius[active])}
cv.onpointerdown=e=>{
 if(pointer!==null||over||time<release)return
 wake();pointer=e.pointerId;cv.setPointerCapture(pointer);move(e)
}
cv.onpointermove=e=>{if(pointer===e.pointerId)move(e)}
cv.onpointercancel=()=>{pointer=null}
cv.onpointerup=e=>{
 if(e.pointerId!==pointer||over)return
 move(e);pointer=null;release=time+.42;add(aim,145,active).vy=140;active=next;next=randomType();move(e);note(470,.19,.085,'triangle',0,160)
}
function pull(dir){
 if(over||cool>0)return
 wake();cool=3;tilt=dir
 for(let p of pieces){p.vx+=dir*85;p.vy-=60}
 note(180,.45,.09,'triangle',0,630)
}
$('#left').onclick=()=>pull(-1);$('#right').onclick=()=>pull(1)
function merge(a,b){
 let t=a.t+1,x=(a.x+b.x)/2,y=(a.y+b.y)/2
 pieces.splice(pieces.indexOf(a),1);pieces.splice(pieces.indexOf(b),1)
 if(t<9)add(x,y,t).vy=-85
 else for(let p of pieces)p.vy=-100
 combo=time-last<1.3?combo+1:1;last=time
 let pts=5*(1<<t)*combo
 score+=pts
 if(score>best){best=score;localStorage.starBest=score}
 const f=330*2**(t/7)
 note(f,.3,.18);note(f*1.5,.4,.11,'sine',.07)
 fx.push({x,y,vx:0,vy:-55,age:0,life:1,label:(combo>1?combo+'連鎖！ ':'')+'+'+pts})
 for(let i=0;i<18;i++){let a=rand()*tau,r=50+rand()*155;fx.push({x,y,vx:r*Math.cos(a),vy:r*Math.sin(a),age:0,life:.3+rand()*.4,col:i%2?'#ffed89':colors[t%9][0]})}
}
function step(dt){
 time+=dt;cool=Math.max(0,cool-dt)
 if(cool<2.44)tilt=0
 for(let p of pieces){
  p.age+=dt;p.vy+=1120*dt;p.vx+=tilt*920*dt;p.vx*=.994
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.a=clamp(p.a*.99+p.vx*dt/p.r*.24,-.42,.42)
 }
 for(let rep=0;rep<6;rep++){
  outer:for(let i=0;i<pieces.length;i++){
   let p=pieces[i]
   if(p.y+p.r>572){p.y=572-p.r;p.vy=p.vy>60?-p.vy*.18:Math.min(0,p.vy);p.vx*=.97}
   if(p.x<21+p.r||p.x>369-p.r){p.x=clamp(p.x,21+p.r,369-p.r);p.vx*=-.23}
   for(let j=0;j<i;j++){
    let q=pieces[j],dx=p.x-q.x,dy=p.y-q.y,rr=p.r+q.r
    if(dx*dx+dy*dy>rr*rr)continue
    if(p.t===q.t){merge(p,q);break outer}
    let d=Math.hypot(dx,dy)||.0001,nx=dx/d,ny=dy/d,m=q.r*q.r/(q.r*q.r+p.r*p.r),s=rr-d
    p.x+=nx*m*s;p.y+=ny*m*s;q.x-=nx*(1-m)*s;q.y-=ny*(1-m)*s
    let v=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny
    if(v<0){v*=v<-80?1.17:1;p.vx-=nx*m*v;p.vy-=ny*m*v;q.vx+=nx*(1-m)*v;q.vy+=ny*(1-m)*v}
   }
  }
 }
 for(let p of pieces){
  p.warn=p.age>.8&&p.y-p.r<198?p.warn+dt:0
  if(p.warn>1.7){end();break}
 }
 for(let p of fx){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 fx=fx.filter(p=>p.age<p.life)
}
let stars=Array.from({length:85},()=>[rand()*390,rand()*720,rand()*2])
function render(){
 ctx.clearRect(0,0,390,720)
 for(let [x,y,r] of stars)star(x,y,r*(1.7+.6*Math.sin(time*2+x)),'#ffffffad')
 star(121,30,10,'#ffdb65');star(269,30,10,'#ffdb65')
 txt('星くだもの',195,29,23,'#fff3c0')
 box(17,61,356,49,16,'#231953','#6056aa')
 txt('スコア',69,74,11,'#aeb4fa');txt(score,69,94,20)
 txt('ベスト',191,74,11,'#ffc874');txt(best,191,94,20,'#ffdf79')
 txt('つぎ',291,85,13,'#aeb4fa');draw(next,337,86,19)
 let g=ctx.createLinearGradient(0,145,0,577);g.addColorStop(0,'#19144133');g.addColorStop(1,'#120e36cf')
 box(18,177,354,399,25,g,tilt?'#5deeff':'#a496fa')
 box(22,182,346,390,21,'transparent','#c4b6ff45')
 let danger=pieces.some(p=>p.warn>.05)
 ctx.setLineDash([5,7]);ctx.strokeStyle=danger?'#ff4a6a':'#ff99c3aa';ctx.beginPath();ctx.moveTo(24,198);ctx.lineTo(366,198);ctx.stroke();ctx.setLineDash([])
 if(!over){
  if(time>=release){
   let r=radius[active],to=572-r
   for(let p of pieces)if(Math.abs(p.x-aim)<p.r+r)to=Math.min(to,p.y-Math.sqrt((p.r+r)**2-(p.x-aim)**2))
   if(pointer!=null||release>0){
    for(let y=145+r;y<to-r;y+=11)circle(aim,y,1.6,'#fffd')
    if(to>145)circle(aim,to,r,'#fff3')
   }
   draw(active,aim,145,r,Math.sin(time*3)*.09)
  }
  if(danger)txt('ラインを越えると終了！',195,226,16,'#ff95ab')
  else if(!release&&pointer===null){
   txt('←　ドラッグして離す　→',195,266,19,'#fff5b9')
   txt('同じ果実をくっつけて育てよう',195,302,14,'#c4c5ff')
  }
 }
 for(let p of pieces)draw(p.t,p.x,p.y,p.r,p.a)
 for(let p of fx){
  ctx.globalAlpha=Math.min(1,(p.life-p.age)*4)
  if(p.label){txt(p.label,p.x,p.y+2,18,'#170d3d');txt(p.label,p.x,p.y,18,'#fff589')}
  else star(p.x,p.y,8*(1-p.age/p.life),p.col)
 }
 ctx.globalAlpha=1
 box(17,588,356,41,17,'#171446ce')
 for(let i=0;i<9;i++){draw(i,39+i*38.5,609,10+i*.71);if(i<8)txt('›',58+i*38.5,608,12,'#c4bfff')}
 for(let id of ['left','right'])$('#'+id).disabled=over||cool>0
 if(cool>0)box(20,704,350*(1-cool/3),4,2,'#6cfcff')
}
let prev=0,acc=0
function frame(ms){
 acc+=Math.min(.055,(ms-prev)/1000);prev=ms
 while(acc>1/120){if(!over)step(1/120);acc-=1/120}
 render();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
