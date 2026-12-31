function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g
  c.fillRect(x-r,y-r,r*2,r*2)
}

function moon(c,w,h){
  c.save()
  c.translate(w*.145,h*.115)
  const r=Math.min(w,h)*.038
  c.scale(r,r)
  glow(c,0,0,4.5,'#89baff19')
  glow(c,0,0,1.65,'#c4e3ff35')
  c.rotate(-.65)
  c.fillStyle='#ecf6ff'
  c.beginPath()
  c.arc(0,0,1,Math.PI/2,Math.PI*1.5)
  c.bezierCurveTo(-.83,-.87,-.83,.87,0,1)
  c.fill()
  c.restore()
}

function pavilion(c,x,y,s){
  c.save()
  c.translate(x,y)
  c.scale(s,s)
  c.fillStyle='#060f22'
  c.fill(new Path2D('M-15 -15 Q-9 -11 -1 -20 L0 -24 L1 -20 Q9 -11 15 -15 Q12 -11 9 -11 H-9 Q-12 -11 -15 -15'))
  for(const x of [-8,-5,4,7])c.fillRect(x,-12,1.2,13)
  c.fillRect(-10,-2,20,2)
  glow(c,0,-8,6,'#ff9846bb')
  c.fillStyle='#ffdc86'
  c.fillRect(-1,-10,2,3)
  c.restore()
}

const haze=document.createElement('canvas')
haze.width=256
haze.height=48
const mist=haze.getContext('2d')
mist.scale(5.33,1)
glow(mist,24,24,24,'#cedcff')

function lake(c,w,h,t){
  const s=Math.min(w,h)
  c.save()
  for(let i=0;i<6;i++){
    c.globalAlpha=.09+i%3*.034
    const x=w*(.19+i*.12+.095*Math.sin(t*.09+i*4))
    c.drawImage(haze,x-w*.32,h*(.734+i%3*.019),w*.64,h*.038)
  }
  c.globalAlpha=.23
  ripples(c,w*.145,h,s*.061,t*.42,'#b5dfff')
  c.globalAlpha=1
  c.globalCompositeOperation='source-over'
  c.translate(w*.83,h*.848+s*.002*Math.sin(t))
  c.scale(s/375,s/375)
  c.fillStyle='#060e21'
  c.fill(new Path2D('M-17 -5 Q0 -1 16 -5 L11 0 H-11Z M-6 -3 Q-4 -14 5 -9 L9 -3Z'))
  c.fillRect(-10,-10,1,8)
  glow(c,-8,-8,6,'#ff9824bb')
  c.fillStyle='#ffdd91'
  c.fillRect(-9,-9,2,3)
  c.restore()
  for(const [i,u] of [.31,.61,.09,.74,.43,.88].entries()){
    const phase=t*.82+i*5
    c.save()
    c.translate(w*(u+.032*Math.sin(t*.13+i*2)),h*(.841+i*.024)+s*.002*Math.sin(phase))
    const scale=s/375*(.55+i*.1)
    c.scale(scale,scale)
    glow(c,0,-3,15,'#ff681e64')
    glow(c,0,-3,6,'#ff9b30bb')
    c.fillStyle='#f47932'
    c.beginPath()
    c.moveTo(-6,-4)
    c.quadraticCurveTo(0,-1,6,-4)
    c.lineTo(3,0)
    c.lineTo(-3,0)
    c.fill()
    c.fillStyle='#fff1aa'
    c.fillRect(-1.6,-7,3.2,5)
    for(let j=1;j<9;j++){
      c.globalAlpha=(9-j)*.067
      c.fillRect(Math.sin(phase+j*7)*j*.45-3,j*2,5+2*Math.cos(j+phase),.9)
    }
    c.restore()
  }
  c.restore()
}


function landscape(c,w,h){
  let seed=2027
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const horizon=h*.815
  const g=c.createLinearGradient(0,0,0,h)
  ;['#020514','#08112b','#13294b','#455479','#d79470','#233554','#050b1c'].forEach((v,i)=>
    g.addColorStop([0,.32,.61,.75,.815,.818,1][i],v))
  c.fillStyle=g
  c.fillRect(0,0,w,h)
  c.globalCompositeOperation='lighter'
  glow(c,w*.53,horizon,h*.32,'#ff8b4638')
  for(let i=0;i< w*h/220;i++){
    const x=random()*w,y=random()*.77*h,r=.16+random()**6*1.05
    c.fillStyle=random()<.15?'#ffe1a7':'#dbeaff'
    c.globalAlpha=random()*.85
    c.beginPath()
    c.arc(x,y,r,0,7)
    c.fill()
    if(r>1.1){
      glow(c,x,y,7,'#96bbff66')
      c.fillRect(x-.3,y-3,.6,6)
    }
  }
  c.globalAlpha=1
  for(const [u,v,l] of [[.18,.31,.16],[.74,.19,.09],[.86,.52,.055]]){
    const x=w*u,y=h*v,d=l*Math.min(w,h)
    const tail=c.createLinearGradient(x,y,x+d,y-d*.48)
    tail.addColorStop(0,'#ffe6b9')
    tail.addColorStop(1,'#ffe6b900')
    c.strokeStyle=tail
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x+d,y-d*.48)
    c.stroke()
    glow(c,x,y,6,'#ffd69477')
  }
  c.globalCompositeOperation='source-over'
  moon(c,w,h)
  let peak=horizon,ridgeX
  for(let i=0;i<4;i++){
    c.fillStyle=['#393e5a','#202c48','#0e1b35','#060f22'][i]
    c.beginPath()
    c.moveTo(0,horizon)
    let noise=0
    for(let x=0;x<=w;x++){
      noise=noise*.95+random()*2-1
      const u=x/w
      const height=(3-i)*.012+Math.abs(u-.51)*(.16+.055*Math.sin(16*u+i*4))+
        .009*Math.sin(44*u+i*3)+.004*Math.cos(97*u+i)
      const y=horizon-h*height+noise
      if(i===3&&u>.84&&u<.96&&y<peak){peak=y;ridgeX=x}
      c.lineTo(x,y)
    }
    c.lineTo(w,horizon)
    c.fill()
  }
  if(ridgeX!==undefined){
    const unit=Math.min(w,h)/420
    c.beginPath()
    c.moveTo(ridgeX-36*unit,horizon)
    c.lineTo(ridgeX-25*unit,peak+17*unit)
    c.lineTo(ridgeX-19*unit,peak+13*unit)
    c.lineTo(ridgeX-15*unit,peak+6*unit)
    c.lineTo(ridgeX-9*unit,peak+3*unit)
    c.lineTo(ridgeX+9*unit,peak+3*unit)
    c.lineTo(ridgeX+18*unit,peak+12*unit)
    c.lineTo(ridgeX+33*unit,horizon)
    c.fill()
    pavilion(c,ridgeX,peak+4*unit,unit)
  }
  c.globalCompositeOperation='lighter'
  for(let i=0;i<w*3;i++){
    const x=random()*w,t=random(),y=horizon+t*t*h*.19
    c.fillStyle='#98bbff0d'
    c.fillRect(x,y,random()*22,random())
  }
  for(let i=0;i<w*.5;i++){
    const x=random()*w,y=horizon-random()**2*8
    if(Math.sin(x*.046)+random()<.32)continue
    c.fillStyle='#ffc579'
    c.fillRect(x,y,1.4,1)
    glow(c,x,y,6,'#ff923744')
    for(let j=0;j<9;j++){
      const t=random()**3
      c.fillStyle='#ffac5133'
      c.fillRect(x+(random()-.5)*t*34,horizon+t*h*.09,random()*5,.7)
    }
  }
  c.globalCompositeOperation='source-over'
}

const palettes=[
  ['#ffb454','#ffe1a1','#fff6df'],['#ff3656','#ff8669','#ffdb96'],
  ['#ff702d','#ffc05d','#fff2c3'],['#ff829d','#ffd1da','#fff5db'],
  ['#aadfff','#fff9e7','#ffd594']
]
function lanternSprite(){
  const sprite=document.createElement('canvas')
  sprite.width=sprite.height=192
  const c=sprite.getContext('2d')
  c.translate(96,96)
  glow(c,0,8,85,'#ff68158a')
  glow(c,0,14,44,'#ff9829cb')
  const silk=c.createLinearGradient(0,-32,0,32)
  ;['#da471b','#ff8324','#ffc849','#fffacd','#ff9e26'].forEach((v,i)=>silk.addColorStop(i/4,v))
  c.fillStyle=silk
  c.beginPath()
  c.moveTo(-16,27)
  c.quadraticCurveTo(-27,-26,-20,-29)
  c.quadraticCurveTo(0,-35,20,-29)
  c.quadraticCurveTo(27,-26,16,27)
  c.fill()
  c.fillStyle='#fff8ba44'
  c.beginPath()
  c.moveTo(-11,-30)
  c.lineTo(9,-30)
  c.lineTo(6,26)
  c.lineTo(-8,26)
  c.fill()
  c.fillStyle='#c74318'
  c.beginPath()
  c.ellipse(0,27,16,4,0,0,7)
  c.fill()
  glow(c,0,23,15,'#ffffcd')
  c.fillStyle='#fffde7'
  c.fillRect(-2,17,4,11)
  return sprite
}
const lantern=lanternSprite()
function ripples(c,x,h,size,t,color){
  c.fillStyle=color
  for(let i=1;i<=17;i++){
    const k=i/18,phase=i*47+t*2
    const length=size*(.22+.15*Math.sin(phase)+k*.4)
    c.fillRect(x-length/2+size*k*Math.sin(phase*.6),h*(.819+.17*k*k),length,h*.0012)
  }
}
function sparkleRing(c,x,y,r,progress,wish){
  c.save()
  c.translate(x,y)
  c.globalAlpha=(1-progress)**2
  c.strokeStyle='#ffd487'
  c.lineWidth=.85
  c.beginPath()
  c.arc(0,0,r,0,7)
  c.stroke()
  c.fillStyle='#fff0b6'
  for(let i=0;i<(wish?24:12);i++){
    const d=r*(.72+i%5*.14)
    const x=d*Math.cos(i*2.4),y=d*Math.sin(i*2.4)+(wish?progress*progress*95:0)
    const k=1+1.8*Math.sin(i+progress*6)**2
    c.fillRect(x-k,y-.45,k*2,.9)
    c.fillRect(x-.45,y-k,.9,k*2)
  }
  c.restore()
}

function festival(c,w,h,t,finalTime,lamps,dt){
  const s=Math.min(w,h),full=Math.min(1,finalTime/2)
  c.save()
  c.globalAlpha=full
  glow(c,w*.52,h*.79,s*.39,'#ff884321')
  c.fillStyle='#ffdc96'
  for(let i=0;i<78;i++){
    const x=w*((i*.618)%1)+Math.sin(t*.5+i)*6,y=h*(.79-(i*.317+t*.026)% .46)
    c.globalAlpha=full*(.4+.39*Math.sin(t*2+i*18))
    const r=s*(.001+i%4*.0008)
    c.fillRect(x,y,r,r)
    if(i%4===3)glow(c,x,y,r*4,'#ffae5266')
  }
  for(let i=0;i<20;i++){
    const depth=(i*7%20)/20,phase=i*13.71
    const age=i<8?t:finalTime
    const fade=Math.min(1,Math.max(0,age*.65-i%8*.09))
    if(!fade)continue
    const lamp=lamps?.[i]
    if(lamp){
      lamp.wish=Math.max(0,lamp.wish-dt)
      lamp.lift+=dt*.14*lamp.wish**2
    }
    const u=((lamp?.lift||0)+Math.floor(i/2)*.1+(i%2)*.047+t*.012)%1
    const side=.045+(i*13%19)/19*(w>h?.29:.154)
    const x=w*(i%2?side:1-side)+s*.013*Math.sin(phase+t*.48)
    const y=h*(.72-.52*u)+s*.006*Math.sin(phase+t)
    const size=s*(.028+.09*depth**3)
    c.globalAlpha=fade*Math.min(1,u*10,(1-u)*9)*(.45+.55*depth)
    c.save()
    if(lamp){
      lamp.x=x
      lamp.y=y
      lamp.visible=c.globalAlpha>.09
      if(lamp.wish)sparkleRing(c,x,y,size*.31+18*(1-lamp.wish),1-lamp.wish,true)
    }
    c.translate(x,y)
    c.rotate(.14*Math.sin(phase+t*.87))
    c.drawImage(lantern,-size/2,-size/2,size,size)
    c.restore()
    c.globalAlpha*=.24
    ripples(c,x,h,size*.64,t+i,'#ff9a44')
  }
  c.restore()
}

function illumination(c,w,h,x,y,color,power,t){
  const s=Math.min(w,h)
  c.save()
  c.globalAlpha=power
  glow(c,x,y,s*.46,color+'40')
  const radius=s*(.045+.14*(1-Math.sqrt(power)))
  const halo=c.createRadialGradient(x,y,0,x,y,radius)
  halo.addColorStop(0,color+'00')
  halo.addColorStop(.78,color+'00')
  halo.addColorStop(.89,color+'47')
  halo.addColorStop(1,color+'00')
  c.fillStyle=halo
  c.fillRect(x-radius,y-radius,2*radius,2*radius)
  glow(c,x,y,s*.042,'#fff0c3')
  c.translate(x,h*.807)
  c.scale(1,.32)
  glow(c,0,0,s*.34,color+'52')
  c.restore()
  c.globalAlpha=power*.38
  ripples(c,x,h,s*.22,t,color)
  c.globalAlpha=1
}

function bouquet(s,type,palette,emit){
  // Short inner sparks fill the core while the outer shells expand.
  if(type!==3)for(let i=0;i<34;i++){
    emit(i*2.4,s*(.035+Math.random()*.24),palette[2],.72+Math.random()*.52,false,false)
  }
  const count=[114,150,96,72][type]
  for(let i=0;i<count;i++){
    const r=Math.random(),a=i*2*Math.PI/count
    let speed=.54*Math.sqrt(1-r*r),angle=a,life=1.4+r*.8
    let color=palette[i%3]
    if(type===0){
      speed=.35+.19*r
      life=2.7+r*.85
    }else if(type===2){
      speed=i%2?.48:.29
      color=palette[i%2]
      if(i%4===0) speed=.6
    }else if(type===3){
      angle=(i%9)*Math.PI*2/9+r*.045
      speed=.19+.4*Math.random()
      life=.5+r*.38
    }
    emit(angle,speed*s,color,life,type===3&&i%3===0,type===0)
  }
}

// Integrate linear drag and gravity analytically so the curved trails stay stable at any frame rate.
function streak(c,x,y,vx,vy,color,age,life,s,willow,phase){
  const drag=willow?1.02:1.46,terminal=s*(willow?.245:.116)
  const distance=t=>-Math.expm1(-drag*t)/drag
  const d=distance(age),px=x+vx*d,py=y+(vy-terminal)*d+terminal*age
  const fade=Math.sqrt(1-age/life),unit=Math.max(.78,s/470)
  const length=Math.min(age,willow?Math.min(.98,.35+age*.34):.19)
  c.strokeStyle=c.fillStyle=color
  c.lineWidth=unit
  c.globalAlpha=fade*.38
  c.beginPath()
  c.moveTo(px,py)
  for(let j=1;j<=3;j++){
    const t=age-length*j/3,k=distance(t)
    c.lineTo(x+vx*k,y+(vy-terminal)*k+terminal*t)
  }
  c.stroke()
  c.globalAlpha=fade*(.76+.24*Math.cos(phase+age*21))
  c.fillRect(px-unit,py-unit,2*unit,2*unit)
  if(willow||phase%3===0){
    for(let j=1;j<=5;j++){
      const t=age-length*((j*.195+phase*.13)%1),k=distance(t)
      c.globalAlpha=fade*(.5+.48*Math.sin(j*13+phase+age*16))
      c.fillRect(x+vx*k,y+(vy-terminal)*k+terminal*t,unit*1.55,unit*1.55)
    }
  }
  return [px,py]
}

function fireworks(sky,canvas,sound){
  const c=canvas.getContext('2d')
  let w,h,s,focus=.5,last=performance.now(),clock=0,act=0,lights=0,finalTime=0
  const stars=[],rockets=[],flashes=[]
  const taps=[],lamps=Array.from({length:20},()=>({lift:0,wish:0}))
  function touch(x,y){
    if(taps.length>=8)taps.shift()
    taps.push({x,y,age:0})
    let hit,nearest=Math.max(22,s*.038)
    for(const lamp of lamps){
      if(!lamp.visible)continue
      const distance=Math.hypot(x-lamp.x,y-lamp.y)
      if(distance<nearest){nearest=distance;hit=lamp}
    }
    if(hit)hit.wish=1
  }
  function resize(){
    w=canvas.clientWidth
    h=canvas.clientHeight
    s=Math.min(w,h,900)
    const d=Math.min(devicePixelRatio,2)
    for(const layer of [sky,canvas]){
      layer.width=w*d
      layer.height=h*d
      layer.getContext('2d').scale(d,d)
    }
    landscape(sky.getContext('2d'),w,h)
  }
  resize()
  window.addEventListener('resize',resize)
  document.addEventListener('visibilitychange',()=>{last=performance.now()})
  function launch(x,y,type,onBurst,automatic=false){
    if(rockets.length>=14)return
    rockets.push({x,y,type,onBurst,automatic,start:w*(.35+Math.random()*.3),age:0,time:.36+.44*(1-y/h)})
    sound(false)
  }
  function add(x,y,a,v,color,life,split=false,willow=false){
    if(stars.length>= (w<600?1050:1600))return
    stars.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),color,life,age:0,split,willow,phase:stars.length})
  }
  function burst({x,y,type,onBurst,automatic}){
    if(!automatic)focus=x/w
    const palette=palettes[type===0?0:1+Math.floor(Math.random()*4)]
    flashes.push({x,y,color:palette[0],life:1})
    sound(true)
    onBurst?.()
    bouquet(s,type,palette,(...args)=>add(x,y,...args))
  }
  function frame(now){
    requestAnimationFrame(frame)
    if(document.hidden)return
    const dt=Math.min(.05,(now-last)/1000)
    last=now
    clock+=dt
    c.clearRect(0,0,w,h)
    c.globalCompositeOperation='lighter'
    lake(c,w,h,clock)
    for(let i=taps.length-1;i>=0;i--){
      const tap=taps[i],p=Math.min(1,(tap.age+=dt)/.72)
      sparkleRing(c,tap.x,tap.y,4+47*p*(2-p),p,false)
      if(p===1)taps.splice(i,1)
    }
    if(act>=3){
      lights+=dt
      if(act===4)finalTime+=dt
      festival(c,w,h,lights,finalTime,lamps,dt)
    }
    for(let i=0;i<45;i++){
      c.globalAlpha=.38+.36*Math.sin(i+clock*1.6)
      glow(c,(i*137.51)%w,(i*97.13)%(h*.72),2,'#fff3d7')
    }
    c.globalAlpha=1
    for(let i=rockets.length-1;i>=0;i--){
      const r=rockets[i],t=Math.min(1,(r.age+=dt)/r.time)
      const x=r.start+(r.x-r.start)*t,y=r.y+(h-r.y)*(1-t)**1.6
      glow(c,x,y,13,'#ffb352bb')
      add(x,y,1.57,s*.075,'#ffbe69',.4)
      const tail=Math.max(0,t-.16)
      const tx=r.start+(r.x-r.start)*tail,ty=r.y+(h-r.y)*(1-tail)**1.6
      const trail=c.createLinearGradient(x,y,tx,ty)
      trail.addColorStop(0,'#fff5d6')
      trail.addColorStop(1,'#ff993300')
      c.strokeStyle=trail
      c.lineWidth=1.1
      c.beginPath()
      c.moveTo(x,y)
      for(let j=1;j<=5;j++){
        const u=t-(t-tail)*j/5
        c.lineTo(r.start+(r.x-r.start)*u,r.y+(h-r.y)*(1-u)**1.6)
      }
      c.stroke()
      if(t===1){
        burst(r)
        rockets.splice(i,1)
      }
    }
    for(let i=flashes.length-1;i>=0;i--){
      const f=flashes[i]
      illumination(c,w,h,f.x,f.y,f.color,f.life**2,clock)
      if((f.life-=dt*1.25)<=0)flashes.splice(i,1)
    }
    for(let i=stars.length-1;i>=0;i--){
      const p=stars[i]
      p.age+=dt
      if(p.age>=p.life&&!p.split){
        stars[i]=stars[stars.length-1]
        stars.pop()
        continue
      }
      const [x,y]=streak(c,p.x,p.y,p.vx,p.vy,p.color,Math.min(p.age,p.life),p.life,s,p.willow,p.phase)
      if(p.age>=p.life){
        p.split=false
        for(let j=0;j<7;j++)add(x,y,j*.898,s*.087,j%2?p.color:'#fff3cf',.55+Math.random()*.65)
      }
    }
    c.globalAlpha=1
  }
  requestAnimationFrame(frame)
  return {touch,launch,scene(n){act=n},get focus(){return focus},reset(){
    focus=.5
    taps.length=0
    for(const lamp of lamps){
      lamp.lift=lamp.wish=0
      lamp.visible=false
    }
    act=clock=lights=finalTime=stars.length=rockets.length=flashes.length=0
    c.clearRect(0,0,w,h)
  }}
}
