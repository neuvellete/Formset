const fs = require("fs")
const read = n=>fs.readFileSync("src/"+n,'utf8').trim()
const tryRead = n=>fs.existsSync("src/"+n)?read(n):""
let base=read('base.js')
const legs=tryRead("legs-cat.txt").split('\n'),arms=tryRead("arms-cat.txt").split('\n')
const hasLegs=legs.length===12&&tryRead("legs-motion.js"),hasArms=arms.length===12&&tryRead("arms-motion.js")
if(hasLegs)base=base.replace('#Legs and hips\n','#Legs and hips\n'+legs.slice(0,6).join('\n')+'\n').replace('#Push and core\n','#Push and core\n'+legs.slice(6).join('\n')+'\n').replace("const floorwork=[","const floorwork=['donkeyKick','crunch','heelTap','flutterKick','legRaise','reverseCrunch','kneePush',")
if(hasArms)base=base.replace('#Arms, shoulders and back\n','#Arms, shoulders and back\n'+arms.slice(0,6).join('\n')+'\n').replace('#Warm-up and cardio\n','#Warm-up and cardio\n'+arms.slice(6).join('\n')+'\n')
const gear=read("gear-cat.txt").split('\n')
if(gear.length!==20)throw Error("Gear catalogue incomplete")
const groups={'Legs and hips':[0,4,5,6,7,9,12,16],'Push and core':[10,17],'Arms, shoulders and back':[1,2,3,8,11,13,14,15],'Gym machines':[18,19]}
for (const [category,indices] of Object.entries(groups)){
 const header='#'+category+'\n'
 base=base.replace(header,header+indices.map(i=>gear[i]).join('\n')+'\n')
}
base=base.replace('else{throw Error("No poses for "+id)}', (hasLegs||'')+'\n'+(hasArms||'')+'\n'+read('gear-motion.js')+'\nelse{throw Error("No poses for "+id)}')
const branches=['press','pull','legs','core','flex','skill','invert','mobility','bodyweight','cardio'].map(f=>
 'if(d.family==='+JSON.stringify(f)+'){\n'+read('poses-'+f+'.js')+'\n}').join(' else ')
base=base.replace('/* GUIDE_POSES */',()=>branches+' else {throw Error("Unknown exercise family "+d.family)}')
const out=base+'\n'+read("player.js")
const api=Function(out+";return formsetDemos()")()
const thumbs={}
const data={}
Function('window',fs.readFileSync('app/reference.js','utf8'))(data)
Function('window',fs.readFileSync('app/calis-drills.js','utf8'))(data)
for(const group of ['mobility','bodyweight','cardio'])Function('window',fs.readFileSync('app/'+group+'.js','utf8'))(data)
const guides=[...data.extraExercises,...data.calisDrills,...data.mobilityMoves,...data.bodyweightMoves,...data.cardioMoves]
for(const d of guides)api.details[d.id]=d
for (let {id} of [...api.catalogue,...guides]){
 const t='kbCarry birdDog deadBug skaterStep march highKnees stepJack crossKnee sideReach mountainClimber lateralLunge fastFeet'.split(' ').includes(id)?.25:.44
 thumbs[id]='data:image/gif;base64,'+Buffer.from(api.encode([api.frame(id,t)])).toString("base64")
}
fs.writeFileSync("app/motion.js",out+'\nconst thumbnails = '+JSON.stringify(thumbs)+';\n')
console.log(Object.keys(thumbs).length,'exercises')
const icons={}
for(const name of 'heart heart-pulse play pause chevron-right chevron-left chevron-down arrow-left arrow-right arrow-up-right x circle-help calendar-days calendar-check clock-3 timer dumbbell flame target activity wind book-open user-round home chart-no-axes-column check circle-check skip-forward accessibility search bookmark star zap check-check list-filter list-video repeat-2 weight ruler cake lock-keyhole circle-play refresh-ccw settings-2 info trending-up footprints trophy medal menu stretch-horizontal shield-check download check-circle-2 minus plus rotate-ccw step-forward biceps-flexed bike person-standing waves layers list-checks sliders-horizontal maximize-2 expand history trash-2 move-right notebook-text utensils salad apple beef carrot soup sparkles send bot leaf wheat egg-fried sun moon coffee fish book-text circle-dot cooking-pot scale cherry milk banana gauge'.split(' ')){
 const f='fonts/node_modules/lucide-static/icons/'+name+'.svg'
 if(fs.existsSync(f))icons[name]=fs.readFileSync(f,'utf8').slice(fs.readFileSync(f,'utf8').indexOf('<svg')).replace('<svg','<svg aria-hidden="true"')
 else console.log('missing',name)
}
fs.writeFileSync("app/icons.js","const icons="+JSON.stringify(icons))
