'use strict'
const fs = require('node:fs/promises')
const path = require('node:path')
const sharp = require('sharp')
const assert = require('node:assert/strict')

// Reuse the app's mathematical figure at print scale for a clean silhouette.
async function renderPose(base) {
  const motion=(await fs.readFile(path.join(base,'app','motion.js'),'utf8')).split('function motionPlayer')[0]
  const source=motion.replace('W=384,H=304','W=1920,H=1520').replace('scale=flat?', 'scale=5*(flat?').replace('1.37:1.49, ox=', '1.37:1.49), ox=')
  assert(source.includes('1.37:1.49), ox='),'Motion renderer changed. Check scale conversion.')
  const demo=Function(source+'; return formsetDemos()')()
  const {W,H}=demo
  const pose=demo.frame('dbLunge',0.5)
  const palette=demo.colors.slice()
  palette[2]=[25,26,24]
  palette[3]=[52,58,50]
  palette[4]=[93,105,99]
  palette[5]=[187,197,190]
  palette[7]=[195,255,84]
  const rgba=Buffer.alloc(W*H*4)
  for(let i=0; i<pose.length; ++i){
    const c=pose[i]
    if(c<2) continue
    rgba.set(palette[c],4*i)
    rgba[4*i+3]=255
  }
  const alpha=await sharp(rgba,{raw:{width:W,height:H,channels:4}}).trim({threshold:1}).png().toBuffer()
  return 'data:image/png;base64,'+alpha.toString('base64')
}
async function composeFeature(browser,base) {
  const art=await renderPose(base)
  const title=(await fs.readFile(path.join(base,'app','title.woff2'))).toString('base64')
  const p=await browser.newPage({viewport:{width:1024,height:500},deviceScaleFactor:2})
  await p.setContent(`<!doctype html>
  <style>
  @font-face{font-family:Title;src:url('data:font/woff2;base64,${title}');font-weight:800;font-style:italic}
  *{box-sizing:border-box;margin:0}
  body{background:#101110;color:#fafbf8;overflow:hidden;position:relative;width:1024px;height:500px}
  .copy{position:absolute;top:111px;left:105px;z-index:1}
  .brand{display:flex;gap:9px;align-items:center;font:italic 800 39px/1 Title;letter-spacing:-1px;margin:0 0 36px 4px}
  h1{font:italic 800 99px/.9 Title;letter-spacing:-2.4px}
  .brand svg{width:38px;height:32px}
  h1 em{color:#c3ff54}
  .athlete{position:absolute;left:741px;transform:translateX(-50%);height:335px;bottom:78px}
  </style>
  <svg width="1024" height="500" viewBox="0 0 1024 500">
    <defs>
      <linearGradient id="stripe" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#b1d477" stop-opacity=".17"/><stop offset="1" stop-color="#181915" stop-opacity=".3"/>
      </linearGradient>
      <radialGradient id="spot" cx=".45" cy=".1" r=".95">
        <stop stop-color="#60734f"/><stop offset="1" stop-color="#2d352a"/>
      </radialGradient>
      <radialGradient id="glow">
        <stop stop-color="#495937" stop-opacity=".6"/><stop offset="1" stop-color="#495937" stop-opacity="0"/>
      </radialGradient>
      <pattern id="texture" width="13" height="13" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="1" fill="#d8ff93" opacity=".25"/>
      </pattern>
    </defs>
    <ellipse cx="754" cy="240" rx="525" ry="450" fill="url(#glow)"/>
    <g transform="skewX(-22)">
      <rect width="22" height="500" x="677" fill="url(#stripe)" opacity=".75"/>
      <rect width="210" height="500" x="718" fill="url(#stripe)"/>
      <rect width="86" height="500" x="946" fill="url(#stripe)" opacity=".45"/>
      <rect width="93" height="500" x="1062" fill="url(#texture)" opacity=".75"/>
    </g>
    <circle cx="742" cy="249" r="191" fill="none" stroke="#9abe6a" stroke-opacity=".48"/>
    <circle cx="742" cy="249" r="170" fill="url(#spot)"/>
    <circle cx="742" cy="249" r="191" fill="none" stroke="#c3ff54" stroke-dasharray="136 1064" stroke-width="4" transform="rotate(-62,742,249)"/>
    <path d="M554 283a191 191 0 0 0 136 150" fill="none" stroke="#c3ff54" stroke-width="4"/>
    <g fill="#c3ff54" transform="translate(566 111) skewX(-22)">
      <rect width="8" height="26"/><rect x="13" width="8" height="26" opacity=".65"/><rect x="26" width="8" height="26" opacity=".4"/>
    </g>
    <ellipse cx="742" cy="423" rx="157" ry="6" fill="#000" opacity=".7"/>
  </svg>
  <div class="copy">
    <span class="brand"><svg viewBox="0 0 350 285"><path fill="#c3ff54" d="M121 0H347L316 75H170L83 285H0Z M193 105H302L271 180H162Z"/></svg>Formset</span>
    <h1>TRAIN ON<br><em>YOUR TERMS.</em></h1>
  </div>
  <img class="athlete" src="${art}" alt="">`)
  await p.evaluate(async()=>{await document.fonts.ready;await document.querySelector('.athlete').decode()})
  const pixels=await p.screenshot({type:'png'})
  await p.close()
  return sharp(pixels).resize(1024,500).png().toBuffer()
}
module.exports={composeFeature}
