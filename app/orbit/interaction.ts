import {draw,clamp} from './draw'
import {frame, cancelFrame} from 'motion'

export const places=[
  {name:'亚太',lng:105,lat:22},
  {name:'北美',lng:-96,lat:30},
  {name:'欧洲',lng:14,lat:39}
]
const rad=Math.PI/180
const wrap=(x:number)=>Math.atan2(Math.sin(x),Math.cos(x))
const tween=(t:number)=>Math.exp(-t*5.6)*(Math.cos(t*6.9)+.81*Math.sin(t*6.9))

// All animation, inertia and pointer follow share a single clock. Sleep outside the viewport.
export function mountOrbit(canvas:HTMLCanvasElement,onReady:()=>void,onManual:()=>void,initial:number){
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const host=canvas.closest('section')!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let mode=initial,lon=places[mode].lng*rad,lat=places[mode].lat*rad
  let move:{lonStart:number,latStart:number,delta:number,toLat:number,age:number}|null=null
  let velocity=0,drag:number|null=null,lastX=0,lastY=0,lastT=0,travel=0
  let x=0,y=0,vx=0,vy=0,offsetX=0,offsetY=0,base=0
  let playing=true,clock=0,entry=reduced.matches?2:0,progress=0
  let inView=false,active=false,shown=false,paintedAt=0,last=0
  let width=1,height=1,scrollTarget=0,downY=0
  function request(){
    if(!inView||document.hidden||active)return
    active=true;frame.render(run,true)
  }
  function stop(){cancelFrame(run);active=false;last=0}
  function scroll(){
    if(!inView)return
    scrollTarget=clamp(-host.getBoundingClientRect().top/Math.max(host.clientHeight,1))
    if(!reduced.matches && playing)request()
  }
  function resize(){
    const rect=canvas.getBoundingClientRect()
    width=rect.width;height=rect.height
    const scale=Math.min(devicePixelRatio||1,width<600?2:1.7,1720/width)
    const w=Math.round(scale*width),h=Math.round(scale*height)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;paintedAt=0}
    scroll();request()
  }
  function run({timestamp:now}:{timestamp:number}){
    if(!active)return
    const live=playing&&!reduced.matches
    const busy=!!move||!!drag||entry<2||Math.abs(velocity)>.08||Math.abs(scrollTarget-progress)>.005||Math.abs(offsetX-x)+Math.abs(offsetY-y)>.02
    if(live && !busy && now-paintedAt<31)return
    const dt=last?clamp((now-last)*.001,0,.045):1/60
    last=paintedAt=now
    if(live){
      clock+=dt;entry=Math.min(2,entry+dt)
      const k=Math.min(dt,.032)
      vx+=(115*(offsetX-x)-18*vx)*k;vy+=(115*(offsetY-y)-18*vy)*k
      x+=vx*k;y+=vy*k
      progress+=(scrollTarget-progress)*(1-Math.exp(-12*dt))
      if(move){
        move.age+=dt
        const ease=1-tween(move.age)
        lat=move.latStart+(move.toLat-move.latStart)*ease
        lon=move.lonStart+move.delta*ease
        if(move.age>1.45){lat=move.toLat;lon=move.lonStart+move.delta;move=null}
      }else if(drag===null){
        lon=wrap(lon+velocity*dt)
        velocity*=Math.exp(-4.3*dt)
      }
    }
    const i=entry/2,tilt=clamp(x,-1,1),kick=1-i
    const angle=lon+(mode===1?-1:1)*kick**4*2.35+tilt*.10+progress*.83+Math.sin(clock*.37)*.067
    const vertical=lat+y*.064+Math.sin(clock*.55)*.014
    draw(ctx!,canvas.width,canvas.height,{intro:i,longitude:angle,latitude:vertical,clock,mode,scroll:progress,tiltX:tilt,tiltY:clamp(y,-1,1),rapid:clamp(Math.abs(velocity)*.18)})
    const value=Math.round(wrap(lon)/rad)
    if(String(value)!==canvas.getAttribute('aria-valuenow')){
      canvas.setAttribute('aria-valuenow',String(value))
      canvas.setAttribute('aria-valuetext',(value<0?'西经':'东经')+Math.abs(value)+' 度')
    }
    if(!shown){shown=true;onReady()}
    if(!live)stop()
  }
  function aim(e:PointerEvent){
    if(e.pointerType!=='mouse'||!playing||reduced.matches||drag!==null||!inView)return
    const box=canvas.getBoundingClientRect()
    offsetX=clamp(2*(e.clientX-box.left)/box.width-1,-1,1)
    offsetY=clamp(2*(e.clientY-box.top)/box.height-1,-1,1)
    request()
  }
  function neutral(){offsetX=offsetY=0}
  function down(e:PointerEvent){
    if(!e.isPrimary||e.button!==0||drag!==null)return
    drag=e.pointerId;lastX=e.clientX;lastY=downY=e.clientY;lastT=e.timeStamp;travel=0
    base=lat;move=null;velocity=0;entry=2
    canvas.setPointerCapture(e.pointerId);neutral()
    canvas.dataset.grabbing='true'
    request()
  }
  function slide(e:PointerEvent){
    if(drag!==e.pointerId)return
    const dx=e.clientX-lastX,dy=e.clientY-lastY
    const speed=5.4/Math.max(width,260)
    travel+=Math.abs(dx)+Math.abs(dy)
    if(travel>3)onManual()
    lon=wrap(lon-dx*speed)
    if(e.pointerType!=='touch')lat=clamp(base+(e.clientY-downY)*speed,-1.08,1.08)
    const thrown=-dx*speed/Math.max(.008,(e.timeStamp-lastT)/1000)
    velocity=clamp(.34*velocity+.66*thrown,-6,6)
    lastX=e.clientX;lastY=e.clientY;lastT=e.timeStamp
    request()
  }
  function release(e:PointerEvent){
    if(drag!==e.pointerId)return
    drag=null;delete canvas.dataset.grabbing
    if(e.type!=='pointerup'||e.timeStamp-lastT>90||!playing||reduced.matches)velocity=0
    if(travel<3&&e.type==='pointerup'){
      if(playing&&!reduced.matches)velocity=3.7
      else lon=wrap(lon+30*rad)
      onManual()
    }
    request()
  }
  function next(modeIndex:number,replay:boolean){
    onRelease()
    mode=modeIndex
    const dest=places[mode],a=dest.lng*rad,b=dest.lat*rad
    if(!replay && !reduced.matches && playing)move={lonStart:lon,latStart:lat,delta:wrap(a-lon),toLat:b,age:0}
    else{lon=a;lat=b;entry=replay && playing && !reduced.matches?0:2;clock=0}
    request()
  }
  function key(e:KeyboardEvent){
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key))return
    e.preventDefault()
    onRelease()
    if(e.key==='Home'||e.key==='End')lon=e.key==='Home'?-Math.PI:Math.PI
    else lon=wrap(lon+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1)*rad*15)
    onManual();request()
  }
  function onRelease(){
    if(drag!==null && canvas.hasPointerCapture(drag))canvas.releasePointerCapture(drag)
    drag=null;delete canvas.dataset.grabbing;move=null;velocity=0
  }
  function pause(flag:boolean){
    playing=!flag
    if(!playing||reduced.matches){
      if(move){lat=move.toLat;lon=move.lonStart+move.delta}
      onRelease();neutral();vx=vy=x=y=0;entry=2;progress=0
      stop()
    }
    request()
  }
  const visible=()=>{if(document.hidden)stop();else request()}
  const change=()=>pause(!playing)
  const io=new IntersectionObserver(entries=>{
    inView=entries[0].isIntersecting
    if(!inView)stop()
    else{resize();request()}
  })
  const ro=new ResizeObserver(resize)
  io.observe(canvas);ro.observe(canvas)
  const events=new AbortController()
  const opts={signal:events.signal}
  canvas.addEventListener('pointerdown',down,opts)
  canvas.addEventListener('pointermove',slide,opts)
  for(const name of ['pointerup','pointercancel','lostpointercapture'] as const)canvas.addEventListener(name,release,opts)
  host.addEventListener('pointermove',aim,opts)
  host.addEventListener('pointerleave',neutral,opts)
  canvas.addEventListener('keydown',key,opts)
  window.addEventListener('scroll',scroll,{passive:true,...opts})
  document.addEventListener('visibilitychange',visible,opts)
  reduced.addEventListener('change',change,opts)
  resize()
  return {next,pause,dispose(){stop();io.disconnect();ro.disconnect();events.abort()}}
}
