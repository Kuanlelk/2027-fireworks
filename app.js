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
  ['2027','新年快乐','愿有灯火可亲','亦有山海可赴','所行皆逢春色','所念常伴朝夕']
]
let audio,master,noise,muted=false
const effectsVolume=.12
const music=document.querySelector('#bgm')
const streamURL=music.src
let decoded,downloading=false,retryAfter=0
let backup,musicGain,offset=0,startedAt=0
let failed=false,attempt=0,monitor,lastPosition=0,lastAdvance=0
function musicWanted(){
  return act&&!muted&&!document.hidden
}
// ????????????? Range ?????????
async function bufferMusic(){
  if(!audio||decoded||downloading||performance.now()<retryAfter)return
  downloading=true
  try{
    const response=await fetch(streamURL+'&full=1')
    if(response.status!==200)throw new Error('Incomplete audio response')
    const bytes=await response.arrayBuffer()
    const size=Number(response.headers.get('Content-Length'))
    if(!bytes.byteLength||(size&&bytes.byteLength!==size))throw new Error('Incomplete audio file')
    decoded=await new Promise((resolve,reject)=>audio.decodeAudioData(bytes,resolve,reject))
  }catch{
    retryAfter=performance.now()+15000
  }finally{
    downloading=false
  }
  startBackup()
}
function startBackup(){
  if(!failed||backup||!musicWanted()||!decoded||audio.state!=='running')return
  if(!musicGain){
    musicGain=audio.createGain()
    musicGain.connect(audio.destination)
  }
  const source=audio.createBufferSource()
  source.buffer=decoded
  source.loop=true
  source.connect(musicGain)
  ++attempt
  music.muted=true
  music.pause()
  backup=source
  startedAt=audio.currentTime
  source.start(0,offset%decoded.duration)
}
function stopBackup(){
  if(!backup)return
  offset=(offset+audio.currentTime-startedAt)%decoded.duration
  backup.stop()
  backup.disconnect()
  backup=null
}
function recover(){
  if(!musicWanted()||backup)return
  failed=true
  offset=music.currentTime||lastPosition
  startBackup()
}
function observePlayback(){
  if(!musicWanted()||backup)return
  bufferMusic()
  const now=performance.now()
  if(music.error)return recover()
  if(!music.paused&&music.currentTime!==lastPosition){
    lastPosition=music.currentTime
    lastAdvance=now
    failed=false
    return
  }
  // ??????????????????????????????
  if(!lastPosition&&music.readyState<3)lastAdvance=now
  if(now-lastAdvance>2500)recover()
  else startBackup()
}
function syncMusic(){
  if(!musicWanted()){
    ++attempt
    clearInterval(monitor)
    monitor=null
    stopBackup()
    music.muted=muted||failed
    music.pause()
    return
  }
  unlock()
  if(!monitor){
    lastAdvance=performance.now()
    lastPosition=music.currentTime
    monitor=setInterval(observePlayback,500)
    bufferMusic()
  }
  startBackup()
  if(backup||(failed&&decoded))return
  music.muted=false
  if(music.ended)music.currentTime=0
  if(music.paused){
    const id=++attempt
    music.play()?.catch(()=>{if(id===attempt)recover()})
  }
}
function resumeMusic(){
  if(!musicWanted()||backup||!music.paused)return
  syncMusic()
}
music.addEventListener('error',recover)
music.addEventListener('pause',resumeMusic)
music.addEventListener('ended',resumeMusic)
window.addEventListener('pageshow',syncMusic)
window.addEventListener('focus',syncMusic)
function resetEffects(){
  master?.disconnect()
  master=audio.createGain()
  master.gain.value=muted?0:effectsVolume
  master.connect(audio.destination)
}
function unlock(){
  const Context=window.AudioContext||window.webkitAudioContext
  if(muted || !Context)return
  if(!audio){
    try{audio=new Context()}catch{return}
    audio.onstatechange=startBackup
    resetEffects()
    noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  if(audio.state!=='running')audio.resume().catch(()=>{})
}
function sound(boom){
  if(audio?.state!=='running'||muted||document.hidden)return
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
const promptText=hint.querySelector('span')
const invitation=promptText.textContent
const blessing=copy.querySelector('.blessing')
const dialog=document.querySelector('dialog')
const form=dialog.querySelector('form')
const customize=document.querySelector('#customize')
const fields=[...form.querySelectorAll('[name]')]
const params=new URLSearchParams(location.search)
const isMaker=params.get('maker')==='2027'
const shareKeys=['to','from','msg']
function readCard(params){
  const card={}
  for(const field of fields){
    const value=(params.get(field.name)||'').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim()
    card[field.name]=value.slice(0,field.maxLength).replace(/[\ud800-\udbff]$/,'')
  }
  return card
}
let card=readCard(params)
function renderCard(){
  document.querySelector('#recipient').textContent=card.to?'致 '+card.to:''
  document.querySelector('#signature').textContent=card.from?'—— '+card.from:''
  blessing.textContent=card.msg||scenes[4].slice(2).join('\n')
  blessing.classList.toggle('personal',!!card.msg)
}
renderCard()
const statusLine=form.querySelector('output')
const link=form.querySelector('#link')
function clearFeedback(){
  link.hidden=true
  statusLine.textContent=''
}
function openCustomize(){
  if(!isMaker)return
  for(const field of fields)field.value=card[field.name]
  clearFeedback()
  dialog.showModal()
}
if(isMaker){
  customize.hidden=false
  customize.onclick=openCustomize
}
form.oninput=clearFeedback
form.querySelector('#dismiss').onclick=()=>dialog.close()
function cardURL(data,keepMaker=false){
  const url=new URL(location.href.split(/[?#]/)[0])
  for(const key of shareKeys){
    const value=(data[key]||'').trim()
    if(value)url.searchParams.set(key,value)
  }
  if(keepMaker&&isMaker)url.searchParams.set('maker','2027')
  return url.href
}
form.onsubmit=e=>{
  e.preventDefault()
  if(!isMaker)return
  card=readCard(new FormData(form))
  renderCard()
  dialog.close()
  if(location.protocol!=='file:')history.replaceState(null,'',cardURL(card,true))
}
form.querySelector('#share').onclick=async()=>{
  const url=cardURL(readCard(new FormData(form)))
  clearFeedback()
  try{
    await navigator.clipboard.writeText(url)
  }catch{
    link.value=url
    link.hidden=false
    link.focus()
    link.select()
    link.setSelectionRange(0,url.length)
    let copied=false
    try{copied=document.execCommand('copy')}catch{}
    if(!copied){
      statusLine.textContent='链接已选中，请长按复制'
      return
    }
    link.hidden=true
  }
  statusLine.textContent='专属链接已复制'
}
const volley=[.2,.8,.48,.1,.69,.36,.9]
let act=0,previousPoint,timer,shot=0
function scheduleFireworks(double=false){
  clearTimeout(timer)
  if(act!==4||document.hidden)return
  const opening=shot<volley.length
  const delay=opening?(shot===0?250:355):double?220:900+Math.random()*900
  timer=setTimeout(()=>{
    if(act!==4||document.hidden)return
    const x=opening?volley[shot]:.1+Math.random()*.8
    const type=opening?shot%4:Math.floor(Math.random()*4)
    if(opening)shot++
    show.launch(innerWidth*x,innerHeight*(.12+Math.random()*.18),type,undefined,true)
    scheduleFireworks(!opening&&!double&&Math.random()<.18)
  },delay)
}
function reveal(n){
  copy.getAnimations().forEach(a=>a.cancel())
  show.scene(n)
  copy.classList.toggle("finale",n===4)
  copy.classList.toggle('story',n>0&&n<4)
  copy.firstElementChild.textContent=scenes[n][0]
  blessing.parentElement.hidden=n!==4
  copy.querySelector('p').textContent=scenes[n][1]
  copy.animate([{opacity:0},{opacity:1}],
    {duration:1800,easing:'ease-out'})
}
function fire(x,y){
  const finale=act===4
  if(!finale)act++
  syncMusic()
  if(finale){
    show.launch(x,y,Math.random()<.08?4:Math.floor(Math.random()*4))
    return
  }
  const n=act
  hint.hidden=n===4
  hint.classList.add('progress')
  if(n<4)promptText.textContent='再点夜空，继续点亮 · '+n+'/4'
  const opacity=getComputedStyle(copy).opacity
  copy.getAnimations().forEach(a=>a.cancel())
  copy.animate([{opacity},{opacity:0}],{duration:320,fill:'forwards'})
  show.launch(x,y,n-1,()=>{if(act===n)reveal(n)})
  if(n===4)scheduleFireworks()
}
let press
function cancelPress(){
  press=null
  previousPoint=null
  show.charge(null)
}
stage.oncontextmenu=e=>e.preventDefault()
stage.onpointerup=e=>{
  if(press?.id!==e.pointerId)return
  const {x,y,start}=press
  cancelPress()
  if(performance.now()-start>=show.holdTime){
    unlock()
    show.supernova(x,y,card.to)
  }else if(!show.touch(x,y))fire(x,y)
}
stage.onlostpointercapture=stage.onpointercancel=cancelPress
stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  stage.setPointerCapture(e.pointerId)
  previousPoint=e
  if(act===4){
    press={x:e.clientX,y:e.clientY,id:e.pointerId,start:performance.now()}
    show.charge(press)
    return
  }
  if(!show.touch(e.clientX,e.clientY))fire(e.clientX,e.clientY)
}
for(const type of ['pointerdown','touchend','click'])document.addEventListener(type,event=>{
  if(!musicWanted()||mute.contains(event.target)||replay.contains(event.target))return
  syncMusic()
},true)
document.addEventListener('visibilitychange',()=>{
  syncMusic()
  if(document.hidden){cancelPress();audio?.suspend()}

  for(const animation of copy.getAnimations({subtree:true})){
    if(animation.playState==="finished")continue
    if(document.hidden)animation.pause()
    else animation.play()
  }
  scheduleFireworks()
})
stage.onpointermove=e=>{
  if(!e.isPrimary||(!stage.hasPointerCapture(e.pointerId)&&e.pointerType!=='mouse'))return
  const from=previousPoint||e
  const dx=e.clientX-from.clientX,dy=e.clientY-from.clientY
  const steps=Math.min(6,Math.ceil(Math.hypot(dx,dy)/7))
  for(let i=1;i<=steps;i++)show.scatter(from.clientX+dx*i/steps,from.clientY+dy*i/steps)
  previousPoint=e
}
stage.onpointerleave=()=>{previousPoint=null}
stage.onkeydown=e=>{
  if(!e.repeat&&['Enter',' '].includes(e.key))fire(innerWidth/2,innerHeight*.32)
}
mute.onclick=()=>{
  muted=!muted
  mute.setAttribute('aria-pressed',String(muted))
  mute.setAttribute('aria-label',muted?'开启声音':'静音')
  mute.title=mute.ariaLabel
  syncMusic()
  if(master)master.gain.setTargetAtTime(muted?0:effectsVolume,audio.currentTime,.015)
}
replay.onclick=()=>{
  clearTimeout(timer)
  if(audio)resetEffects()
  previousPoint=null
  shot=0
  cancelPress()
  show.reset()
  act=0
  syncMusic()
  failed=false
  lastPosition=offset=0
  music.currentTime=0
  hint.classList.remove('progress')
  promptText.textContent=invitation
  hint.hidden=false
  copy.getAnimations().forEach(a=>a.cancel())
  reveal(0)
}
const wechat=/MicroMessenger/i.test(navigator.userAgent)
function prepareAudio(){
  if(muted||document.hidden)return
  if(act)syncMusic()
  else unlock()
}
if(wechat){
  if(window.WeixinJSBridge)prepareAudio()
  else document.addEventListener('WeixinJSBridgeReady',prepareAudio,{once:true})
}
save.onclick=()=>savePoster(scenes[4],show.focus,wechat,card)
for(const button of document.querySelectorAll('nav button'))button.title=button.ariaLabel

