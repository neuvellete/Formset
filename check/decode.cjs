const fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict');
process.chdir(__dirname);
const api=Function(fs.readFileSync('../app/motion.js','utf8')+';return formsetDemos()')();
(async()=>{
 let total=0;
 for(const {id:ex} of api.catalogue){
  const expected=api.frames(ex);const name=Buffer.from(api.encode(expected));assert.ok(expected.some(f=>!Buffer.from(f).equals(Buffer.from(expected[0]))),ex+' is static');
  const image=sharp(name,{animated:true}),metadata=await image.metadata();
  assert.deepEqual([metadata.width,metadata.pageHeight,metadata.pages,metadata.loop],[api.W,api.H,expected.length,0]);
  assert(metadata.delay.every(n=>n===80));
  const {data,info}=await image.raw().toBuffer({resolveWithObject:true});
  let i=0;
  for(const f of expected){
    for(const p of f){
      const color=api.colors[p];
      if(data[i]!==color[0]||data[i+1]!==color[1]||data[i+2]!==color[2]||(info.channels===4&&data[i+3]!==255))throw Error(ex+' pixel '+i);
      i+=info.channels;
    }
  }
  total+=expected.length;
  console.log(ex,metadata.pages,'frames',metadata.delay[0]+'ms, infinite loop, all pixels matched');
 }
 console.log(total,'frames tested');
})()
