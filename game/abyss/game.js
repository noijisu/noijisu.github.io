const $=s=>document.getElementById(s),rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)]
const names=['ミケ','ソラ','ポポ','ルル','ハチ','ソナー'],colors=['#ffae60','#8de5ff','#aaf78d','#ffa2b6','#ffd968','#42f7e7'],sites=['観測室','通信室','水槽室','動力室','医務室','中央ソナー']
const ids=[0,1,2,3,4],all=[...ids,5],places=[[50,16],[85,45],[72,83],[28,83],[15,45],[50,51]]
function art(i){
 let col=colors[i],shape=[
 '<path d="M23 43L22 17Q25 12 41 30H59Q76 10 78 18L76 45Z"/><path d="M27 33V23L37 30M73 33V23L64 31" fill="#ff7596"/>',
 '<circle cx="30" cy="30" r="12"/><circle cx="70" cy="30" r="12"/>',
 '<ellipse cx="33" cy="35" rx="14" ry="13"/><ellipse cx="67" cy="35" rx="14" ry="13"/>',
 '<rect x="28" y="5" width="16" height="37" rx="8" transform="rotate(-10 36 40)"/><rect x="56" y="5" width="16" height="37" rx="8" transform="rotate(10 64 40)"/>',
 '<path d="M42 29Q37 17 29 17Q33 10 47 22Q51 8 67 15Q55 21 58 28"/>'][i]
 return '<svg viewBox="0 0 100 100"><circle cx="50" cy="51" r="46" fill="#052443" stroke="#07203a" stroke-width="4"/><circle cx="50" cy="51" r="43" fill="#0b5073" stroke="'+col+'" stroke-width="3"/><circle cx="50" cy="51" r="36" fill="#072b4a"/>'+
 (i===5?'<g fill="none" stroke="#69fff3" stroke-width="2"><circle cx="50" cy="51" r="28"/><circle cx="50" cy="51" r="14"/><path d="M17 51H83M50 18V84"/></g><path fill="#66ffe9" opacity=".4" d="M50 51L50 20Q69 19 79 41Z"/><circle cx="62" cy="40" r="5" fill="#fff"/><circle cx="35" cy="57" r="4" fill="#ffc418"/>':
 '<path d="M24 80Q32 56 50 57T76 80Q50 100 24 80" fill="'+col+'"/><rect x="36" y="72" width="28" height="14" rx="5" fill="#073353"/><path stroke="#fff" stroke-width="4" d="M41 79h5m4 0h9"/><g fill="'+col+'">'+shape+'<rect x="20" y="27" width="60" height="44" rx="21"/></g><ellipse cx="50" cy="59" rx="18" ry="12" fill="#fff9de"/><path stroke="#fff" opacity=".6" stroke-width="4" stroke-linecap="round" d="M35 34Q41 30 47 31"/><g fill="#15213b"><ellipse cx="37" cy="48" rx="3.7" ry="5"/><ellipse cx="63" cy="48" rx="3.7" ry="5"/></g><g fill="#fff"><circle cx="38" cy="46" r="1.5"/><circle cx="64" cy="46" r="1.5"/></g><path stroke="#ff786f" stroke-width="4" stroke-linecap="round" d="M30 55h5m30 0h5"/>'+
 (i===4?'<path d="M41 55Q50 48 59 55Q50 66 41 55" fill="#ff862b"/>':i===2?'<path d="M41 56Q50 64 59 56" stroke="#07213b" stroke-width="2" fill="none"/>':'<path fill="#10233e" d="M45 54Q50 51 55 54L50 59Z"/><path stroke="#10233e" d="M44 60Q48 64 50 59Q52 64 56 60" stroke-width="2" fill="none"/>')+
 '<g stroke="#092037" stroke-width="3" fill="#1676a9"><rect x="14" y="40" width="10" height="22" rx="5"/><rect x="76" y="40" width="10" height="22" rx="5"/><path d="M81 56Q83 69 61 67" fill="none"/><rect x="57" y="65" width="9" height="4" rx="2"/></g>')+'</svg>'
}
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),bubbles=Array.from({length:60},()=>[rnd(400),rnd(850),rnd(4)+1])
canvas.width=800;canvas.height=1700;ctx.scale(2,2)
function sea(t){
 let c=ctx,g=c.createLinearGradient(0,0,0,850)
 ;['#0475a5','#0589b3','#02547c','#092952','#020e25'].forEach((s,i)=>g.addColorStop(i/4,s))
 c.fillStyle=g;c.fillRect(0,0,400,850)
 for(let i=0;i<7;i++){
 let x=60*i+Math.sin(t*.0004)*8
 let light=c.createLinearGradient(0,0,0,580);light.addColorStop(0,'#86ffff25');light.addColorStop(1,'#2dffc000')
 c.fillStyle=light;c.beginPath();c.moveTo(x,0);c.lineTo(x+30,0);c.lineTo(x-90,610);c.lineTo(x-190,610);c.fill()
 }
 for(let i=0;i<12;i++){let x=(i*73+t*.012)%490-50,y=180+i%6*57+Math.sin(i*9+t*.002)*7
 c.fillStyle='#032b5055';c.beginPath();c.ellipse(x,y,13,5,0,0,7);c.fill();c.beginPath();c.moveTo(x-7,y);c.lineTo(x-19,y-6);c.lineTo(x-19,y+6);c.fill()}
 for(let side of [0,1]){c.save();if(side){c.translate(400,0);c.scale(-1,1)}
 for(let i=0;i<16;i++){
 let x=i*11,h=70+Math.sin(i*17+side)*45+(160-x)*1.15
 c.strokeStyle=i%2?'#035574':'#057486';c.lineWidth=5;c.beginPath();c.moveTo(x,838);c.bezierCurveTo(x+45,760,x-24,842-h,x+16,830-h);c.stroke()
 c.fillStyle=i%4?'#09a3a9':'#f37c88';c.beginPath();c.ellipse(x+16,830-h,6,13,.7,0,7);c.fill()}
 c.fillStyle='#011630';c.beginPath();c.moveTo(0,642);c.quadraticCurveTo(120,790,240,790);c.lineTo(240,850);c.lineTo(0,850);c.fill();c.restore()}
 c.lineWidth=1
 for(let [x,y,r]of bubbles){c.strokeStyle='#96fff977';c.beginPath();c.arc(x+Math.sin(t*.001+y)*7,(y+850-(t*.007*r)%850)%850,r,0,7);c.stroke()}
}
setInterval(()=>{if(!document.hidden)sea(performance.now())},55);sea(0)
let audio,beat=0,sound=localStorage.abyssSound!=='off'
function tone(hz,d=.2,v=.08){
 if(!sound||!audio||document.hidden)return
 let o=audio.createOscillator(),g=audio.createGain(),s=audio.currentTime
 o.frequency.value=hz;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+d)
 o.connect(g);g.connect(audio.destination);o.start();o.stop(s+d)
}
function wake(){if(!audio&&window.AudioContext)audio=new AudioContext();audio?.resume()}
function speaker(){$('sound').textContent=sound?'♪ ON':'♪ OFF'}
speaker()
$('sound').onclick=()=>{wake();sound=!sound;localStorage.abyssSound=sound?'on':'off';speaker();tone(700)}
setInterval(()=>{if(active&&!busy){tone([220,330,440,659,196,294,392,587,174,262,349,523,196,294,392,330][beat++%16],1.1,.032)}},490)
let active=false,busy=false,oxygen,seen,fake,claims=[],alibi,selected=-1
function prepare(){
 fake=rnd(5)
 do{
 claims=ids.map(i=>{
 const pool=ids.filter(j=>j!==i),a=pick(pool),b=pick(pool.filter(j=>j!==a)),pair=[a,b].sort()
 return {pair,inPair:pair.includes(fake)!==(i===fake)}
 })
 }while(ids.filter(j=>claims.every(({pair,inPair},i)=>(pair.includes(j)===inPair)===(j!==i))).length!==1||new Set(claims.map(x=>x.pair.join())).size<4)
 alibi=ids.filter(j=>j!==fake).sort(()=>Math.random()-.5).slice(0,2)
 oxygen=8;seen=new Set();active=true
 $('case').textContent='FILE '+String(rnd(900)+100)
 $('title').hidden=$('intro').hidden=true;$('status').hidden=$('controls').hidden=false
 render()
}
function render(){
 $('nodes').innerHTML=all.map(i=>'<button class="pod '+(seen?.has(i)?'found':'')+'" style="left:'+places[i][0]+'%;top:'+places[i][1]+'%" '+(active?'':'disabled')+'>'+art(i)+'<b>'+names[i]+'</b>'+(active?'<i>'+(seen.has(i)?'✓':'!')+'</i>':'')+'</button>').join('')
 document.querySelectorAll('.pod').forEach((el,i)=>el.onclick=()=>investigate(i))
 if(!active)return
 $('oxy').textContent='酸素 '+oxygen+'/8';$('level').style.cssText='--amount:'+oxygen*12.5+'%;--color:'+(oxygen<3?'#ff7056':'#6bfde1')
 $('done').textContent='調査 '+seen.size+'/6'
 $('hint').textContent=oxygen===0?'酸素切れ！ 証言をもとに投票しよう':seen.size===6?'全調査完了！ 嘘をついたのは誰？':'「！」をタップして通信を復旧しよう'
}
render()
function modal(body){$('modal').innerHTML=body;$('shade').hidden=false}
function closeModal(){$('shade').hidden=true}
function endButton(text,cb){$('modal').insertAdjacentHTML('beforeend','<button class="cta" id="next">'+text+'</button>');$('next').onclick=cb}
function rules(start){
 modal('<h2>潜水指令</h2><div class="step">深海基地の隊員５人のうち、１人が擬態生物。<strong>ニセモノだけが必ず嘘をつきます。</strong></div><div class="step">① 各地点で光る順にボタンを押して通信を復旧。調査で酸素を１消費し、失敗するとさらに１消費します。</div><div class="step">② 証言と中央ソナーの記録を集めましょう。<strong>ソナーは常に正確です。</strong></div><div class="step">③ 全員の証言が成り立つように、嘘つきを推理。隊長のあなたが投票で１人を選びます。</div>')
 endButton(start?'調査を始める':'閉じる',()=>{closeModal();if(start)prepare()})
}
$('start').onclick=()=>{wake();tone(440);rules(true)};$('help').onclick=()=>rules(false)
function quote(i){
 if(i===5)return alibi.map(j=>names[j]).join('と')+'の生体反応は正常。本物です。'
 let a=claims[i].pair.map(j=>names[j])
 return claims[i].inPair?'「ニセモノは'+a.join('か')+'だよ」':'「'+a.join('と')+'はどちらも本物だよ」'
}
function intel(i,heading){
 modal('<h2>'+heading+'</h2>'+art(i)+'<div style="color:'+colors[i]+'">'+names[i]+'</div><p>'+quote(i)+'</p><small>記録を調査ノートに保存しました</small>')
 endButton(oxygen?'基地に戻る':'投票へ進む',()=>oxygen?closeModal():log(true))
}
const wait=n=>new Promise(resolve=>setTimeout(resolve,n))
async function investigate(i){
 if(busy)return
 if(seen.has(i))return intel(i,'調査済み')
 if(!oxygen)return log(true)
 busy=true
 oxygen--;render()
 const length=i===5?5:seen.size<2?3:4,seq=Array.from({length},()=>rnd(3)),notes=[415,554,740]
 modal('<h2>'+sites[i]+'の通信修理</h2><p id="message">光る順番を覚えよう</p><div id="sequence"></div><div class="row">'+notes.map((v,j)=>'<button class="key" disabled style="--bg:'+['#59edff','#ffe764','#ff88aa'][j]+'">'+'▲●◆'[j]+'</button>').join('')+'</div><div class="note">酸素 −1　／　残り '+oxygen+'</div>')
 const keys=[...document.querySelectorAll('.key')],progress=n=>$('sequence').textContent='●'.repeat(n)+'○'.repeat(length-n)
 progress(0)
 function blink(j){tone(notes[j],.3);keys[j].classList.add('lit');setTimeout(()=>keys[j].classList.remove('lit'),260)}
 await wait(550)
 for(let j of seq){blink(j);await wait(510)}
 $('message').textContent='同じ順番でタップ！'
 let n=0
 keys.forEach((k,j)=>{k.disabled=false;k.onclick=async()=>{
 if(seq[n]===j){blink(j);progress(++n);if(n<length)return}
 keys.forEach(b=>b.disabled=true)
 if(n===length){
 seen.add(i);$('message').textContent='通信復旧！';await wait(360);tone(880);intel(i,i===5?'生体スキャン完了':'証言を受信')
 }else{
 tone(140,.55)
 if(oxygen>0)oxygen--
 modal('<h2>通信エラー</h2><p>修理に失敗しました。<br>残り酸素 <strong>'+oxygen+'</strong></p>')
 endButton(oxygen?'基地に戻る':'投票へ進む',()=>oxygen?closeModal():log(true))
 }
 busy=false;render()
 }})
}
function log(vote){
 selected=-1
 modal('<h2>'+(vote?'最終投票':'調査ノート')+'</h2><div class="note">嘘をつくのはニセモノだけ。ソナーは正確です。</div>'+all.map(i=>'<div class="entry" style="--c:'+colors[i]+'">'+art(i)+'<div><small>'+names[i]+'　'+(i===5?'':sites[i])+'</small>'+(seen.has(i)?quote(i):'未調査')+'</div></div>').join(''))
 if(vote){
 $('modal').insertAdjacentHTML('beforeend','<div class="choices">'+ids.map(i=>'<button>'+art(i)+names[i]+'</button>').join('')+'</div>')
 endButton('ニセモノを選んでください',finish);$('next').disabled=true
 document.querySelectorAll('.choices button').forEach((b,i)=>b.onclick=()=>{
 document.querySelectorAll('.choices button').forEach(el=>el.classList.remove('selected'))
 selected=i;b.classList.add('selected');tone(430);$('next').disabled=false;$('next').textContent=names[i]+'に投票する'
 })
 if(oxygen){$('modal').insertAdjacentHTML('beforeend','<button id="cancel">調査に戻る</button>');$('cancel').onclick=closeModal}
 }else endButton('基地に戻る',closeModal)
}
$('vote').onclick=()=>log(true);$('log').onclick=()=>log(false)
function finish(){
 const won=selected===fake
 active=false
 ;(won?[440,554,660,880]:[392,294,196,147]).forEach((v,i)=>setTimeout(()=>tone(v,.5),i*140))
 modal('<div class="eyebrow">'+(won?'MISSION CLEAR':'MISSION FAILED')+'</div><h2>'+(won?'正体を見破った！':'推理失敗…')+'</h2>'+art(fake)+'<p>ニセモノは<strong>'+names[fake]+'</strong>でした。</p><div class="entry"><div><small>'+names[fake]+'の嘘</small>'+quote(fake)+'</div></div><p class="note">'+(won?'基地は守られました！':'あなたが選んだ'+names[selected]+'は本物でした。')+'<br>調査 '+seen.size+' / 6　残り酸素 '+oxygen+'</p>')
 endButton('新しい事件に挑む',()=>{closeModal();prepare()})
 $('modal').insertAdjacentHTML('beforeend','<button id="home">タイトルへ戻る</button>')
 $('home').onclick=()=>location.reload()
}
