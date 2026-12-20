const fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict');
process.chdir(__dirname);
const api=Function(fs.readFileSync('../app/motion.js','utf8')+';return formsetDemos()')();
(async()=>{
 let total=0;
 const app={};
 Function('window',fs.readFileSync('../app/reference.js','utf8'))(app);
 Function('window',fs.readFileSync('../app/calis-drills.js','utf8'))(app);
 for(const group of ['mobility','bodyweight','cardio'])Function('window',fs.readFileSync('../app/'+group+'.js','utf8'))(app);
 const additions=[...app.mobilityMoves,...app.bodyweightMoves,...app.cardioMoves]
 assert.equal(additions.length,36);
 assert.equal(api.catalogue.length+app.extraExercises.length+additions.length,584);
 assert.equal(app.calisDrills.length,16);
 const all=[...api.catalogue,...app.extraExercises,...app.calisDrills,...additions];
 assert.equal(new Set(all.map(d=>d.id)).size,600);
 for(const d of all)api.details[d.id]=d;
 for(const {id:ex,family} of all){
  const expected=api.frames(ex);const name=Buffer.from(api.encode(expected));assert.ok(expected.some(f=>!Buffer.from(f).equals(Buffer.from(expected[0]))),ex+' is static');
  const image=sharp(name,{animated:true}),metadata=await image.metadata();
  assert.deepEqual([metadata.width,metadata.pageHeight,metadata.pages,metadata.loop],[api.W,api.H,expected.length,0]);
  assert(metadata.delay.every(n=>n===80));
  const {data,info}=await image.raw().toBuffer({resolveWithObject:true});
  let i=0;
  for(const f of expected){
    if(family){
      for(let x=0;x<api.W;x++)if(f[x]>1||f[f.length-api.W+x]>1)throw Error('Vertical clipping in '+ex)
      for(let y=0;y<f.length;y+=api.W)if(f[y]>1||f[y+api.W-1]>1)throw Error('Horizontal clipping in '+ex)
    }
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
