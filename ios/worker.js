// build.cjs fills the cache key and the exact set of Formset 1.3.0 assets.
const scope = self.registration.scope
const prefix = 'formset-offline:' + scope + ':'
const version = prefix + '__BUILD_ID__'
const hashes = __HASHES__
const files = new Map(Object.entries(hashes).map(([name,hash])=>[new URL(name,scope).href,hash]))
async function install() {
  const cache = await caches.open(version)
  try {
    const queue = [...files]
    async function download() {
      while(queue.length) {
        const [url,expected] = queue.pop()
        const response = await fetch(url,{cache:'no-store',credentials:'same-origin',redirect:'error'})
        if(!response.ok)throw Error('Missing app file')
        const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()))
        if([...digest].map(n=>n.toString(16).padStart(2,'0')).join('')!==expected)
          throw Error('Inconsistent app version')
        await cache.put(url,response)
      }
    }
    await Promise.all(Array.from({length:5},download))
  } catch(error) {
    await caches.delete(version)
    throw error
  }
}
self.addEventListener('install',event=>event.waitUntil(install()))
// Keep the version used by an active workout until its windows close.
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const url = new URL(event.request.url)
  url.search = ''
  url.hash = ''
  const key = url.href===new URL('index.html',scope).href ? scope : url.href
  if(!files.has(key))return
  event.respondWith((async()=>{
    const cache = await caches.open(version)
    const response = await cache.match(key)
    if(response)return response
    return fetch(event.request)
  })())
})
