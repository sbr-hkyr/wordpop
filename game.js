const groups = [
  'apple🍎 ant🐜 ax🪓 alligator🐊 banana🍌 bird🐦 bear🐻 bed🛏️ cat🐱 car🚗 cup🥤 computer💻',
  'dog🐶 duck🦆 doll🪆 egg🥚 elephant🐘 envelope✉️ fish🐟 fan🪭',
  'gorilla🦍 goat🐐 hat🎩 horse🐴 ink🖋️ insect🐛',
  'jet✈️ juice🧃 kite🪁 key🔑 lion🦁 lemon🍋',
  'monkey🐒 milk🥛 nose👃 nest🪺 orange🍊 octopus🐙',
  'panda🐼 pen🖊️ queen👸 question❓ rabbit🐰 robot🤖',
  'sun☀️ seal🦭 tiger🐯 turtle🐢 umbrella☂️ up⬆️ van🚐 violin🎻',
  'wolf🐺 web🕸️ water💧 watch⌚ fox🦊 box📦 six6️⃣ yo-yo🪀 yacht⛵ zero0️⃣ zebra🦓'
].map(group => group.split(' ').map(entry => {
  const word = entry.match(/^[a-z-]+/)[0]
  return {word, pic:entry.slice(word.length), letter:word.endsWith('x') && word !== 'ax' ? 'x' : word[0]}
}))
const $ = selector => document.querySelector(selector)
const unit = $('#unit'), game = $('#game'), tabs = [...document.querySelectorAll('nav button')]
const say = message => $('#feedback').textContent = message
const shuffle = list => {
  const copy = [...list]
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
let mode, deck, index, score=0, earned, timer
let nick='', pending=[], busy=false, retry, revision=0
const endpoint='https://wordpop-sbr-hkyr-scores.flaredpigeon8192.chatgpt.site/scores'
const join=$('#join'), ranking=$('#ranking'), input=$('#nickname')
try {pending=JSON.parse(localStorage.wordPopQueue||'[]')}catch{}
function saveQueue(){
  try{localStorage.wordPopQueue=JSON.stringify(pending)}catch{}
}
function paint(){
  $('#points').textContent='⭐ '+score+' pts'
}
function award(n){
  score+=n
  earned+=n
  paint()
  if(!nick || !n)return
  pending.push({name:nick,event:(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(18)),v=>v.toString(16).padStart(2,'0')).join(''))})
  saveQueue()
  sync()
}
function showBoard({results,me}){
  $('#standing').textContent=nick ? nick+' • '+(me?'#'+me.place+' • '+me.points+' pts':'Earn points to join the board'):'Top 50 players'
  const list=$('#leaders')
  list.replaceChildren()
  if(!results.length)list.textContent='Be the first to score!'
  for(const row of results){
    const line=document.createElement('div')
    if(row.id===me?.id)line.className='mine'
    for(const value of [['🥇','🥈','🥉'][row.place-1]||'#'+row.place,row.nickname,row.points+' pts']){
      const cell=document.createElement('div')
      cell.textContent=value
      line.append(cell)
    }
    list.append(line)
  }
}
async function sync(){
  revision++
  if(busy)return
  busy=true
  clearTimeout(retry)
  try{
    let data, version
    do{
      version=revision
      const first=pending[0]
      const res=await fetch(first?endpoint:endpoint+'?name='+encodeURIComponent(nick),{
        ...(first?{method:'POST',body:new URLSearchParams(first)}:{}),
        signal:AbortSignal.timeout?.(25000),cache:'no-store'
      })
      if(!res.ok)throw Error()
      data=await res.json()
      if(first){
        pending.shift()
        saveQueue()
        if(first.name!==nick)continue
      }
      if(version===revision && !pending.length){
        if(nick){score=data.me?.points||0;paint()}
        showBoard(data)
        $('#sync').textContent=''
        break
      }
    }while(true)
  }catch{
    $('#sync').textContent=pending.length?'Points waiting to sync • retrying…':'Leaderboard unavailable • retrying…'
    $('#standing').textContent=$('#sync').textContent
    retry=setTimeout(sync,12000)
  }finally{busy=false}
}
function enter(name){
  nick=name
  join.close()
  $('#switcher').textContent=(nick||'Guest')+' ⇄'
  score=0
  start(0)
  if(nick){$('#sync').textContent='Loading points…';sync()}
  else if(busy)revision++
}
$('#signup').onsubmit=e=>{
  e.preventDefault()
  const name=input.value.normalize('NFKC').trim().replace(/\s+/g,' ')
  if(!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _-]{0,15}$/u.test(name)){
    input.setCustomValidity('Start with a letter or number. Use up to 16 letters, numbers, spaces, - or _.')
    return input.reportValidity()
  }
  enter(name)
}
input.oninput=()=>input.setCustomValidity('')
$('#guest').onclick=()=>enter('')
$('#switcher').onclick=()=>{input.value='';input.setCustomValidity('');join.showModal()}
$('#board').onclick=()=>{ranking.showModal();sync()}
$('#refresh').onclick=sync
$('#back').onclick=()=>ranking.close()
join.oncancel=e=>e.preventDefault()
window.addEventListener('online',sync)
const player=new Audio()
let playback=0
function stopAudio(){
  playback++
  player.pause()
  window.speechSynthesis?.cancel()
}
function hear(word){
  stopAudio()
  const id=playback
  player.src='audio/'+word+'.mp3'
  player.play().catch(()=>{
    if(id===playback) speakFallback(word)
  })
}
function speakFallback(word){
  if(!window.speechSynthesis) return say('Read aloud together • '+word)
  speechSynthesis.cancel()
  const voice=new SpeechSynthesisUtterance(word==='ax'?'axe':word)
  voice.lang='en-US'
  voice.rate=.82
  voice.onerror=e=>{if(e.error!=='interrupted' && e.error!=='canceled') say('Read aloud together • '+word)}
  speechSynthesis.speak(voice)
}
function start(which){
  clearTimeout(timer)
  stopAudio()
  mode=which
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===mode))
  deck=groups[unit.selectedIndex] || groups.flat()
  index=earned=0
  award(0)
  say('')
  if(mode===0) return card()
  deck=shuffle(deck).slice(0,mode===1?4:6)
  if(mode===1) match()
  else hunt()
}
function finish(){
  game.innerHTML='<div class="card"><div class="art">🏆</div><h1>Round complete!</h1><h2>+'+earned+' points</h2><button class="primary">Play again</button></div>'
  $('section button').onclick=()=>start(mode)
  say('')
}
function card(hidden=false){
  const {word,pic,letter}=deck[index]
  const label=word.replace(letter,'<span>'+letter+'</span>')
  game.innerHTML=`<button class="card"><div class="line"><b>${letter.toUpperCase()+letter}</b>${index+1} / ${deck.length}</div>
  <div class="art">${pic}</div><div class="word">${hidden?'?':label}</div>
  <small>Tap to ${hidden?'show':'hide'} the word</small></button>
  <div class="row"><button aria-label="Previous card">←</button><button class="primary">🔊 Listen</button><button aria-label="Next card">→</button></div>`
  $('.card').onclick=()=>card(!hidden)
  const [prev,listen,next]=game.querySelectorAll('.row button')
  listen.onclick=()=>hear(word)
  function move(step){stopAudio(); index=(index+step+deck.length)%deck.length; say(''); card(hidden)}
  prev.onclick=()=>move(-1)
  next.onclick=()=>move(1)
  say('Play Match or Letter hunt to earn points!')
}
function match(){
  const right=shuffle(deck)
  game.innerHTML='<h2>Pair each picture with its word</h2><div class="grid"></div>'
  let pick
  deck.forEach((entry,i)=>[entry,right[i]].forEach((item,side)=>{
    const button=document.createElement('button')
    button.textContent=side?item.word:item.pic
    if(!side) button.className='pic'
    $('.grid').append(button)
    button.onclick=()=>{
      if(!pick || pick.side===side){
        pick?.button.classList.remove('selected')
        pick={button,item,side}
        button.classList.add('selected')
        return say(side?'Now pick a picture':'Now pick a word')
      }
      pick.button.classList.remove('selected')
      if(pick.item===item){
        button.disabled=pick.button.disabled=true
        award(10)
        hear(item.word)
        say('Great match! +10')
        if(++index===deck.length) timer=setTimeout(finish,1100)
      }else say('Try that pair again')
      pick=null
    }
  }))
}
function hunt(){
  say('')
  const {word,pic,letter}=deck[index]
  const choices=shuffle([letter,...shuffle([...'abcdefghijklmnopqrstuvwxyz'].filter(c=>c!==letter)).slice(0,2)])
  game.innerHTML=`<h2>Find the missing letter • ${index+1} / ${deck.length}</h2>
  <button class="card" aria-label="Listen to the word"><div class="art">${pic}</div>
  <div class="word">${word.replace(letter,'_')}</div><small>🔊 Tap to listen</small></button>
  <div class="row">${choices.map(c=>'<button>'+c+'</button>').join('')}</div>`
  $('.card').onclick=()=>hear(word)
  const buttons=game.querySelectorAll('.row button')
  buttons.forEach(b=>b.onclick=()=>{
    if(b.textContent!==letter){
      b.className='wrong'
      b.disabled=true
      say('Try again • tap the picture to listen')
      return
    }
    buttons.forEach(el=>el.onclick=null)
    b.disabled=true
    $('.word').textContent=word
    award(10)
    say('You got it! +10')
    hear(word)
    timer=setTimeout(()=>++index===deck.length?finish():hunt(),1300)
  })
}
;['A–C','D–F','G–I','J–L','M–O','P–R','S–V','W–Z','All letters'].forEach(name=>unit.add(new Option(name)))
unit.onchange=()=>start(mode)
tabs.forEach((tab,i)=>tab.onclick=()=>start(i))
start(0)
join.showModal()
if(pending.length)sync()
