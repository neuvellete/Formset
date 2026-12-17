'use strict';
const {app, BrowserWindow, Menu, protocol, session, screen, dialog} = require('electron');
const {readFile} = require('node:fs/promises');
const path = require('node:path');
const files = new Set(require('./assets.json'));

const scheme = 'formset';
const origin = 'formset://app';
const entry = origin + '/index.html';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.otf': 'font/otf',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.webmanifest': 'application/manifest+json'
};
const policy = [
  "default-src 'none'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' data: blob:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'"
].join('; ');

async function asset(req) {
  try {
    const u = new URL(req.url);
    if (u.host !== 'app' || u.username || u.password || req.method !== 'GET') {
      return new Response(null, {status:403});
    }
    const name = decodeURIComponent(u.pathname.slice(1));
    // Only the exact files recorded in the archive at build time are addressable.
    if (files.has(name)) {
      const data = await readFile(path.join(__dirname,'web',name));
      return new Response(data, {headers: {
        'Content-Type': types[path.extname(name).toLowerCase()] || 'application/octet-stream',
        'Content-Security-Policy': policy,
        'X-Content-Type-Options':'nosniff',
        'Cache-Control':'no-store'
      }});
    }
  } catch { /* Treat nonexistent and malformed names alike. */ }
  return new Response(null,{status:404});
}

app.setName('Formset');
app.enableSandbox();
if (process.platform === 'win32') app.setAppUserModelId('app.formset.training');
protocol.registerSchemesAsPrivileged([{scheme,privileges:{
  standard:true,secure:true,supportFetchAPI:true,corsEnabled:true
}}]);

let win;
async function launch(){
  Menu.setApplicationMenu(null);
  const store = session.defaultSession;
  store.protocol.handle(scheme,asset);
  store.setPermissionCheckHandler(()=>false);
  store.setPermissionRequestHandler((_content,_permission,reply)=>reply(false));
  store.webRequest.onBeforeRequest((request, reply) => {
    const local = request.url.startsWith(origin+'/') ||
      request.url.startsWith('data:') || request.url.startsWith('blob:'+origin+'/');
    reply({cancel: !local});
  });
  store.on('will-download',(event,item,owner)=>{
    const source = item.getURL();
    const name = item.getFilename();
    if (!win || owner !== win.webContents || source.length > 2_000_000 ||
        !source.startsWith('data:image/gif;base64,R0lGOD') ||
        !/^[a-z0-9][a-z0-9 _()-]{0,110}\.gif$/i.test(name)) {
      event.preventDefault();
      return;
    }
    item.setSaveDialogOptions({title:'Save exercise demonstration',
      defaultPath:path.join(app.getPath('downloads'),name),
      filters:[{name:'GIF image',extensions:['gif']}]});
  });

  const {width,height} = screen.getPrimaryDisplay().workAreaSize;
  win = new BrowserWindow({
    title:'Formset',width:Math.min(width,1250),height:Math.min(height,880),
    minWidth:380,minHeight:480,show:false,autoHideMenuBar:true,
    backgroundColor:'#141614',icon:path.join(__dirname,'web','icon.png'),
    webPreferences: {
      sandbox:true,contextIsolation:true,nodeIntegration:false,nodeIntegrationInWorker:false,
      webSecurity:true,webviewTag:false,devTools:false,spellcheck:false,
      navigateOnDragDrop:false,allowRunningInsecureContent:false
    }
  });
  const wc=win.webContents;
  wc.setWindowOpenHandler(()=>({action:'deny'}));
  wc.on('will-navigate',e=>e.preventDefault());
  wc.on('will-frame-navigate',e=>e.preventDefault());
  wc.on('will-attach-webview',e=>e.preventDefault());
  wc.on('before-input-event',(event,input)=>{
    if(input.type!=='keyDown' || !input.control || input.alt) return;
    const key=input.key;
    if (['+','=','-','0'].includes(key)) {
      event.preventDefault();
      const v=wc.getZoomLevel()+(key==='-'?-1:1);
      wc.setZoomLevel(key==='0'?0:Math.max(-3,Math.min(4,v)));
    }
  });
  win.once('closed',()=>{win=null});
  await win.loadURL(entry);
  win?.show();
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance',()=>{
    if(win?.isMinimized()) win.restore();
    win?.focus();
  });
  app.on('window-all-closed',()=>app.quit());
  app.whenReady().then(launch).catch(()=>{
    dialog.showErrorBox('Formset could not start','Please extract the whole ZIP into a new folder and open Formset.exe there.');
    app.quit();
  });
}
