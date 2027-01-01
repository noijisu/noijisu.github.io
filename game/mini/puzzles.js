export function memory(ui) {
  const {board,primary,extra,note,say,score,burst}=ui
  const names=['いぬ','ねこ','うさぎ','くま','きつね','パンダ','かえる','ひよこ','ねずみ']
  let sequence=[], cursor=0, cleared=0, accepting=false, timer
  const tiles=names.map((name,index)=>{
    const button=document.createElement('button')
    button.className='animal'
    button.setAttribute('aria-label',name)
    button.style.backgroundPosition=(index%3*50)+'% '+Math.floor(index/3)*50+'%'
    button.onclick=()=>press(index)
    board.append(button)
    return button
  })
  function light(index) {
    tiles.forEach((tile,i)=>{
      tile.disabled=!accepting
      tile.classList.toggle('lit',index===i)
    })
    if(index>=0)note(index)
  }
  function play(index=0) {
    if(index===sequence.length) {
      accepting=true
      ui.listen(false)
      light(-1)
      say('あなたの番！　0 / '+sequence.length)
      return
    }
    light(sequence[index])
    timer=setTimeout(()=>{
      light(-1)
      timer=setTimeout(()=>play(index+1),180)
    },Math.max(330,650-cleared*25))
  }
  function replay() {
    clearTimeout(timer)
    accepting=false
    cursor=0
    light(-1)
    ui.listen(true)
    primary('もう一度みる',replay)
    extra('最初から',start)
    say(sequence.length+' 匹の順番を覚えよう')
    timer=setTimeout(()=>play(),550)
  }
  function next() {
    const length=Math.min(12,2+cleared)
    if(sequence.length===12)sequence=[]
    while(sequence.length<length) {
      const last=sequence.at(-1)
      const pick=Math.floor(Math.random()*(sequence.length?8:9))
      sequence.push(pick>=last?pick+1:pick)
    }
    replay()
  }
  function start() {
    ui.start()
    sequence=[]
    cleared=0
    score(0)
    next()
  }
  function press(index) {
    if(!accepting)return
    clearTimeout(timer)
    if(index!==sequence[cursor]) {
      accepting=false
      light(-1)
      note(-1)
      say('おしい！ もう一度見てみよう')
      timer=setTimeout(replay,1100)
      return
    }
    cursor++
    accepting=cursor<sequence.length
    light(index)
    if(accepting) {
      say('あなたの番！　'+cursor+' / '+sequence.length)
      timer=setTimeout(()=>light(-1),240)
    } else {
      burst(50,50)
      note(5,.14)
      note(8,.28)
      score(++cleared)
      say(sequence.length+' 匹、せいかい！')
      primary('次へ',next)
    }
  }
  light(4)
  say('まずは 2 匹から。何度でも見直せます')
  primary('スタート',start)
}
