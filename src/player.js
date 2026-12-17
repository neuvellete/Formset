function motionPlayer(api,host,id){
  const pick=s=>host.querySelector(s);
  const img=pick('[data-art]'),toggle=pick('[data-play]'),next=pick('[data-step]'),save=pick('[data-save]'),label=pick('[data-status]');
  const series=api.frames(id),delay=8,full=api.encode(series,delay);
  const src=bytes=>{
    let raw="";
    for(let i=0;i<bytes.length;i+=12288)raw+=String.fromCharCode(...bytes.subarray(i,i+12288));
    return "data:image/gif;base64,"+btoa(raw)
  };
  const original=src(full);
  let running=false,start=0,startIdx=0,position=0,ready=false;
  let canvas=null,drawing=null,timer=0;
  function showFrame(){
    clearTimeout(timer);
    if(!canvas||!canvas.isConnected)return;
    track();
    const pixels=series[position],frame=drawing.createImageData(api.W,api.H);
    for(let i=0;i<pixels.length;i++){
       const rgb=api.colors[pixels[i]],k=i*4;
       frame.data[k]=rgb[0];frame.data[k+1]=rgb[1];frame.data[k+2]=rgb[2];frame.data[k+3]=255
    }
    drawing.putImageData(frame,0,0);
    if(running)timer=setTimeout(showFrame,delay*10)
  }
  const reset=()=>{
    if(!canvas)return;
    clearTimeout(timer);canvas.remove();img.hidden=false;canvas=null
  };
  if(typeof img._stop==="function")img._stop();
  img._stop=reset;
  img.onerror=()=>{
    if(canvas)return;
    canvas=document.createElement('canvas');
    canvas.width=api.W;canvas.height=api.H;canvas.style.cssText='display:block;width:100%;height:auto';
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',img.alt);
    img.hidden=true;img.after(canvas);
    drawing=canvas.getContext('2d');ready=true;start=performance.now();showFrame()
  };
  const still=()=>{
    running=false;ready=false;
    img.onload=null;
    if(canvas)showFrame();else img.src=src(api.encode([series[position]],delay));
    toggle.textContent="Play";
    label.textContent="Frame "+(position+1)+" of "+series.length
  };
  const play=()=>{
    running=true;ready=false;startIdx=position;
    img.onload=()=>{ready=true;start=performance.now()};
    if(canvas){ready=true;start=performance.now();showFrame()}else img.src=startIdx===0?original:src(api.encode(series.slice(startIdx).concat(series.slice(0,startIdx)),delay));
    toggle.textContent="Pause";label.textContent="Looping GIF"
  };
  const track=()=>{
    if(running&&ready)position=(startIdx+Math.floor((performance.now()-start)/(delay*10)))%series.length
  };
  img.alt=api.details[id].title+". "+api.details[id].tip;
  toggle.onclick=()=>{if(running){track();still()}else play()};
  next.onclick=()=>{track();position=(position+1)%series.length;still()};
  save.href=original;save.download=api.details[id].title.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".gif";
  if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)still();else play();
}
