'use strict'
const stage=document.querySelector('main')
const [sky,sparks]=document.querySelectorAll('canvas')
const [mute,replay,save]=document.querySelectorAll('button')
const copy=document.querySelector('section')
const hint=document.querySelector('aside')
const scenes=[
  ['2026','终章'],
  ['暮色落尽','旧岁收笔'],
  ['星河流转','一夜之间'],
  ['万家灯火','共此一刻'],
  ['2027','新年快乐']
]
let audio,master,noise,muted=false
const effectsVolume=.12
const music=new Audio('./bgm.mp3')
music.loop=true
music.preload='auto'
function syncMusic(){
  music.muted=muted
  if(!act||muted||document.hidden){
    music.pause()
  }else if(music.paused){
    music.play().catch(error=>{
      // 部分移动浏览器要等手指抬起才允许播放。
      if(!['NotAllowedError','AbortError'].includes(error.name))console.error(error)
    })
  }
}
function unlock(){
  const Context=window.AudioContext||window.webkitAudioContext
  if(muted || !Context)return
  if(!audio){
    audio=new Context()
    master=audio.createGain()
    master.gain.value=effectsVolume
    master.connect(audio.destination)
    noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  if(audio.state!=='running')audio.resume()
}
function sound(boom){
  if(!audio||muted||document.hidden)return
  const t=audio.currentTime
  function envelope(source,start,volume,length,attack){
    const gain=audio.createGain()
    gain.gain.setValueAtTime(0,start)
    gain.gain.linearRampToValueAtTime(volume,start+attack)
    gain.gain.exponentialRampToValueAtTime(.0001,start+length)
    source.connect(gain).connect(master)
  }
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter()
  source.buffer=noise
  source.connect(filter)
  filter.type=boom?'lowpass':'bandpass'
  filter.frequency.setValueAtTime(boom?480:350,t)
  filter.frequency.exponentialRampToValueAtTime(boom?78:1550,t+.44)
  envelope(filter,t,boom?1:.13,boom?1.65:.66,boom?.015:.26)
  source.start(t)
  if(boom){
    envelope(filter,t+.24,.26,1.4,.05)
    for(const hz of [105,1480+Math.random()*570]){
      const tone=audio.createOscillator(),low=hz<200,start=t+(low?0:.21)
      tone.frequency.setValueAtTime(hz,start)
      if(low)tone.frequency.exponentialRampToValueAtTime(42,start+.42)
      envelope(tone,start,low?.32:.016,.85,.018)
      tone.start(start)
      tone.stop(start+.9)
    }
  }
}
const show=fireworks(sky,sparks,sound)
let act=0,timers=[],lastSlide=0
function reveal(n){
  copy.getAnimations().forEach(a=>a.cancel())
  copy.classList.toggle('story',n>0&&n<4)
  copy.firstElementChild.textContent=scenes[n][0]
  copy.lastElementChild.textContent=scenes[n][1]
  copy.animate([{opacity:0,transform:'translateY(calc(-50% + 14px))',filter:'blur(5px)'},
    {opacity:1,transform:'translateY(-50%)',filter:'drop-shadow(0 0 18px #ffbe6555)'}],
    {duration:1800,easing:'ease-out',fill:'forwards'})
}
function fire(x,y){
  const finale=act===4
  if(!finale)act++
  syncMusic()
  unlock()
  if(finale){
    show.launch(x,y,Math.floor(Math.random()*4))
    return
  }
  const n=act
  hint.hidden=true
  const opacity=getComputedStyle(copy).opacity
  copy.getAnimations().forEach(a=>a.cancel())
  copy.animate([{opacity},{opacity:0}],{duration:320,fill:'forwards'})
  show.launch(x,y,n-1,()=>{if(act===n)reveal(n)})
  if(n===4){
    timers=[.2,.8,.48,.1,.69,.36,.9].map((u,i)=>setTimeout(()=>{
      show.launch(innerWidth*u,innerHeight*(.18+Math.random()*.36),i%4,undefined,true)
    },250+i*355))
  }
}
stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  stage.setPointerCapture(e.pointerId)
  lastSlide=e.timeStamp
  fire(e.clientX,e.clientY)
}
stage.onclick=()=>{
  if(act){
    syncMusic()
    unlock()
  }
}
document.addEventListener('visibilitychange',syncMusic)
stage.onpointermove=e=>{
  if(act===4&&stage.hasPointerCapture(e.pointerId)&&e.timeStamp-lastSlide>170){
    lastSlide=e.timeStamp
    fire(e.clientX,e.clientY)
  }
}
stage.onkeydown=e=>{
  if(!e.repeat&&['Enter',' '].includes(e.key))fire(innerWidth/2,innerHeight*.32)
}
mute.onclick=()=>{
  muted=!muted
  mute.setAttribute('aria-pressed',String(muted))
  mute.setAttribute('aria-label',muted?'开启声音':'静音')
  mute.title=mute.ariaLabel
  if(!muted)unlock()
  syncMusic()
  if(master)master.gain.setTargetAtTime(muted?0:effectsVolume,audio.currentTime,.015)
}
replay.onclick=()=>{
  timers.forEach(clearTimeout)
  show.reset()
  act=0
  syncMusic()
  music.currentTime=0
  hint.hidden=false
  copy.getAnimations().forEach(a=>a.cancel())
  reveal(0)
}
save.onclick=()=>savePoster(sky,sparks,scenes[4],show.focus)
for(const button of document.querySelectorAll('button'))button.title=button.ariaLabel

