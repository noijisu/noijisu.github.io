function arcade(ui, game) {
  const {board, primary, extra, say, note} = ui
  let active = false
  let paused = false
  let last
  let frame
  let hearts
  const life = document.createElement('div')
  life.className = 'life'
  board.append(life)
  function tick(time) {
    const dt = last ? Math.min(.05,(time-last)/1000) : 0
    last=time
    game.update(dt)
    if (active && !paused) frame=requestAnimationFrame(tick)
  }
  function pause() {
    if (!active || paused) return
    paused=true
    ui.suspend(true)
    cancelAnimationFrame(frame)
    board.classList.add('paused')
    primary('つづける', play)
    extra('最初から', start)
    say('ひとやすみ')
  }
  function play() {
    paused=false
    ui.suspend(false)
    board.classList.remove('paused')
    primary(game.label, press)
    extra('休憩', pause)
    say(game.tip)
    last=0
    frame=requestAnimationFrame(tick)
  }
  function start() {
    ui.start()
    note(1)
    active=true
    hearts=3
    life.textContent='♥ ♥ ♥'
    ui.score(0)
    game.reset()
    play()
  }
  function press() {
    if (active && !paused) game.tap()
  }
  function miss(result) {
    note(-1)
    hearts--
    life.textContent='♥ '.repeat(hearts)+'♡ '.repeat(3-hearts)
    if (hearts) {
      say('おしい！ あと '+hearts+' 回')
      return
    }
    active=false
    ui.suspend(true)
    cancelAnimationFrame(frame)
    primary('もう一度',start)
    extra('')
    say(result)
  }
  board.onpointerdown = event => {
    if (event.isPrimary && event.button===0) press()
  }
  document.addEventListener('keydown', event=>{
    if (event.code==='Space' && active && !paused && event.target===document.body) {
      event.preventDefault()
      if (!event.repeat) press()
    }
  })
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) pause() })
  primary('スタート',start)
  say(game.intro)
  return miss
}

export function stack(ui) {
  const {board,burst,score,say,note}=ui
  const colors=['#7258f0','#ff596f','#ff9d2e','#10bfac','#4180ff']
  const tower=document.createElement('div')
  tower.className='tower'
  board.append(tower)
  let top, moving, count, direction, cooldown
  function brick(x,w,row) {
    const el=document.createElement('div')
    el.className='brick'
    el.style.setProperty('--paint',colors[row%colors.length])
    el.style.width=w+'%'
    el.style.left=x+'%'
    el.style.bottom=(10+row*7)+'%'
    tower.append(el)
    return {el,x,w}
  }
  function reset(preview=false) {
    tower.replaceChildren()
    tower.style.bottom='0%'
    count=preview ? 5 : 0
    for(let i=0;i<=count;i++) top=brick(27+i,46-i*2,i)
    moving=brick(preview?20:2,top.w,count+1)
    moving.el.classList.add('floating')
    direction=1
    cooldown=0
  }
  function update(dt) {
    cooldown-=dt
    moving.x+=direction*dt*Math.min(100,34+count*2.4)
    if(moving.x<=2 || moving.x+moving.w>=98) {
      moving.x=Math.max(2,Math.min(98-moving.w,moving.x))
      direction*=-1
    }
    moving.el.style.left=moving.x+'%'
  }
  function tap() {
    if(cooldown>0)return
    cooldown=.32
    const distance=Math.abs(moving.x-top.x)
    if(distance>top.w-3) {
      cooldown=.65
      moving.el.animate([{opacity:.1},{opacity:1}],300)
      miss(count+' 段まで到達！')
      return
    }
    const perfect=distance<3.5
    const w=perfect?Math.min(46,top.w+4):Math.max(12,top.w-distance)
    const center=(moving.x+top.x+top.w)/2
    const x=perfect?top.x+(top.w-w)/2:center-w/2
    count++
    moving.el.remove()
    top=brick(Math.max(4,Math.min(96-w,x)),w,count)
    top.el.animate([{translate:'0 -55%'},{translate:'0 0'}],140)
    score(count)
    note(count%7)
    if(perfect) {
      note(8,.09)
      burst(top.x+w/2,83-Math.min(8,count)*7)
    }
    say(perfect?'PERFECT！ 幅を回復':count+' 段！')
    if(count>8) {
      tower.style.bottom=(-(count-8)*7)+'%'
      if(count>11)tower.firstElementChild.remove()
    }
    direction=count%2?-1:1
    moving=brick(direction===1?2:98-w,w,count+1)
    moving.el.classList.add('floating')
  }
  reset(true)
  const miss=arcade(ui,{reset,update,tap,label:'とめる',tip:'上に来たらタップ！',intro:'ハートがなくなるまで、何段積める？'})
}

export function orbit(ui) {
  const {board,note,burst,say,score}=ui
  board.innerHTML=`<div class="ring outer"></div><div class="ring inner"></div>
    <div class="planet"></div><div class="star">★</div><div class="ship"></div>`
  const ship=board.querySelector('.ship')
  const star=board.querySelector('.star')
  const rings=board.querySelectorAll('.ring')
  const radii=[40,25]
  let angle=2.45, target=-.62, lane=0, goal=1, radius=40, count, streak
  function place(el,a,r) {
    el.style.left=(50+r*Math.cos(a))+'%'
    el.style.top=(50+r*Math.sin(a))+'%'
  }
  function draw() {
    place(ship,angle,radius)
    ship.style.rotate=(angle+Math.PI)+'rad'
    place(star,target,radii[goal])
    rings.forEach((ring,i)=>ring.classList.toggle('selected',i===lane))
  }
  function reset() {
    count=streak=lane=goal=0
    radius=40
    angle=Math.PI
    target=angle+2.3
    draw()
  }
  function tap() {
    lane=1-lane
    note(lane?2:0)
  }
  function update(dt) {
    angle+=dt*Math.min(2.95,1.15+count*.064)
    radius+=(radii[lane]-radius)*Math.min(1,dt*22)
    const caught=Math.abs(target-angle)<.24 && Math.abs(radius-radii[goal])<6
    if(caught || angle>target+.24) {
      if(caught) {
        burst(50+radii[goal]*Math.cos(target),50+radii[goal]*Math.sin(target))
        score(++count)
        note(Math.min(8,++streak))
        say(streak>1?streak+' 連続！':'星をゲット！')
      } else {
        streak=0
        miss('集めた星は '+count+' 個！')
      }
      if(count===1 || Math.random()<.68)goal=1-goal
      target=angle+2.3+Math.random()*.85
    }
    draw()
  }
  draw()
  const miss=arcade(ui,{reset,update,tap,label:'軌道をかえる',tip:'星と同じリングへ！',intro:'白いロケットで、金色の星を集めよう'})
}
