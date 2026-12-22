// Elastic cloth in screen coordinates. Each point stores the offset of its
// two thread coordinates and its height above the resting drape, in CSS px.
const {sin, cos, exp, min, max, sqrt, round, ceil} = Math
const bell = (x:number) => exp(-x*x)
const bound = (x:number) => min(1, max(0, x))
const smooth = (x:number) => bound(x)**2 * (3 - 2 * bound(x))
const fadeIn = (a:number,b:number,x:number) => smooth((x-a)/(b-a))

export class Cloth {
  readonly cols:number
  readonly rows:number
  readonly sx:number
  readonly sy:number
  private now:Float32Array
  private prev:Float32Array
  private surface:Float32Array
  readonly output:Float32Array
  private jacquard:Float32Array
  private last:{x:number,y:number}|null=null
  constructor(readonly width:number, readonly height:number) {
    this.cols=min(240,ceil(width/7))+1
    this.rows=min(184,ceil(height/5))+1
    this.sx=width/(this.cols-1)
    this.sy=height/(this.rows-1)
    const count=this.cols*this.rows
    this.now=new Float32Array(count*3)
    this.prev=this.now.slice()
    this.surface=new Float32Array(count)
    this.jacquard=new Float32Array(count*4)
    this.output=new Float32Array(count*5)
    this.drape()
  }

  // A loose diagonal bias cut. The outer folds catch the light while
  // the centre falls away from it, keeping a quiet space behind the copy.
  private drape(){
    const {cols,rows,width,height,jacquard}=this
    const compact=bound((840-width)/500)
    for(let j=0,n=0;j<rows;j++)for(let i=0;i<cols;i++,n+=4){
      const x=i/(cols-1),y=j/(rows-1)
      const side=Math.abs(2*x-1)
      const cut=.735-.135*x+.135*sin(4.7*x-.54)+.014*cos(x*6.7)
      const hem=(y-cut)*(1.04+.27*cos(x*6-.8))
      const second=(y-.51-.37*x+.105*cos(x*5.3))
      const t=hem+.023*sin(11*x+7*y)
      const drape= .058*bell(t/.092) - .035*bell((t-.092)/.07)
         + .032*bell((t-.174+.095*x)/.054)
         + .026*bell((t+.143-.045*x)/.055)
         + .062*bell(second/.115)*bell((x-.04)/.34)
         + .014*sin(35*t+10*x)*bell(t/.34)
         + .017*cos(16*x+6*y)*sin(8*x+11*y)
      const ends=fadeIn(.055,.28,y)*(1-fadeIn(.84,1,y))
      const edge=.2+.8*fadeIn(.12,.93,side)
      const open=.12+.88*max(edge,fadeIn(.57,.77,y))
      jacquard[n]=drape*min(height,width*1.52)*(.84+compact*.18)
      jacquard[n+1]=ends*open
      jacquard[n+2]=ends*(.38+open*.62)
      jacquard[n+3]=sin(x*6+y*1.5)*.15+.45*x
    }
  }

  lift(x:number,y:number,press=false){
    const last=this.last
    this.last={x,y}
    const dx=last?x-last.x:0,dy=last?y-last.y:0
    const distance=Math.hypot(dx,dy)
    if(!press&&distance<.5)return
    const impulse=press?1:1-exp(-distance/23)
    const count=min(8,1+Math.floor(distance/23))
    for(let p=1;p<=count;p++){
      const d=1-p/count
      this.gather(x-dx*d,y-dy*d,dx/(distance||1),dy/(distance||1),impulse*(1-.4*d),press)
    }
  }
  release(){this.last=null}
  private gather(x:number,y:number,tx:number,ty:number,power:number,press:boolean){
    const {cols,rows,sx,sy,now,prev}=this
    const reach=press?124:103
    const left=max(1,round((x-reach)/sx)),right=min(cols-2,round((x+reach)/sx))
    for(let j=max(1,round((y-reach)/sy)),b=min(rows-2,round((y+reach)/sy));j<=b;j++){
      for(let i=left;i<=right;i++){
        const u=(i*sx-x)/reach,v=(j*sy-y)/reach
        const r=u*u+v*v
        if(r>=1)continue
        const k=(j*cols+i)*3
        const forward=tx*u+ty*v, side=ty*u-tx*v
        const weight=(1-r)**2*power
        // Tangential friction compresses the leading side. The cloth rises
        // in a central ridge and gathers into smaller creases behind it.
        const amount=press?30:21
        const ridge=press?bell(sqrt(r)*3.6)-.31*bell((sqrt(r)-.47)*7):
          .90*bell((forward-.08)*3.6)*bell(side*2.5)+
          .31*cos(15*side)*bell((forward+.32)*2.2)-.38*bell((forward-.39)*6)
        const z=amount*ridge
        for(let a=0;a<3;a++){
          const target=a===2?z:a===0?tx*20-u*13:ty*20-v*13
          const shift=(target-now[k+a])*weight*.61
          now[k+a]+=shift
          prev[k+a]+=shift*.76
        }
      }
    }
  }
  // Fixed 90 Hz damped membrane with distinct shear and height stiffness.
  step(){
    const {cols,rows,now:u,prev:v}=this,stride=cols*3
    let active=0
    for(let y=1;y<rows-1;y++){
      const end=(y*cols+cols-1)*3
      for(let k=(y*cols+1)*3;k<end;k++){
        const p=u[k],velocity=p-v[k]
        const tension=(u[k-3]+u[k+3]+u[k-stride]+u[k+stride])-4*p
        const h=k%3===2
        v[k]=p+(h?.873:.9)*velocity+(h?.128:.18)*tension-(h?.041:.027)*p
        active=max(active,Math.abs(p),Math.abs(velocity)*4)
      }
    }
    this.now=v;this.prev=u
    return active>.025
  }
  settle(){this.now.fill(0);this.prev.fill(0);this.release()}
  // A soft lateral sweep lifts the fabric once on entry. Lighting uses the
  // surface normals so that a fold has both a specular edge and a shadow.
  shade(time:number){
    const {width,height,sx,sy,cols,rows,now,surface:z,jacquard,output:v}=this
    const intro=bound(time/2.55)
    const pass=1.98*intro-.46, kick=1-fadeIn(.42,1,intro)
    for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++,k++){
      let rest=jacquard[k*4]
      if(kick>0){
        const u=i*sx/width,y=j*sy/height
        const a=u-pass+.23*(y-.7)+.12*sin(4*y+u*2.5)
        rest=rest*(.57+.43*fadeIn(-.16,.24,-a))+
          min(width,height)*.126*bell(a/.25)*sin(19*a+7*y)*kick
      }
      z[k]=rest+now[k*3+2]
    }
    const pitch=min(4.25,max(width/370,3.4))
    for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++,k++){
      const a=k*3,n=k*4,p=k*5
      const dx=(z[i===0?k:k-1]-z[i===cols-1?k:k+1])/(sx*2)
      const dy=(z[j===0?k:k-cols]-z[j===rows-1?k:k+cols])/(sy*2)
      const nx=1/sqrt(1+dx*dx+dy*dy)
      const bevel=(dx*-.08-dy*.91+.34)*nx
      const gloss=bell((bevel-.77)*6.8), rim=bell((bevel-.95)*5.5)
      const highlight=.36*gloss+.24*rim+.105*max(0,bevel)
      const specular=bell((bevel-.82)*9)*.15
      const strain=bound((Math.abs(now[a+2])+Math.abs(now[a])+.6*Math.abs(now[a+1]))/7)
      const softness=jacquard[n+1]
      const brightness=max(0, (.039+.033*bevel)*jacquard[n+2]+
        (highlight+specular)*(.67*softness+.7*strain*jacquard[n+2]))
      v[p]=(i*sx-now[a]+.21*z[k])/pitch
      v[p+1]=(j*sy-now[a+1]-.39*z[k])/pitch
      v[p+2]=brightness
      v[p+3]=jacquard[n+3]+.5*strain+.35*rim
      v[p+4]=jacquard[n+2]
    }
    return v
  }
}

// One seamless tile of fine silver threads. Alternating rows tuck under
// adjacent stitches. Both rendering paths sample the same weave.
export function twill(){
  const tile=new Uint8Array(128*128)
  for(let j=0,n=0;j<128;j++)for(let i=0;i<128;i++,n++){
    const row=(j+.5)/16,col=(i+.5)/16
    const loop=sin(Math.PI*row)
    const x=col+.5*Math.floor(row)+.12*loop*loop
    const u=x-Math.floor(x)-.5
    const fibre=bell((Math.abs(u)-.28+.15*loop*loop)/.16)
    const thread=.36+.47*fibre+.13*cos(2*Math.PI*(col+row))+.04*sin(4*Math.PI*row)
    tile[n]=round(bound(thread)*255)
  }
  return tile
}
