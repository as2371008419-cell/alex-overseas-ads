import land from './land.json'

type Point = [number,number,number]
type Pixel = [number,number]
type Paint = string | CanvasGradient
type Context = CanvasRenderingContext2D
export type View = {
  longitude:number, latitude:number, clock:number, tiltX:number, tiltY:number,
  intro:number, scroll:number, mode:number, rapid:number
}
const {PI,sin,cos,min,max,sqrt,pow}=Math
const rad=PI/180, tau=2*PI
export const clamp=(n:number,lo=0,hi=1)=>max(lo,min(hi,n))
export const smooth=(n:number)=>clamp(n)**2*(3-2*clamp(n))
const easeOut=(n:number)=>1-(1-clamp(n))**4
const globeR=201, distance=2000
const sphere=(lon:number,lat:number):Point=>[sin(lon*rad)*cos(lat*rad),sin(lat*rad),cos(lon*rad)*cos(lat*rad)]
const dots=new Float32Array(land.length*3)
land.forEach(([lon,lat],i)=>dots.set(sphere(lon,lat),3*i))
const cities=[[121.47,31.23],[139.69,35.69],[-122.42,37.77],[-74,40.71],[-.1,51.5],[103.85,1.29],[151.2,-33.86],[55.27,25.2],[2.35,48.86],[-46.63,-23.55],[-99.13,19.43],[77.2,28.6],[-118.24,34.05]].map(([a,b])=>sphere(a,b))
const journeys=[[0,1],[0,5],[0,7],[0,2],[5,6],[7,4],[3,4],[4,0],[3,9],[3,10],[3,2],[12,1],[5,11],[9,8]]
const routes=journeys.map(([from,to])=>{
  const a=cities[from],b=cities[to], angle=Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1))
  const lift=clamp(angle*.145,.065,.28)
  return Array.from({length:49},(_,n)=>{
    const u=n/48, r=(1+lift*sin(PI*u))/sin(angle)
    return a.map((v,j)=>r*(v*sin(angle*(1-u))+b[j]*sin(angle*u))) as Point
  })
})
function turn(yaw:number,pitch:number,roll=0){
  const c=cos(yaw),s=sin(yaw),v=cos(pitch),u=sin(pitch),k=cos(roll),l=sin(roll)
  return ([x,y,z]:Point):Point=>{
    const a=c*x+s*z,b=c*z-s*x,d=v*y-u*b
    return [k*a-l*d,l*a+k*d,v*b+u*y]
  }
}
function screen([x,y,z]:Point):Pixel{
  const p=distance/(distance-z)
  return [x*p,-y*p]
}
const shift=([x,y,z]:Point,dx:number,dy:number,dz:number):Point=>[x+dx,y+dy,z+dz]
const mult=([x,y,z]:Point,k:number):Point=>[x*k,y*k,z*k]
function stops(g:CanvasGradient,colors:string[]){
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
function line(c:Context,p:Pixel[],paint:Paint,w:number){
  if(p.length<2)return
  c.beginPath();c.moveTo(...p[0])
  for(let i=1;i<p.length;i++)c.lineTo(...p[i])
  c.strokeStyle=paint;c.lineWidth=w;c.stroke()
}
function circle(c:Context,x:number,y:number,r:number,paint:Paint){
  if(r<=0)return
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=paint;c.fill()
}
function glint(c:Context,x:number,y:number,r:number,color='#348aff'){
  if(r<.05)return
  const g=stops(c.createRadialGradient(x,y,0,x,y,r),['#ffffff',color+'ae',color+'2e',color+'00'])
  circle(c,x,y,r,g);circle(c,x,y,r*.22,'#ffffff')
}
function shadow(c:Context,x:number,y:number,a:number,b:number,amount=.24){
  c.save();c.translate(x,y);c.scale(a,b);c.globalAlpha*=amount
  circle(c,0,0,1,stops(c.createRadialGradient(0,0,0,0,0,1),['#1a54c2','#4a84ea7a','#819df100']))
  c.restore()
}
const themes=[
  ['#1078fe','#163ee2','#56caff','#bdeaff'],
  ['#4356fb','#342ae0','#928bff','#cbcaff'],
  ['#008bcc','#0052c2','#24d1ed','#a5f4ff']
]
function globe(c:Context,v:View){
  const [blue,deep,sky,pale]=themes[v.mode]
  const yaw=-v.longitude,pitch=v.latitude,C=cos(yaw),S=sin(yaw),V=cos(pitch),U=sin(pitch)
  const rotate=turn(yaw,pitch)
  const r=globeR, edge=r/Math.sqrt(1-(r/distance)**2)
  // Glass follows the viewing direction. Only geography rotates inside this rim.
  c.save()
  circle(c,0,0,edge+2.2,stops(c.createLinearGradient(-160,-172,122,187),['#ffffff','#8ec5ed','#f0faff',blue+'99','#d0fcff']))
  circle(c,0,0,edge,stops(c.createRadialGradient(-56,-105,10,0,0,edge),['#ffffff','#f4faff','#dfedff','#c2dcff','#8dbfff',blue+'ce']))
  c.beginPath();c.arc(0,0,edge,0,tau);c.clip()
  const base=stops(c.createLinearGradient(35,-177,0,207),['#ffffff67','#ffffff55','#ffffff00','#047ae51e',deep+'8a'])
  circle(c,0,0,edge,base)
  // Meridians and parallels are clipped at the true tangent to the sphere.
  c.beginPath()
  for(let i=0;i<24;i++){
    let start=true
    for(let j=0;j<=64;j++){
      const p=i<13?sphere(j*360/64,i*12-72):sphere((i-13)*360/11,j*180/64-90)
      const t=rotate(p)
      if(t[2]<r/distance){start=true;continue}
      const q=screen(mult(t,r))
      if(start)c.moveTo(...q);else c.lineTo(...q)
      start=false
    }
  }
  c.strokeStyle='#428ee62b';c.lineWidth=.65;c.stroke()
  // Batch the dots by facing angle, avoiding a draw call for each point.
  const bins:number[][]=[[],[],[],[],[],[]]
  for(let i=0;i<dots.length;i+=3){
    const x0=dots[i],y0=dots[i+1],z0=dots[i+2]
    const b=C*z0-S*x0,z=V*b+U*y0
    if(z<r/distance)continue
    const f=r*distance/(distance-r*z)
    bins[min(5,Math.floor(z*6))].push((C*x0+S*z0)*f,(U*b-V*y0)*f)
  }
  const ink=stops(c.createLinearGradient(10,-190,-58,215),[blue,deep,blue,'#075def',sky])
  for(let j=0;j<6;j++){
    const a=bins[j],radius=.83+.197*j
    c.beginPath()
    for(let k=0;k<a.length;k+=2){
      c.moveTo(a[k]+radius,a[k+1]);c.arc(a[k],a[k+1],radius,0,tau)
    }
    c.save();c.globalAlpha*=.39+.112*j;c.fillStyle=ink;c.fill();c.restore()
  }
  const rim=c.createRadialGradient(0,0,0,0,0,edge)
  ;[[0,'#ffffff00'],[.75,'#ffffff00'],[.94,'#b9eeff4d'],[.965,'#68beff70'],[.987,'#fafdffff'],[1,sky+'94']].forEach(([a,b])=>rim.addColorStop(+a,String(b)))
  circle(c,0,0,edge,rim)
  const refl=c.createLinearGradient(-66,-187,70,125)
  refl.addColorStop(0,'#ffffffae');refl.addColorStop(.34,'#ffffff29');refl.addColorStop(.6,'#ffffff00')
  c.beginPath();c.ellipse(-39,-79,182,105,-.43,0,tau);c.fillStyle=refl;c.fill()
  c.restore()
  // Great-circle flights on raised arcs. Clip their far halves behind the Earth.
  routes.forEach((route,i)=>{
    const stroke:Pixel[]=[],u=(v.clock*(.14+i%3*.04)+i*.381)%1
    const a=smooth(v.intro*2.65-.54-i%4*.12)
    if(a<=0)return
    let light:Pixel|undefined
    for(let j=0;j<=48*a;j++){
      const t=mult(rotate(route[j]),r),point=screen(t)
      if(t[2]<r*r/distance && point[0]**2+point[1]**2<edge*edge){
        if(stroke.length)break
        continue
      }
      stroke.push(point)
      if(j===Math.floor(48*u))light=point
    }
    line(c,stroke,'#ffffffaa',2.6);line(c,stroke,blue+'c2',1.15)
    if(light)glint(c,...light,6+sin(v.clock+i))
  })
  cities.forEach((p,i)=>{
    const t=rotate(p)
    if(t[2]<.14)return
    const [x,y]=screen(mult(t,r)), pulse=.5+.5*Math.sin(2.15*v.clock+i*.54)
    c.save();c.globalAlpha*=smooth(4*(t[2]-.14))*smooth(4*v.intro-1)
    circle(c,x,y,8+5*pulse,blue+'38')
    circle(c,x,y,5.3,'white');circle(c,x,y,3.7,deep);circle(c,x,y,1.8,pale)
    c.restore()
  })
}
function orbit(c:Context,v:View,front:boolean){
  const [blue,deep,sky]=themes[v.mode]
  const n=v.mode===1?3:2
  for(let i=0;i<n;i++){
    const t=i===0?.30:i===1?-.16:.51
    const rotate=turn(.08*v.tiltX,.20+v.tiltY*.079+i*.033,t+.04*v.tiltX+(1-v.intro)*.5+v.scroll*.44)
    const r=i===0?404:i===1?350:321
    const at=(a:number)=>rotate([r*cos(a),0,(r*.85)*sin(a)])
    const pos:Pixel[]=[]
    const alpha=(i===0?1:.45)*(front?1:.68)
    c.save();c.globalAlpha*=alpha
    for(let j=0;j<=160;j++){
      const p=at((j/160+(front?0:1))*PI)
      pos.push(screen(p))
    }
    const g=stops(c.createLinearGradient(-r,0,r,0),['#b1ceff',sky,'#ffffff',deep,'#f0ffff',sky,blue])
    if(!i){
      line(c,pos,g,front?5:2.7);line(c,pos,'#ffffffcb',front?2.6:1.1)
      line(c,pos,blue+'ab',.72)
    }else line(c,pos,blue+'a8',1.1)
    const markers=v.mode===1?6:3
    for(let k=0;k<markers;k++){
      const a=(v.clock*(.38+.08*i)+tau*k/markers+PI*i*.39+4.86+2.6*v.intro)%tau
      const p=at(a)
      if((p[2]>0)!==front)continue
      const b:Pixel[]=[]
      for(let j=0;j<16;j++)b.push(screen(at(a+.0022*j*(1+v.rapid*3))))
      line(c,b,sky+'88',4.2);line(c,b,'white',1.1)
      const [x,y]=screen(p)
      glint(c,x,y,11,blue)
    }
    c.restore()
  }
}
// Rounded, shaded faces projected from the eight vertices of a glass bar.
function face(c:Context,p:Pixel[],colors:string[],from=0,to=2,edge='#ffffffbe',width=1,round=0){
  const g=stops(c.createLinearGradient(...p[from],...p[to]),colors)
  const last=p[p.length-1]
  c.beginPath();c.moveTo((p[0][0]+last[0])/2,(p[0][1]+last[1])/2)
  p.forEach((xy,i)=>c.arcTo(...xy,...p[(i+1)%p.length],round))
  c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=edge;c.lineWidth=width;c.stroke()
}
function bars(c:Context,v:View){
  const f=turn(.43+v.tiltX*.17,.24+v.tiltY*.066,-.055-.08*v.scroll)
  const [blue,deep,sky]=themes[v.mode]
  const colors=[['#e7f5ff','#97baf6','#4d85d3'],['#c1e5ff','#49acff','#0651c8'],['#6fcaff',blue,deep],['#408aff',deep,'#111ba3']]
  const offset=v.tiltX*16
  shadow(c,-252+offset,207,184,22,.25)
  for(let i=0;i<4;i++){
    const up=easeOut(v.intro*2.4-.5-i*.14)
    if(up<.01)continue
    const height=up*([56,98,143,205][i]+(7+i)*sin(1.42*v.clock+i)+17*v.rapid)
    const x=(i-1.5)*56
    const corner=(a:number,b:number,d:number)=>screen(shift(f([x+a*21,b*height,d*20]),-225+offset,-158-v.tiltY*9,289))
    const A=corner(-1,1,1),B=corner(1,1,1),D=corner(1,0,1),E=corner(-1,0,1)
    const F=corner(-1,1,-1),G=corner(1,1,-1),H=corner(-1,0,-1)
    const [hi,mid,lo]=colors[i]
    face(c,[A,F,H,E],[mid,lo,mid,lo],1,3,hi,1,4)
    face(c,[A,B,D,E],[hi,mid,lo,mid,hi],0,2,hi,1.45,4.2)
    face(c,[A,F,G,B],['#ffffff',hi,mid,sky],1,3,'#ffffffdc',1.15,3)
    line(c,[E,A,B],'#ffffffa8',1.5)
    line(c,[[B[0]-3,B[1]+4],[D[0]-3,D[1]-6]],'#ffffff89',.95)
    glint(c,...A,6+i)
  }
}
function jet(c:Context,v:View){
  const [blue,deep,sky,pale]=themes[v.mode]
  const fly=easeOut((v.intro-.18)/.82)
  const left=1-fly
  const x=215+v.tiltX*17+sin(v.clock*.8)*5-545*left+v.scroll*270
  const y=87-v.tiltY*22+sin(v.clock*1.28)*7-182*left-85*sin(left*PI)+v.scroll*127
  const f=turn(-.25+.27*v.tiltX+left*1.8,.62+.12*v.tiltY+.034*sin(v.clock*2),.44+v.tiltX*.055+left*1.1+v.scroll*.18+v.rapid*.1)
  const pos=(a:number,b:number,d:number)=>screen(shift(f([a,b,d]),x,y,375-720*left+v.scroll*200))
  const tip=pos(148,0,0),top=pos(-112,4,-91),base=pos(-88,0,-7),end=pos(-84,-88,0),inner=pos(-77,0,7),near=pos(-115,7,102)
  c.save();c.globalAlpha*=smooth(fly*2.7)
  c.lineJoin='round'
  face(c,[base,end,tip],['#010968','#193ee1','#030e75',blue],1,2,deep)
  face(c,[top,base,tip],['#c0ffff',sky,blue,'#0451ee',deep,'#0745df',sky],0,2,'#80c5ff',1.5)
  face(c,[inner,end,tip],['#031988',blue,'#1633ee','#040e73'],0,2,deep)
  face(c,[near,inner,tip],[blue,'#1429dc','#053fe0',blue,'#1511b2',sky],1,2,'#78baff',1.3)
  face(c,[inner,pos(-5,1,48),tip],[pale,blue+'80',sky+'30'],0,1,'#c1eaff36',.6)
  line(c,[top,tip,near],stops(c.createLinearGradient(...top,...tip),['#7ecbff',blue,'#1340de','#9cf2ff']),2.4)
  line(c,[base,tip,inner],'#c3f7ffcf',1.7)
  line(c,[inner,near],'#2481fa',1.6)
  glint(c,...inner,10,sky);glint(c,...tip,8+v.rapid*11,blue)
  c.restore()
}
export function draw(c:Context,w:number,h:number,v:View){
  c.clearRect(0,0,w,h)
  c.save();c.translate(w*.5,h*.473)
  const scale=min(w/1000,h/532)
  c.scale(scale,scale);c.lineJoin='round';c.lineCap='round'
  const reveal=easeOut(v.intro*1.5)
  const zoom=1+v.scroll*.16+(v.mode===1?-.37:.28)*(1-reveal)
  c.globalAlpha=.15+.85*reveal
  c.scale(zoom,zoom)
  c.translate(0,(1-reveal)*61+v.scroll*14)
  shadow(c,0,231,305,32);shadow(c,0,218,178,15,.27)
  c.translate(v.tiltX*4,v.tiltY*3+3*sin(.85*v.clock))
  orbit(c,v,false)
  globe(c,v)
  orbit(c,v,true)
  bars(c,v)
  jet(c,v)
  c.restore()
}
