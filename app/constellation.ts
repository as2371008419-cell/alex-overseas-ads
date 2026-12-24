import land from './orbit/land.json'

const {PI,sin,cos,min,max,pow,sqrt}=Math,TAU=PI*2,rad=PI/180
type V=[number,number,number]
type Renderer={limit:number;draw:(data:Float32Array,n:number)=>void;dispose:()=>void}
const clamp=(n:number,minV=0,maxV=1)=>min(maxV,max(minV,n))
const unit=(lng:number,lat:number):V=>[sin(rad*lng)*cos(rad*lat),sin(rad*lat),cos(rad*lng)*cos(rad*lat)]
const vertex=`
  attribute vec4 point;
  attribute vec4 color;
  uniform vec2 viewport;
  varying vec4 vColor;
  varying float vKind;
  void main(){
    gl_Position=vec4(point.xy/viewport*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
    gl_PointSize=point.z;
    vColor=color;
    vKind=point.w;
  }`
const fragment=`
  precision mediump float;
  varying vec4 vColor;
  varying float vKind;
  void main(){
    vec2 q=gl_PointCoord*2.-1.;
    float r=length(q);
    float k=floor(vKind);
    float falloff=max(0.,1.-r);
    float core=1.-smoothstep(.17,.38,r);
    if(k>0.5){
      float a=fract(vKind)*6.283;
      q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
      vec2 p=abs(q);
      if(k<1.5)core=1.-smoothstep(.045,.14,abs(r-.37));
      else if(k<2.5)core=1.-smoothstep(.035,.13,abs(max(p.x,p.y)-.32));
      else if(k<3.5)core=(1.-smoothstep(.044,.101,min(p.x,p.y)))*(1.-smoothstep(.32,.46,max(p.x,p.y)));
      else if(k<4.5)core=1.-smoothstep(.025,.11,abs(max(.866*p.x+.5*q.y,-q.y)-.24));
      else if(k<5.5)core=(1.-smoothstep(.015,.055,p.x*p.y))*(1.-smoothstep(.18,.74,r));
      else core=0.;
    }
    float level=k>5.5?pow(falloff,4.):core+pow(falloff,4.)*.67+falloff*.009;
    gl_FragColor=vec4(level*vColor.rgb*vColor.a,0.);
  }`

function gpu(canvas:HTMLCanvasElement):Renderer|null{
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:'low-power'})
  if(!gl)return null
  const program=gl.createProgram()!
  for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(kind)!
    gl.shaderSource(shader,code);gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error('Particles unavailable')
    gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Particle program unavailable')
  gl.useProgram(program)
  const vp=gl.getUniformLocation(program,'viewport')
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  ;['point','color'].forEach((attr,i)=>{
    const id=gl.getAttribLocation(program,attr)
    gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,4,gl.FLOAT,false,32,i*16)
  })
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
  gl.clearColor(0,0,0,1)
  return {limit:2500000,
    draw(data,count){
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(vp,canvas.width,canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,count*8),gl.DYNAMIC_DRAW)
      gl.drawArrays(gl.POINTS,0,count)
    },
    dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program)}
  }
}

// The fallback shares the positions and occlusion rules of the GPU version.
function software(canvas:HTMLCanvasElement):Renderer{
  const c=canvas.getContext('2d')!
  const atlas=document.createElement('canvas')
  atlas.width=7*64;atlas.height=64*5
  const a=atlas.getContext('2d')!
  ;['#f5f7ff','#edff79','#ff9462','#9bc4ff','#cac8fc'].forEach((clr,row)=>{
    for(let kind=0;kind<=6;kind++){
      a.save();a.translate(32+kind*64,32+row*64)
      const g=a.createRadialGradient(0,0,0,0,0,32)
      g.addColorStop(0,clr+'db');g.addColorStop(.33,clr+'25');g.addColorStop(1,clr+'00')
      a.fillStyle=g;a.fillRect(-32,-32,64,64)
      a.strokeStyle=a.fillStyle=clr;a.lineWidth=4
      a.beginPath()
      if(kind===0){a.arc(0,0,8,0,TAU);a.fill()}
      if(kind===1)a.arc(0,0,12,0,TAU)
      if(kind===2){a.rotate(.68);a.rect(-10,-10,20,20)}
      if(kind===3){a.rotate(.28);a.moveTo(-13,0);a.lineTo(13,0);a.moveTo(0,-13);a.lineTo(0,13)}
      if(kind===4){a.moveTo(0,-13);a.lineTo(-13,9);a.lineTo(13,9);a.closePath()}
      if(kind===5){a.moveTo(0,-21);a.lineTo(4,-4);a.lineTo(21,0);a.lineTo(4,4);a.lineTo(0,21);a.lineTo(-4,4);a.lineTo(-21,0);a.lineTo(-4,-4);a.closePath();a.fill()}
      if(kind&&kind<5)a.stroke()
      a.restore()
    }
  })
  return {limit:1450000,draw(values,count){
    c.clearRect(0,0,canvas.width,canvas.height);c.globalCompositeOperation='lighter'
    for(let i=0;i<count*8;i+=8){
      const x=values[i],y=values[i+1],d=values[i+2],kind=values[i+3],r=values[i+4],g=values[i+5],b=values[i+6],alpha=values[i+7]
      const row=b<.68?(g<.78?2:1):r<.72?3:g<.84?4:0
      c.globalAlpha=min(1,alpha)
      c.drawImage(atlas,Math.floor(kind)*64,row*64,64,64,x-d*.5,y-d*.5,d,d)
    }
    c.globalAlpha=1
  },dispose(){}}
}

export function startField(host:HTMLElement,ready:()=>void){
  const abort=new AbortController()
  const opts={passive:true,signal:abort.signal}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const area=host.parentElement!
  const scene=area.closest<HTMLElement>('.launch')!
  const fixed=scene.querySelector<HTMLElement>('.stageSticky')!
  const suitable=matchMedia('(min-height:545px) and (min-width:840px), (min-height:635px) and (max-width:839px)')
  const ease=(a:number,b:number,t:number)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
  let pinned=false
  let canvas=document.createElement('canvas'),artist:Renderer|null=null
  try{artist=gpu(canvas)}catch{artist=null}
  if(!artist){canvas=document.createElement('canvas');artist=software(canvas)}
  host.appendChild(canvas)
  let renderer:Renderer=artist
  let seed=173186
  const random=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
  const points:{x:number;y:number;z:number;s:number;t:number;k:number;kind:number}[]=[]
  function add([x,y,z]:V,s:number,k:number,kind=0){
    points.push({x,y,z,s,k,t:random(),kind})
  }
  // Geography is sampled from Natural Earth. Small satellites break up the coastlines.
  for(const [lng,lat] of land){
    if(lat < -66 && random()<.79)continue
    add(unit(lng+(random()-.5)*1.3,lat+(random()-.5)*1.2),.64+random()*.95,0,random()<.086?1+Math.floor(random()*4):0)
    if(random()<.7)add(unit(lng+random()*2-1,lat+random()*2-1),.25+.52*random(),0)
  }
  for(let i=0;i<4400;i++)add(unit(random()*360,Math.asin(2*random()-1)/rad),.43+random()*.81,1)
  for(let i=0;i<2250;i++){
    const p=unit(random()*360,Math.asin(2*random()-1)/rad)
    const f=1.015+pow(random(),2.8)*2.42
    const symbol=random()<.32
    add([p[0]*f,p[1]*f,p[2]*f],.34+pow(random(),3)*1.49,2,symbol?1+Math.floor(random()*5):0)
  }
  // Three inclined rings with moving fronts, traced in world coordinates.
  for(let j=0;j<3;j++)for(let i=0;i<1040;i++){
    const u=i/1040,b=[.46,-.25,-.89][j],a=TAU*u
    const x=cos(a)*(1.44+.165*j),y=.32*sin(a)
    const z=sin(a)*(1.24+.17*j)
    add([x*cos(b)-y*sin(b),x*sin(b)+y*cos(b),z],u,3+j)
  }
  const vertices=new Float32Array((points.length+1000)*8)
  let n=0
  function dot(x:number,y:number,s:number,shape:number,r:number,g:number,b:number,strength:number){
    if(strength<.035||s<.55||x< -s||y< -s||x>canvas.width+s||y>canvas.height+s)return
    const index=8*n++
    vertices[index]=x;vertices[index+1]=y;vertices[index+2]=s;vertices[index+3]=shape
    vertices[index+4]=r;vertices[index+5]=g;vertices[index+6]=b;vertices[index+7]=strength
  }
  let w=0,h=0,dpr=1,cy=0,r0=1
  let mx=0,my=0,px=0,py=0,spin=0,velocity=0,progress=0
  let pointer=-1,lastX=0,startX=0,lastMove=0
  let paused=false,visible=false,frame=0,prev=0,time=0,entry=reduce.matches?3:0,ripple=4,didRender=false
  function render(){
    const intro=pow(max(0,1-entry/2.05),3)
    const wave=ripple<1.48?sin(ripple/1.48*PI)**2:0
    const yaw=-1.86+time*.082+spin+px*.35-intro*2.8-progress*1.02
    const pitch=.39+py*.24+.07*sin(time*.22)
    const C=cos(yaw),S=sin(yaw),A=cos(pitch),B=sin(pitch)
    const sc=.08*sin(time*.18)+px*.14
    const R=cos(sc),U=sin(sc)
    // The camera pulls away, holds for the copy, then follows the light over the horizon.
    const pull=ease(0,.44,progress)
    const fly=ease(.78,1,progress)
    const r=r0*dpr*(1+.028*sin(time*1.3)+.14*wave)*(1-.68*pull)*(1-.94*fly)
    const cx=(w*(.5+(w>=840?.207:0)*(1-pull))+px*.036*r0+w*fly*.325)*dpr
    const y0=(cy+py*.045*r0+(h*(w<840?.392:.515)-cy)*pull-h*fly*(w<840?.107:.204))*dpr
    const base=dpr*clamp(r0/208,.57,1.5)*(1-.24*pull)*(1-.68*fly)
    const burst=.11*sin(pull*PI)+.125*pull

    const t=time*.64
    const soft=renderer.limit<2000000
    n=0
    for(let j=0;j<points.length;j++){
      const {x,y,z,s,t:ph,k,kind}=points[j]
      if(soft&&k===1&&j%2===0)continue
      const theta=ph*TAU
      const sparkle=.5+.5*sin(t*2+ph*234)
      const sprawl=1+intro*(1.5+ph*3.2)+burst*(.3+ph*2.5)+wave*ph*.42
      if(k>=3){
        const phase=s-time*(.079+k*.006)-k*.32
        const trail=1-(phase-Math.floor(phase))
        const peak=pow(trail,13)
        const xx=x*R-y*U,yy=x*U+y*R
        if(z<0&&xx*xx+yy*yy<.99)continue
        const d=1/(1-.09*z)
        const sx=cx+xx*r*d*sprawl,sy=y0-yy*r*d*sprawl
        const g=k===4?.62:.89,b=1
        dot(sx,sy,base*(3.0+3.7*peak),0,k===4?.57:.78,g,b,(z>0?.26:.1)+.68*peak)
        if(trail>.9986){dot(sx,sy,base*21,0,1,g,b,1.5);dot(sx,sy,base*89,6,1,g,b,.54)}
        continue
      }
      const a=C*x+S*z,b=C*z-S*x,v=A*y-B*b,Z=A*b+B*y
      const X=a*R-v*U,Y=a*U+v*R
      const front=clamp(.30+.83*Z)
      const depth=1/(1-.135*Z)
      const scatter=k===2
      const shift=scatter?.057*sin(t*.77+theta):(.004+.01*ph)*sin(t*1.6+theta+X*4)
      const scale=r*sprawl*depth*(1+shift)
      const sx=cx+X*scale,sy=y0-Y*scale
      const size=base*s*depth
      const glyph=kind?kind+((time*.043+ph)%1):0
      if(scatter){
        const near=clamp(.6+Z*.52)
        const edge=clamp(1-(Math.abs(sy-y0)/r0/dpr-1)*.5)
        const power=(.08+.49*near)*(.42+.46*sparkle)*edge
        const shapeSize=kind?(8.6+near*6.9):4.6
        dot(sx,sy,size*shapeSize,glyph,.96,.98,1,power)
        if(kind&&s>1.35)dot(sx,sy,size*38,6,.8,.87,1,power*.26)
        continue
      }
      if(Z<-.3&&ph<.75)continue
      if(k===1){
        dot(sx,sy,size*4.7,0,.74,.82,1,(.17+.24*sparkle)*(.3+front))
        continue
      }
      const heat=sin(x*4.6+t)+sin(y*6.8-t*.62)+sin(z*6+t*.4)
      const lime=clamp((heat-.25)*.89),amber=clamp((-heat-.94)*.92)
      const power=(.32+.58*sparkle+.26*ph)*(.17+front)
      const red=.58+.3*lime-.27*amber,green=.79+.12*lime-.23*amber,blue=1
      dot(sx,sy,size*(kind?11.4:6.12),glyph,red,green,blue,power)
      if(ph>.82&&Z>-.1)dot(sx,sy,size*(40+ph*19),6,red,green,blue,power*.155)
    }
    renderer.draw(vertices,n)
    if(!didRender){didRender=true;ready()}
  }
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;prev=0}
  function request(){if(!frame&&visible&&!document.hidden&&w&&h)frame=requestAnimationFrame(animate)}
  function animate(stamp:number){
    frame=0
    const dt=prev?min(.06,(stamp-prev)*.001):.016
    const speed=renderer.limit<2000000?31:w<700?23:15
    if(prev&&stamp-prev<speed){request();return}
    prev=stamp
    if(!paused&&!reduce.matches){
      time+=dt;entry+=dt;ripple+=dt
      px+=(mx-px)*min(1,dt*5.5);py+=(my-py)*min(1,dt*5.5)
      if(pointer===-1){spin+=velocity*dt;velocity*=Math.exp(-dt*3.85)}
    }
    render()
    if(!paused&&!reduce.matches)request()
    else prev=0
  }
  function scroll(){
    const before=progress
    progress=pinned?clamp(-scene.getBoundingClientRect().top/max(1,scene.offsetHeight-fixed.offsetHeight)):0
    if(before!==progress){
      const title=ease(.01,.215,progress), sky=ease(.06,.42,progress)
      const arrival=ease(.255,.466,progress),leave=ease(.744,.952,progress)
      const t=fixed.style
      t.setProperty('--departure',String(title))
      t.setProperty('--sky',String(sky))
      t.setProperty('--arrival',String(arrival))
      t.setProperty('--exit',String(leave))
      fixed.dataset.step=progress>.26?'future':'start'
      fixed.toggleAttribute('data-unfold',arrival>.28)
    }
    if(visible)request()
  }
  function resize(){
    w=host.clientWidth;h=host.clientHeight
    if(w<1||h<1)return
    dpr=min(devicePixelRatio||1,2,sqrt(renderer.limit/(w*h)))
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    r0=min(w*(w<840?.319:.178),h*(w<840?.158:.287))
    cy=h*(w<840?.296:.497)
    scroll()
  }
  function track(e:PointerEvent){
    if(!e.isPrimary||reduce.matches||paused)return
    const box=host.getBoundingClientRect()
    mx=clamp((e.clientX-box.left)/w*2-1,-1,1)
    my=clamp((e.clientY-box.top-cy)/r0,-1,1)
    if(e.pointerId===pointer){
      const delta=(e.clientX-lastX)*.007
      velocity=clamp(delta*1000/max(12,e.timeStamp-lastMove),-3,3)
      spin+=delta;lastX=e.clientX;lastMove=e.timeStamp
    }
  }
  function release(e:PointerEvent){
    if(e.pointerId===pointer){
      if(e.type==='pointerup'&&Math.abs(e.clientX-startX)<4)ripple=0
      if(e.timeStamp-lastMove>90)velocity=0
      pointer=-1
    }
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();renderer.dispose();canvas=document.createElement('canvas');host.replaceChildren(canvas)
    renderer=software(canvas);resize()
  },{signal:abort.signal})
  area.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||paused||reduce.matches||(e.target as HTMLElement).closest('a,button'))return
    pointer=e.pointerId;lastX=startX=e.clientX;lastMove=e.timeStamp
    area.setPointerCapture(e.pointerId);velocity=0
  },opts)
  area.addEventListener('pointermove',track,opts)
  area.addEventListener('pointerup',release,opts)
  area.addEventListener('pointercancel',release,opts)
  area.addEventListener('lostpointercapture',release,opts)
  area.addEventListener('pointerleave',()=>{mx=my=0},opts)
  window.addEventListener('scroll',scroll,opts)
  document.addEventListener('visibilitychange',()=>document.hidden?stop():request(),opts)
  function sync(){
    pinned=suitable.matches&&!reduce.matches&&!paused
    scene.toggleAttribute('data-flight',pinned)
    scroll()
  }
  sync()
  suitable.addEventListener('change',sync,opts)
  reduce.addEventListener('change',()=>{entry=3;sync()},opts)
  const ro=new ResizeObserver(resize)
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)request();else stop()})
  resize();ro.observe(host);io.observe(host)
  return {
    pause(value:boolean){paused=value;entry=3;sync();request()},
    replay(){if(!reduce.matches){if(progress>0)scene.scrollIntoView();entry=0;time=0;spin=0;velocity=0;request()}},
    dispose(){stop();ro.disconnect();io.disconnect();abort.abort();renderer.dispose();canvas.remove()}
  }
}
