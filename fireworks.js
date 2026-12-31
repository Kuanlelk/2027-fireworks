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
  c.fillStyle='#a4d3ff'
  for(let i=0;i<130;i++){
    const p=i*.3871%1,phase=i*17+t*(1+p)
    c.globalAlpha=.16*Math.sin(phase)**6
    c.fillRect(w*(i*.618%1)+s*.012*Math.cos(phase),h*(.82+p*.18),s*(.006+p*.032),s*.002)
  }
  c.globalAlpha=.23
  ripples(c,w*.145,h,s*.061,t*.42,'#b5dfff')
  c.globalAlpha=1
  c.globalCompositeOperation='source-over'
  c.translate(w*.83,h*.848+s*.002*Math.sin(t))
  c.scale(s/375,s/375)
  c.fillStyle='#ffb45c'
  for(let j=1;j<12;j++){
    c.globalAlpha=.45-j*.035
    c.fillRect(-12+Math.sin(t*2+j)*j*.4,j*1.65,4+2*Math.cos(j+t),.85)
  }
  c.globalAlpha=1
  c.rotate(.045*Math.sin(t))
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
}


const starGlow=document.createElement('canvas')
starGlow.width=starGlow.height=48
glow(starGlow.getContext('2d'),24,24,24,'#ffe6ae')

function night(c,w,h,t){
  const s=Math.min(w,h),unit=s/375
  c.save()
  for(let i=0;i<90;i++){
    const layer=i%3,r=(1.1+layer*.85)*unit
    const x=w*(i*.618034%1),y=h*.71*(i*.41421%1)
    c.globalAlpha=.43+.38*Math.sin(i*13+t*(.67+layer*.61))
    c.drawImage(starGlow,x-r,y-r,r*2,r*2)
  }
  const cycle=Math.floor(t/6),p=t%6/1.25
  if(p<1){
    const x=w*(.97-cycle*.217%.38-p*.55),y=h*(.045+cycle*.137%.19)+s*.27*p
    const d=s*.24
    c.globalAlpha=Math.sin(Math.PI*p)
    c.translate(x,y)
    c.rotate(-Math.atan(.49*s/w))
    const tail=c.createLinearGradient(0,0,d,0)
    tail.addColorStop(0,'#fff1ce')
    tail.addColorStop(1,'#a3cdff00')
    c.fillStyle=tail
    c.fillRect(0,-unit/2,d,unit)
    c.globalAlpha*=.14
    c.fillRect(0,-2*unit,d,4*unit)
    glow(c,0,0,7*unit,'#ffe3a7')
  }
  c.restore()
  c.save()
  for(let i=0;i<5;i++){
    const r=s*(.019+.008*(i%3))
    const x=w*(i%2?.985:.014)+r*Math.sin(i+t*.36)
    const y=h*(.56+i*.1)+r*Math.cos(i+t*.47)
    c.globalAlpha=.11+.05*Math.sin(i+t)
    c.drawImage(starGlow,x-r,y-r,2*r,2*r)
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
  c.globalCompositeOperation='source-over'
  moon(c,w,h)
  const rim=new Path2D()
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
      if(i===0||i===2){
        if(x===0)rim.moveTo(x,y)
        else rim.lineTo(x,y)
      }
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
    rim.addPath(new Path2D('M-15 -15 Q-9 -11 -1 -20 L0 -24 L1 -20 Q9 -11 15 -15'),
      new DOMMatrix([unit,0,0,unit,ridgeX,peak+4*unit]))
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
  return rim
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

function illumination(c,w,h,x,y,color,power,t,rim){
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
  c.strokeStyle=color
  c.lineWidth=s/450
  c.globalAlpha=power*.19
  if(rim)c.stroke(rim)
  c.globalAlpha=power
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
  const count=[126,136,112,72,88][type]
  for(let i=0;i<count;i++){
    const r=Math.random(),a=i*2*Math.PI/count
    let speed=.54*Math.sqrt(1-r*r),angle=a,life=1.4+r*.8
    let color=palette[i%3]
    if(type===0){
      speed=.31+.21*r
      angle+=.02*Math.sin(i*13)
      life=2.7+r*.85
    }else if(type===2){
      speed=(i%2?.55:.285)+r*.016
      color=i%2?palette[0]:palette[2]
    }else if(type===4){
      const dx=16*Math.sin(a)**3,dy=-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a)
      angle=Math.atan2(dy,dx)
      speed=.029*Math.hypot(dx,dy)
      color=i%2?'#ff798e':'#ffd5ae'
    }else if(type===3){
      angle=(i%9)*Math.PI*2/9+r*.045
      speed=.19+.4*Math.random()
      life=.5+r*.38
    }
    emit(angle,speed*s,color,life,type===3&&i%8===0,type===0)
  }
}

// Integrate linear drag and gravity analytically so the curved trails stay stable at any frame rate.
function streak(c,x,y,vx,vy,color,age,life,s,willow,phase){
  const drag=willow?1.02:1.46,terminal=s*(willow?.245:.116)
  const distance=t=>-Math.expm1(-drag*t)/drag
  const d=distance(age),px=x+vx*d,py=y+(vy-terminal)*d+terminal*age
  const fade=Math.sqrt(Math.max(0,1-age/life)),unit=Math.max(.78,s/470)
  const length=Math.min(age,willow?Math.min(1.2,.42+age*.4):.26)
  c.strokeStyle=c.fillStyle=color
  c.lineWidth=unit
  c.globalAlpha=fade*.38
  c.beginPath()
  c.moveTo(px,py)
  const segments=willow?3:1
  for(let j=1;j<=segments;j++){
    const t=age-length*j/segments,k=distance(t)
    c.lineTo(x+vx*k,y+(vy-terminal)*k+terminal*t)
  }
  c.stroke()
  c.globalAlpha=fade*(.76+.24*Math.cos(phase+age*21))
  c.fillRect(px-unit,py-unit,2*unit,2*unit)
  if(willow||phase%3===0){
    for(let j=1;j<=3;j++){
      const t=age-length*((j*.327+phase*.13)%1),k=distance(t)
      c.globalAlpha=fade*(.5+.48*Math.sin(j*13+phase+age*16))
      c.fillRect(x+vx*k,y+(vy-terminal)*k+terminal*t,unit*1.55,unit*1.55)
    }
  }
  return [px,py]
}

function fireworks(sky,canvas,sound){
  const c=canvas.getContext('2d')
  let w,h,s,focus=.5,last=performance.now(),clock=0,act=0,lights=0,finalTime=0
  let rim
  const stars=[],rockets=[],flashes=[]
  const taps=[],lamps=Array.from({length:20},()=>({lift:0,wish:0}))
  const dust=[],combo=[],wishes=['所愿皆成','岁岁平安','万事顺意','喜乐安宁']
  let note,cooldown=0
  const holdTime=600,leaders=[]
  let charge
  function gather(){
    const {x,y,start}=charge
    const t=(performance.now()-start)/holdTime
    if(t<.12)return
    const p=Math.min(1,t),r=32+8*p
    c.save()
    c.translate(x,y)
    glow(c,0,0,r*1.6,'#ffb33977')
    c.strokeStyle='#ffe4a2'
    c.lineWidth=1.3
    c.beginPath()
    c.arc(0,0,r,-Math.PI/2,(2*p-.5)*Math.PI)
    c.stroke()
    for(let i=0;i<58;i++){
      const u=(i*.618+t)%1,d=r*(2.4-2.2*u),a=i*2.4+t*.7+u
      c.globalAlpha=Math.sin(Math.PI*u)
      c.drawImage(starGlow,d*Math.cos(a)-4,d*Math.sin(a)-4,8,8)
    }
    c.restore()
  }
  function supernova(x,y,name){
    const target=Math.max(.25*w,Math.min(.75*w,x))
    const height=Math.max(.16*h,Math.min(.34*h,y))
    leaders.push({side:x<w/2?1:-1,age:0,name})
    launch(target,height,5)
  }
  function willow(x,y){
    // Give the crown and its delayed splits priority over ambient sparks.
    const limit=w<600?760:1600
    if(stars.length>limit-320)stars.length=limit-320
    for(let i=0;i<144;i++){
      const a=i*2.4,v=s*(.44+.36*Math.random())
      add(x,y,a,v,i%3?'#ffc363':'#fff4c6',i%9===0?.62+(i%4)*.18:1.8+Math.random(),i%9===0,true,true)
    }
    for(let i=0;i<72;i++)add(x,y,i*Math.PI/36,s*.39,'#fff2bd',1.3,false,false,true)
  }
  function floatLamps(dt){
    c.save()
    for(let i=leaders.length-1;i>=0;i--){
      const lamp=leaders[i],p=(lamp.age+=dt)/6
      if(p>=1){leaders.splice(i,1);continue}
      const x=w*(.5-lamp.side*(.35+.032*Math.sin(8*p+i)))
      const y=h*(.79-.69*p),size=s*.31
      c.globalAlpha=Math.min(1,p*15,(1-p)*6)
      glow(c,x,y,size*.6,'#ffaf3677')
      c.drawImage(lantern,x-size/2,y-size/2,size,size)
      if(lamp.name){
        c.save()
        c.globalCompositeOperation='source-over'
        c.fillStyle='#ffebbf'
        c.font='14px "Microsoft YaHei",sans-serif'
        c.textAlign='center'
        c.fillText([...lamp.name].slice(0,3).join('')+' · 岁安',x,y+size*.24+12,w*.22)
        c.restore()
      }
    }
    c.restore()
  }
  function scatter(x,y){
    for(let i=0;i<3;i++){
      if(dust.length>=96)dust.shift()
      dust.push({x,y,vx:Math.random()*52-26,vy:-Math.random()*38,age:0,life:.38+Math.random()*.47})
    }
  }
  function magic(dt){
    c.save()
    c.fillStyle='#ffe3a3'
    for(let i=dust.length-1;i>=0;i--){
      const p=dust[i]
      p.age+=dt
      if(p.age>=p.life){dust.splice(i,1);continue}
      p.x+=p.vx*dt
      p.vy+=155*dt
      p.y+=p.vy*dt
      c.globalAlpha=1-p.age/p.life
      const r=c.globalAlpha*3
      c.drawImage(starGlow,p.x-5,p.y-5,10,10)
      c.fillRect(p.x-r,p.y-.45,2*r,.9)
      c.fillRect(p.x-.45,p.y-r,.9,2*r)
    }
    if(finalTime>0&&finalTime<1.8){
      const p=finalTime/1.8
      for(let i=0;i<108;i++){
        const a=i*2.4,r=s*(1-p)**3
        const x=w*.5+s*.52*((i*.617%1)-.5)+r*Math.cos(a+p)
        const y=h*.35+s*.09*Math.sin(i*14)+r*Math.sin(a+p)
        c.globalAlpha=Math.sin(Math.PI*p)**2
        c.drawImage(starGlow,x-3,y-3,6,6)
      }
    }
    if(note){
      const p=(clock-note.start)/2.1
      if(p>=1)note=null
      else{
        c.globalCompositeOperation='source-over'
        c.globalAlpha=.85*Math.sin(Math.PI*p)**.55
        c.font='500 15px "PingFang SC","Microsoft YaHei",sans-serif'
        c.textAlign='center'
        c.shadowColor='#100c1c'
        c.shadowBlur=4
        const x=note.x+4*Math.sin(4*p)
        for(let i=0;i<note.text.length;i++)c.fillText(note.text[i],x,note.y+i*17-p*38)
      }
    }
    c.restore()
  }
  function touch(x,y){
    if(taps.length>=8)taps.shift()
    taps.push({x,y,age:0})
    let hit,nearest=Math.max(22,s*.038)
    for(const lamp of lamps){
      if(!lamp.visible)continue
      const distance=Math.hypot(x-lamp.x,y-lamp.y)
      if(distance<nearest){nearest=distance;hit=lamp}
    }
    if(hit){
      hit.wish=1
      note={start:clock,x:x<w/2?w*.105:w*.895,y:Math.max(128,y-22),
        text:wishes[Math.floor(Math.random()*wishes.length)]}
    }
    if(act!==4||clock<cooldown)return
    combo.push(clock)
    while(clock-combo[0]>1.4)combo.shift()
    if(combo.length===5){
      combo.length=0
      cooldown=clock+3
      for(let i=-3;i<=3;i++){
        launch(w*(.5+i*.14),h*(.115+i*i*.015),i===0?4:Math.abs(i)%2?2:0,null,true,true)
      }
      return true
    }
  }
  function resize(){
    w=canvas.clientWidth
    h=canvas.clientHeight
    s=Math.min(w,h,900)
    for(const layer of [sky,canvas]){
      const d=Math.min(devicePixelRatio,s<600?3:2)
      layer.width=Math.round(w*d)
      layer.height=Math.round(h*d)
      layer.getContext('2d').setTransform(layer.width/w,0,0,layer.height/h,0,0)
    }
    rim=landscape(sky.getContext('2d'),w,h)
  }
  resize()
  window.addEventListener('resize',resize)
  document.addEventListener('visibilitychange',()=>{last=performance.now()})
  function launch(x,y,type,onBurst,automatic=false,fan=false){
    if(type!==5&&rockets.length>=(fan?21:14))return
    rockets.push({x,y,type,onBurst,automatic,fan,start:fan?w*.5:w*(.35+Math.random()*.3),age:0,time:type===5?.19:.36+.44*(1-y/h)})
    if(!fan||type===4)sound(false)
  }
  function add(x,y,a,v,color,life,split=false,willow=false,fan=false){
    // Keep room for the fan even when the regular shells fill their budget.
    const limit=w<600?(fan?760:460):1600
    if(stars.length>=limit)return
    stars.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),color,life,age:0,split,willow,phase:stars.length})
  }
  function burst({x,y,type,onBurst,automatic,fan}){
    if(!automatic)focus=x/w
    if(type===5){
      flashes.push({x,y,color:'#ffbc58',life:1,bright:true})
      sound(true)
      willow(x,y)
      return
    }
    const palette=palettes[type===0?0:type===2?4:1+Math.floor(Math.random()*4)]
    flashes.push({x,y,color:palette[0],life:1})
    if(!fan||type===4)sound(true)
    onBurst?.()
    let index=0
    bouquet(fan?s*.46:s,type,palette,(...args)=>{
      const i=index++
      if(fan&&type!==4){
        if(i%5)return
      }else if(w<600&&stars.length>290){
        // Keep adjacent inner/outer petals and a share of the splitting stars.
        if(i%4>=2)return
      }
      add(x,y,...args,fan)
    })
  }
  function frame(now){
    requestAnimationFrame(frame)
    if(document.hidden)return
    const dt=Math.max(0,Math.min(.05,(now-last)/1000))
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
    night(c,w,h,clock)
    for(let i=rockets.length-1;i>=0;i--){
      const r=rockets[i],t=Math.min(1,(r.age+=dt)/r.time)
      const path=u=>r.start+(r.x-r.start)*u+Math.sin(u*15+r.x)*s*.009*(1-u)
      const x=path(t),y=r.y+(h-r.y)*(1-t)**1.6
      glow(c,x,y,13,'#ffb352bb')
      add(x,y,1.57+Math.random()-.5,s*.09,'#ffbe69',.32+Math.random()*.36)
      const tail=Math.max(0,t-.16)
      const tx=path(tail),ty=r.y+(h-r.y)*(1-tail)**1.6
      const trail=c.createLinearGradient(x,y,tx,ty)
      trail.addColorStop(0,'#fff5d6')
      trail.addColorStop(1,'#ff993300')
      c.strokeStyle=trail
      c.lineWidth=1.1
      c.beginPath()
      c.moveTo(x,y)
      for(let j=1;j<=5;j++){
        const u=t-(t-tail)*j/5
        c.lineTo(path(u),r.y+(h-r.y)*(1-u)**1.6)
      }
      c.stroke()
      if(t===1){
        burst(r)
        rockets.splice(i,1)
      }
    }
    for(let i=flashes.length-1;i>=0;i--){
      const f=flashes[i]
      illumination(c,w,h,f.x,f.y,f.color,f.life**2,clock,i===flashes.length-1?rim:null)
      if(f.bright){
        c.save()
        c.globalAlpha=f.life*.64
        ripples(c,f.x,h,s*.45,clock*2,'#ffcc74')
        c.restore()
      }
      if((f.life-=dt*(f.bright?.62:1.25))<=0)flashes.splice(i,1)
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
        for(let j=0;j<7;j++)add(x,y,j*.898,s*.087,j%2?p.color:'#fff3cf',.55+Math.random()*.65,false,false,p.willow)
      }
    }
    c.globalAlpha=1
    floatLamps(dt)
    magic(dt)
    if(charge)gather()
  }
  requestAnimationFrame(frame)
  return {holdTime,charge(point){charge=point},supernova,touch,scatter,launch,scene(n){act=n},get focus(){return focus},reset(){
    focus=.5
    leaders.length=0
    note=null
    taps.length=dust.length=combo.length=cooldown=0
    for(const lamp of lamps){
      lamp.lift=lamp.wish=0
      lamp.visible=false
    }
    act=clock=lights=finalTime=stars.length=rockets.length=flashes.length=0
    c.clearRect(0,0,w,h)
  }}
}
