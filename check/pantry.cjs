// Check the offline food picker data without a network request or a real profile.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const win={}
Function('window',fs.readFileSync(path.join(__dirname,'../app/pantry.js'),'utf8'))(win)
const foods=win.formsetPantry
assert.ok(Array.isArray(foods)&&foods.length>=200)
for(const key of ['id','name','fdc'])assert.equal(new Set(foods.map(f=>f[key])).size,foods.length,key)
const types=['plant','dairy','egg','fish','meat']
const vitamins=['A','B1','B2','B3','B5','B6','B9','B12','C','D','E','K']
for(const f of foods){
 assert.match(f.id,/^[a-z][A-Za-z0-9]*$/)
 assert.ok(Number.isSafeInteger(f.fdc)&&f.fdc>0)
 for(const k of ['name','aliases','portion']){
  assert.equal(typeof f[k],'string')
  assert.ok(f[k].trim().length>0)
 }
 assert.ok(types.includes(f.type))
 assert.equal(typeof f.budget,'boolean')
 assert.ok(Number.isFinite(f.grams)&&f.grams>0&&f.grams<=500)
 assert.ok(Number.isFinite(f.kcal)&&f.kcal>=0&&f.kcal<=900)
 for(const k of ['protein','carbs','fat','fiber'])assert.ok(Number.isFinite(f[k])&&f[k]>=0&&f[k]<=100,f.id)
 assert.ok(f.protein+f.carbs+f.fat<=100.1&&f.fiber<=f.carbs,f.id)
 assert.ok(Array.isArray(f.vitamins)&&f.vitamins.length<=4)
 assert.equal(f.vitamins.length,new Set(f.vitamins).size)
}
const byId=Object.fromEntries(foods.map(f=>[f.id,f]))
assert.deepEqual(new Set(foods.flatMap(f=>f.vitamins)),new Set(vitamins))
assert.deepEqual(new Set(foods.map(f=>f.type)),new Set(types))
for(const id of ['rice','roti','chickpeas','lentils','moong','soyChunks','sambar','dosa','idli','banana','peanuts','guava']){
 assert.equal(byId[id].type,'plant',id)
 assert.ok(byId[id].budget,id)
}
for(const id of ['curd','paneer','ghee','dal','vegBiryani'])assert.equal(byId[id].type,'dairy',id)
for(const [id,tag] of [['egg','B12'],['guava','C'],['lentils','B9'],['palak','K'],['carrot','A']]){
 assert.ok(byId[id].vitamins.includes(tag),id)
}
const sample=(id,key,grams)=>byId[id][key]*grams/100
assert.equal(sample('rice','kcal',150),195)
assert.equal(sample('egg','protein',50),6.29)
assert.equal(sample('lentils','fiber',100),7.9)
assert.equal(sample('chicken','protein',100),31.02)
assert.equal(sample('banana','carbs',100),22.84)
assert.equal(byId.idli.fdc,2343829)
assert.equal(byId.idli.kcal,128)
assert.equal(byId.dosa.fdc,2343830)
assert.equal(byId.dosa.kcal,210)
assert.match(byId.roti.aliases,/chapati/)
assert.match(byId.curd.aliases,/dahi/)
console.log(foods.length,'foods,',foods.filter(f=>f.budget).length,'budget choices,',vitamins.length,'vitamin tags and portion checks passed.')
