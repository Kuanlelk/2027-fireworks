function savePoster(sky,sparks,[year,wish,...lines],focus){
  const page=document.createElement('canvas')
  page.width=1080
  page.height=1920
  const c=page.getContext('2d')
  const width=sky.height*page.width/page.height
  // 横屏按最近一次手动燃放的位置取景，窄竖屏按等比裁切铺满，避免两侧出现画布接缝。
  const narrow=width>sky.width
  const sw=narrow ? sky.width : width
  const sh=narrow ? sky.width*page.height/page.width : sky.height
  const sx=narrow ? 0 : Math.max(0,Math.min(sky.width-width,sky.width*focus-width/2))
  const sy=narrow ? (sky.height-sh)*.6 : 0
  for(const layer of [sky,sparks]){
    c.drawImage(layer,sx,sy,sw,sh,0,0,page.width,page.height)
  }
  c.textAlign='center'
  c.shadowColor='#ffad55aa'
  c.shadowBlur=28
  const gold=c.createLinearGradient(0,600,0,880)
  gold.addColorStop(0,'#e9ad61')
  gold.addColorStop(.45,'#fff3d5')
  gold.addColorStop(1,'#d69847')
  c.fillStyle=gold
  c.font='318px "Times New Roman",serif'
  c.fillText(year,540,860)
  c.fillStyle='#ffebc4'
  c.font='55px SimSun,serif'
  c.fillText([...wish].join(' '),540,995)
  c.shadowColor='#030716'
  c.shadowBlur=14
  c.font='42px "Songti SC",SimSun,serif'
  c.fillStyle='#fff0d5'
  lines.forEach((line,i)=>c.fillText([...line].join(' '),540,1120+i*82))
  page.toBlob(blob=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob)
    link.download=year+'-跨年之夜.png'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  },'image/png')
}

