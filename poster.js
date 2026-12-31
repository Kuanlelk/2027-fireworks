function savePoster([year,wish,...lines],focus){
  const page=document.createElement('canvas')
  page.width=1080
  page.height=1920
  const c=page.getContext('2d')
  landscape(c,page.width,page.height)
  c.globalCompositeOperation='lighter'
  lake(c,page.width,page.height,8)
  festival(c,1080,1920,8,6)
  const center=566+(focus-.5)*120
  for(const [x,y,size,type,t,index] of [
    [center,325,1040,0,.82,0],[170,490,680,1,.62,3],
    [910,410,740,2,.77,4],[810,124,420,1,.53,1]
  ]){
    illumination(c,1080,1920,x,y,palettes[index][0],.58,t)
    let phase=0
    bouquet(size,type,palettes[index],(a,v,color,life,split,willow)=>{
      streak(c,x,y,v*Math.cos(a),v*Math.sin(a),color,t,life,size,willow,phase++)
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
  lines.forEach((line,i)=>c.fillText([...line].join(' '),540,1070+i*88))
  page.toBlob(blob=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob)
    link.download=year+'-跨年之夜.png'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  },'image/png')
}

