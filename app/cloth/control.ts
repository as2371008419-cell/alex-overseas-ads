import {Cloth} from './silk'
import {renderer} from './draw'

// Keep drawing work out of React and sleep completely once the cloth settles.
export function mountFabric(host:HTMLElement,ready:()=>void){
  const create=()=>{
    const c=document.createElement('canvas')
    c.setAttribute('aria-hidden','true')
    return c
  }
  const make=(software:boolean)=>{
    const canvas=create(), painter=renderer(canvas,software)
    return {canvas,painter}
  }
  let drawing:ReturnType<typeof make>
  try{drawing=make(false)}catch{drawing=make(true)}
  const events=new AbortController()
  const options={signal:events.signal,passive:true}
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  const area=host.parentElement!
  let fabric:Cloth
  let frame=0,resizeFrame=0,visible=false,wasReady=false
  let time=reduced.matches?3:0,previous=0,debt=0
  let pending:{x:number,y:number}|null=null
  let moving=false
  function suspend(){
    if(frame)cancelAnimationFrame(frame)
    frame=0;previous=0
  }
  function wake(){
    if(frame||!visible||document.hidden||!fabric)return
    frame=requestAnimationFrame(tick)
  }
  function tick(stamp:number){
    frame=0
    const dt=previous?Math.max(0,Math.min(.05,(stamp-previous)*.001)):1/60
    previous=stamp
    time+=dt
    if(moving){
      debt+=dt
      while(debt>=1/90){
        moving=fabric.step()
        debt-=1/90
      }
      if(!moving)fabric.settle()
    }
    if(pending){
      fabric.lift(pending.x,pending.y)
      pending=null;moving=true
    }
    fabric.shade(time)
    drawing.painter.paint(fabric)
    if(!wasReady){wasReady=true;ready()}
    if(moving||time<2.56)wake()
    else previous=0
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(drawing.painter.limit/(w*h)))
    const width=Math.round(dpr*w),height=Math.round(dpr*h)
    if(fabric?.width===w&&fabric.height===h&&drawing.canvas.width===width&&drawing.canvas.height===height)return
    fabric=new Cloth(w,h)
    drawing.canvas.width=width;drawing.canvas.height=height
    pending=null;moving=false;wake()
  }
  function touch(event:PointerEvent){
    if(!fabric||!event.isPrimary||reduced.matches||!visible)return
    const box=host.getBoundingClientRect()
    const x=event.clientX-box.left,y=event.clientY-box.top
    if(event.type==='pointerdown'){
      pending=null;fabric.lift(x,y,true);moving=true
    }else pending={x,y}
    wake()
  }
  function leave(){fabric?.release();pending=null}
  function reset(){
    time=3;moving=false;pending=null;fabric?.settle()
    wake()
  }
  function recover(event:Event){
    event.preventDefault()
    suspend()
    drawing.painter.dispose()
    drawing=make(true)
    host.replaceChildren(drawing.canvas)
    resize();wake()
  }
  drawing.canvas.addEventListener('webglcontextlost',recover,{signal:events.signal})
  host.appendChild(drawing.canvas)
  const io=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    if(visible)wake()
    else{suspend();leave()}
  })
  // Keep intrinsic canvas size changes out of the layout notification.
  const ro=new ResizeObserver(()=>{
    if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize()})
  })
  io.observe(host);ro.observe(host)
  area.addEventListener('pointermove',touch,options)
  area.addEventListener('pointerdown',touch,options)
  area.addEventListener('pointercancel',leave,options)
  area.addEventListener('pointerleave',leave,options)
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake(),options)
  reduced.addEventListener('change',reset,options)
  resize()
  return {
    replay(){
      if(reduced.matches)return
      reset();time=0;previous=0
    },
    dispose(){
      events.abort();suspend();cancelAnimationFrame(resizeFrame);io.disconnect();ro.disconnect()
      drawing.painter.dispose();drawing.canvas.remove()
    }
  }
}
