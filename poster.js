function savePoster([year,wish,...lines],focus,wechat,{to,from,msg}){
  const page=document.createElement('canvas')
  page.width=1080
  page.height=1920
  const c=page.getContext('2d')
  const rim=landscape(c,page.width,page.height)
  c.globalCompositeOperation='lighter'
  night(c,1080,1920,.64)
  lake(c,page.width,page.height,8)
  festival(c,1080,1920,8,6)
  const center=566+(focus-.5)*120
  for(const [x,y,size,type,t,index] of [
    [center,325,1040,0,.82,0],[181,439,685,3,.83,3],
    [910,410,740,2,.77,4],[824,136,420,4,.65,1]
  ]){
    illumination(c,1080,1920,x,y,palettes[index][0],.38,t,type===0?rim:null)
    let phase=0
    bouquet(size,type,palettes[index],(a,v,color,life,split,willow)=>{
      const age=type===3&&!split?t*.52:Math.min(t,life)
      const [px,py]=streak(c,x,y,v*Math.cos(a),v*Math.sin(a),color,age,life,size,willow,phase++)
      if(split&&t>life){
        for(let j=0;j<7;j++){
          const angle=j*Math.PI*2/7
          streak(c,px,py,60*Math.cos(angle),60*Math.sin(angle),j%2?color:'#fff3cf',t-life,.9,size,false,j)
        }
      }
    })
    c.globalAlpha=1
  }
  c.globalCompositeOperation='source-over'
  c.textAlign='center'
  c.shadowColor='#ffad5566'
  c.shadowBlur=24
  const gold=c.createLinearGradient(0,620,0,835)
  gold.addColorStop(0,'#e9ad61')
  gold.addColorStop(.45,'#fff3d5')
  gold.addColorStop(1,'#d69847')
  c.fillStyle=gold
  c.font='272px "Times New Roman",serif'
  c.fillText(year,540,818)
  c.save()
  c.translate(858,638)
  c.rotate(.07)
  c.fillStyle='#ad3023'
  c.fillRect(-24,0,48,84)
  c.strokeStyle='#ffae82'
  c.strokeRect(-21,3,42,78)
  c.fillStyle='#fff0cf'
  c.font='bold 32px KaiTi,serif'
  c.fillText('岁',0,35)
  c.fillText('安',0,71)
  c.restore()
  c.fillStyle='#ffebc4'
  c.font='59px SimSun,serif'
  c.fillText([...wish].join('  '),540,947)
  c.shadowColor='#030716'
  c.shadowBlur=14
  c.font='42px "Songti SC",SimSun,serif'
  c.fillStyle='#fff0d5'
  if(msg)lines=msg.match(/.{1,14}/gu)
  const step=to||from?70:88
  const start=1202-(lines.length-1)*step/2
  lines.forEach((line,i)=>c.fillText(msg?line:[...line].join(' '),540,start+i*step,850))
  c.font='36px "Songti SC",SimSun,serif'
  c.fillStyle='#ffda99'
  if(to)c.fillText('致 '+to,540,start-72,720)
  if(from)c.fillText('—— '+from,540,start+lines.length*step,720)
  if(wechat){
    previewPoster(page.toDataURL('image/png'))
    return
  }
  page.toBlob(blob=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob)
    link.download=year+'-跨年之夜.png'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  },'image/png')
}


function previewPoster(src){
  const overlay=document.createElement('div')
  overlay.className='poster'
  overlay.setAttribute('role','dialog')
  overlay.setAttribute('aria-modal','true')
  overlay.setAttribute('aria-label','保存纪念图')
  overlay.innerHTML='<strong>长按图片即可保存到手机相册</strong><img alt="跨年纪念图"><button>关闭</button>'
  overlay.querySelector('img').src=src
  const close=overlay.querySelector('button')
  const previous=document.activeElement
  function dismiss(){
    overlay.remove()
    previous?.focus()
  }
  close.onclick=dismiss
  overlay.onclick=e=>{if(e.target===overlay)dismiss()}
  overlay.onkeydown=e=>{
    if(e.key==='Escape')dismiss()
    if(e.key==='Tab')e.preventDefault()
  }
  document.body.append(overlay)
  close.focus()
}
