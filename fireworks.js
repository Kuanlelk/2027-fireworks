function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g
  c.fillRect(x-r,y-r,r*2,r*2)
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
      c.lineTo(x,horizon-h*height+noise)
    }
    c.lineTo(w,horizon)
    c.fill()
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

function fireworks(sky,canvas,sound){
  const c=canvas.getContext('2d')
  let focus=.5,w,h,scale,particles=[],flashes=[],rockets=[],last=performance.now()
  const rand=Math.random, colors=['#ffbf65','#fff1cd','#ff9445','#a9daff']
  function resize(){
    w=canvas.clientWidth
    h=canvas.clientHeight
    scale=Math.min(w,h,900)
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
  function launch(x,y,type,onBurst,automatic=false){
    if(rockets.length>=14)return
    rockets.push({x,y,type,onBurst,automatic,start:w*(.35+rand()*.3),age:0,time:.36+.44*(1-y/h)})
    sound(false)
  }
  function particle(x,y,a,v,color,life,split=false){
    if(particles.length>=2200)return
    particles.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),color,life,left:life,split})
  }
  function burst({x,y,type,onBurst,automatic}){
    if(!automatic)focus=x/w
    flashes.push({x,y,life:1})
    sound(true)
    onBurst?.()
    const n=[155,128,52,76][type]
    for(let i=0;i<n;i++){
      let a=i*2*Math.PI/n,v=scale*(.14+rand()*.36),life=1.2+rand(),color=colors[0]
      if(type===1){
        v=scale*(i%2?.31:.48)
        color=colors[i%2]
      }else if(type===2){
        color=colors[i%2?3:1]
        life=.45+rand()*.4
      }else if(type===3){
        a=-1.25+(rand()-.5)*1.45
        v*=1.35
        color=colors[i%2?2:1]
      }else life+=.65
      particle(x,y,a,v,color,life,type===2)
    }
  }
  function line(x,y,u,v,color,width){
    c.strokeStyle=color
    c.lineWidth=width
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(u,v)
    c.stroke()
  }
  function frame(now){
    const dt=Math.min(.05,(now-last)/1000)
    last=now
    c.clearRect(0,0,w,h)
    c.globalCompositeOperation='lighter'
    for(let i=0;i<45;i++){
      c.globalAlpha=.38+.36*Math.sin(i+now*.0016)
      glow(c,(i*137.51)%w,(i*97.13)%(h*.72),2,'#fff3d7')
    }
    c.globalAlpha=1
    rockets=rockets.filter(r=>{
      const t=Math.min(1,(r.age+=dt)/r.time)
      const x=r.start+(r.x-r.start)*t,y=r.y+(h-r.y)*(1-t)**1.6
      glow(c,x,y,13,'#ffb352bb')
      particle(x,y,1.57,scale*.075,colors[0],.4)
      line(x,y,x-(r.x-r.start)*.035,y+4+(h-y)*.05,colors[1],2)
      if(t===1)burst(r)
      return t<1
    })
    flashes=flashes.filter(f=>{
      c.globalAlpha=f.life
      glow(c,f.x,f.y,scale*.5,'#ffa65548')
      glow(c,f.x,f.y,scale*.11,'#fff1c5')
      return (f.life-=dt*2)>0
    })
    const drag=Math.exp(-1.12*dt)
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i]
      if((p.left-=dt)<=0){
        particles[i]=particles[particles.length-1]
        particles.pop()
        if(p.split)for(let j=0;j<9;j++)particle(p.x,p.y,j*.7,scale*.09,colors[j%2?1:3],.6+rand())
        continue
      }
      p.vx*=drag
      p.vy=p.vy*drag+scale*.22*dt
      p.x+=p.vx*dt
      p.y+=p.vy*dt
      const fade=p.left/p.life
      c.globalAlpha=fade*.12
      line(p.x,p.y,p.x-p.vx*.24,p.y-p.vy*.24+scale*.006,p.color,1)
      c.globalAlpha=fade*.32
      line(p.x,p.y,p.x-p.vx*.15,p.y-p.vy*.15,p.color,2)
      c.globalAlpha=Math.sqrt(fade)*(.55+rand()*.45)
      line(p.x,p.y,p.x-p.vx*.04,p.y-p.vy*.04,p.color,1.25)
      c.fillStyle=p.color
      c.fillRect(p.x-.9,p.y-.9,1.8,1.8)
    }
    c.globalAlpha=1
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return {launch,get focus(){return focus},reset(){focus=.5;particles=[];rockets=[];flashes=[]}}
}

