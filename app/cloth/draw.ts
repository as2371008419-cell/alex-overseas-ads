import {Cloth, twill} from './silk'
import {raster} from './raster'

const vertex = `
  attribute vec2 position;
  attribute vec2 thread;
  attribute vec3 tint;
  varying vec2 uv;
  varying vec3 light;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
    uv = thread * 0.125;
    light = tint;
  }`
const fragment = `
  precision highp float;
  uniform sampler2D yarn;
  varying vec2 uv;
  varying vec3 light;
  void main() {
    float fibre = texture2D(yarn,uv).r - 0.56;
    float k = light.x * (1.0 + 1.14*fibre) + 0.065*fibre*light.z;
    vec3 silver = vec3(196.,218.,243.) + vec3(-66.,-34.,23.)*light.y;
    gl_FragColor = vec4((vec3(8.,10.,15.) + k*silver)/255.,1.0);
  }`

export type Renderer = {
  limit:number
  paint:(fabric:Cloth)=>void
  dispose:()=>void
}
function accelerated(gl:WebGLRenderingContext):Renderer{
  const program=gl.createProgram()!
  for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(kind)!
    gl.shaderSource(shader,code)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.deleteProgram(program)
    throw new Error('No shader support')
  }
  gl.useProgram(program)
  const yarn=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,yarn)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,128,128,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,twill())
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  const coords=gl.createBuffer(),indices=gl.createBuffer(),values=gl.createBuffer()
  function attribute(name:string,size:number,step:number,first=0){
    const at=gl.getAttribLocation(program,name)
    gl.vertexAttribPointer(at,size,gl.FLOAT,false,step*4,first*4)
    gl.enableVertexAttribArray(at)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,coords)
  attribute('position',2,2)
  gl.bindBuffer(gl.ARRAY_BUFFER,values)
  attribute('thread',2,5)
  attribute('tint',3,5,2)
  let previous:Cloth|undefined
  let count=0
  function prepare(fabric:Cloth){
    const {rows,cols}=fabric
    const pos=new Float32Array(rows*cols*2)
    count=(cols-1)*(rows-1)*6
    const triangles=new Uint16Array(count)
    for(let row=0,n=0;row<rows;row++){
      for(let col=0;col<cols;col++){
        const i=row*cols+col
        pos[2*i]=col*2/(cols-1)-1
        pos[2*i+1]=1-row*2/(rows-1)
        if(row===0||col===0)continue
        triangles[n++]=i-1;triangles[n++]=i;triangles[n++]=i-cols
        triangles[n++]=i-cols;triangles[n++]=i-cols-1;triangles[n++]=i-1
      }
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,triangles,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER,coords)
    gl.bufferData(gl.ARRAY_BUFFER,pos,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER,values)
    gl.bufferData(gl.ARRAY_BUFFER,fabric.output.byteLength,gl.DYNAMIC_DRAW)
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
    previous=fabric
  }
  return {
    limit:3600000,
    paint(fabric){
      if(previous!==fabric)prepare(fabric)
      gl.bufferSubData(gl.ARRAY_BUFFER,0,fabric.output)
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
    },
    dispose(){
      gl.deleteBuffer(indices);gl.deleteBuffer(coords);gl.deleteBuffer(values)
      gl.deleteTexture(yarn);gl.deleteProgram(program)
    }
  }
}

export function renderer(canvas:HTMLCanvasElement, software:boolean):Renderer{
  if(!software){
    const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'})
    if(gl)return accelerated(gl)
  }
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)throw new Error('No canvas support')
  let image:ImageData|undefined
  return {
    limit:840000,
    paint(fabric){
      const {width,height}=canvas
      if(!image||image.width!==width||image.height!==height)image=ctx.createImageData(width,height)
      raster(fabric,width,height,image.data)
      ctx.putImageData(image,0,0)
    },
    dispose(){image=undefined}
  }
}
