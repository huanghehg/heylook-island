// From the self-contained storyboard, print three wordless cards per sheet.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs')
const output=path.resolve(__dirname,'../../output')
async function exportBook(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const p=await browser.newPage({offline:true})
    await p.goto(pathToFileURL(path.join(output,'leaf-rainwalk.html')).href)
    await p.locator('nav button').first().waitFor()
    const {cards,preview}=await p.evaluate(()=>{
      const cover=document.createElement('canvas')
      cover.width=1812;cover.height=918
      const ctx=cover.getContext('2d')
      ctx.fillStyle='#faf6eb'
      ctx.fillRect(0,0,1812,918)
      const panels=[[2,0,0,900],[5,912,0,900],[6,0,552,596],[10,608,552,596],[13,1216,552,596]]
      const cards=scenes.map((s,i)=>s.beats.map((_,j)=>{
        turn(i*3+j)
        const panel=panels.find(([frame])=>frame===index)
        if(panel){
          const [,x,y,w]=panel,h=Math.round(w*.6)
          ctx.save()
          ctx.beginPath();ctx.roundRect(x,y,w,h,18);ctx.clip()
          ctx.drawImage($('picture'),x,y,w,h)
          ctx.restore()
        }
        return $('picture').toDataURL('image/jpeg',.94)
      }))
      return {cards,preview:cover.toDataURL('image/jpeg',.92)}
    })
    fs.writeFileSync(path.join(output,'leaf-rainwalk.jpg'),Buffer.from(preview.split(',')[1],'base64'))
    await p.setContent(`<!doctype html><meta charset="utf-8">
      <title>树叶怎么长脚了？ · 看呀岛无字图卡</title>
      <style>
        @page{size:A4;margin:0}
        body{margin:0}
        section{height:296mm;display:grid;place-content:center;break-after:page}
        section:last-child{break-after:auto}
        div{padding:3.5mm;border:0.22mm dashed #aeb3a3}
        div+div{border-top:0}
        img{display:block;width:140mm;height:84mm;border-radius:3mm}
      </style>`+cards.map(frames=>'<section>'+frames.map(src=>'<div><img src="'+src+'"></div>').join('')+'</section>').join(''))
    await p.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())))
    fs.mkdirSync(path.join(output,'pdf'),{recursive:true})
    await p.pdf({path:path.join(output,'pdf/leaf-rainwalk.pdf'),preferCSSPageSize:true,printBackground:true})
  }finally{await browser.close()}
}
exportBook().catch(error=>{console.error(error);process.exitCode=1})
