import { stack, orbit } from './action.js?v=2'
import { memory } from './puzzles.js?v=2'

const id = document.body.dataset.game
const games = {
  'block-stack': [stack, 'ブロックを重ねよう。ぴったりで幅が回復！', '高さ'],
  'star-orbit': [orbit, 'タップで軌道を切り替えて、星を集めよう。', '星'],
  'animal-memory': [memory, '光った順にタッチ。音の並びもヒントに。', 'クリア']
}
const [setup, guide, unit] = games[id]
const $ = selector => document.querySelector(selector)
$('main').innerHTML = `
  <nav><a href="../../">‹ 一覧</a><button id="audio">♪ ON</button></nav>
  <h1>${document.title.split(' |')[0]}</h1>
  <p>${guide}</p>
  <header><span>${unit} <b id="score">0</b></span><span>BEST <b id="best">0</b></span></header>
  <div id="board"></div>
  <div id="message" role="status"></div>
  <footer><button id="primary">スタート</button><button id="extra" hidden></button></footer>
  <audio src="../groove.mp3" loop preload="auto"></audio>`

const key = 'balance-works.mini.' + id
function read(name) {
  try { return localStorage.getItem(name) } catch { return null }
}
function save(name, value) {
  try { localStorage.setItem(name, value) } catch {}
}
let best = Number(read(key)) || 0
$('#best').textContent = best
const music = $('audio')
let enabled = read('miniSound') !== 'off'
let context
let started = false
let listening = false
let suspended = false
function sync() {
  $('#audio').textContent = enabled ? '♪ ON' : '♪ OFF'
  $('#audio').setAttribute('aria-pressed', enabled)
  music.volume = listening ? .045 : .17
  if (enabled && started && !suspended && !document.hidden) music.play().catch(()=>{})
  else music.pause()
}
function unlock() {
  if (!enabled) return
  const Audio = window.AudioContext || window.webkitAudioContext
  if (Audio) {
    context ??= new Audio()
    if (context.state !== 'running') context.resume().catch(()=>{})
  }
}
$('#audio').onclick = () => {
  enabled = !enabled
  save('miniSound', enabled ? 'on' : 'off')
  unlock()
  sync()
  note(3)
}
document.addEventListener('visibilitychange', sync)
sync()

function note(index, delay = 0) {
  if (!enabled || !context || document.hidden) return
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const time = context.currentTime + delay
  oscillator.type = index < 0 ? 'triangle' : 'sine'
  oscillator.frequency.value = index < 0 ? 147 : [330,370,415,494,554,659,740,831,988][index % 9]
  gain.gain.setValueAtTime(.001,time)
  gain.gain.exponentialRampToValueAtTime(.16,time+.012)
  gain.gain.exponentialRampToValueAtTime(.001,time+.36)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(time)
  oscillator.stop(time+.38)
}
function bind(selector,label,action) {
  const button = $(selector)
  button.hidden = !label
  button.textContent = label
  button.onclick = action || null
}
const board = $('#board')
function burst(x,y) {
  for (let i=0;i<14;i++) {
    const bit = document.createElement('i')
    bit.className = 'spark'
    bit.style.left = x+'%'
    bit.style.top = y+'%'
    bit.style.background = ['#fff','#ffcb4a','#66ffdf'][i%3]
    board.append(bit)
    const angle = i*2.4
    const radius = 38+Math.random()*50
    const end = 'translate('+Math.cos(angle)*radius+'px,'+Math.sin(angle)*radius+'px) rotate(240deg)'
    bit.animate([{transform:'scale(1)'},{transform:end,opacity:0}],{duration:560,easing:'ease-out'}).onfinish=()=>bit.remove()
  }
}
setup({
  board, note, burst,
  start() { started = true; unlock(); sync() },
  suspend(value) { suspended=value; sync() },
  listen(value) { listening=value; sync() },
  say(text) { $('#message').textContent=text },
  primary: (label,action)=>bind('#primary',label,action),
  extra: (label,action)=>bind('#extra',label,action),
  score(value) {
    $('#score').textContent=value
    if (value>best) {
      best=value
      $('#best').textContent=best
      save(key,best)
    }
  }
})
