import { Cloth,twill } from './silk'
const tex=twill()

// CPU fallback for browsers with no hardware acceleration. Subsample the
// elastic grid horizontally, then interpolate thread coordinates per pixel.
export function raster(fabric:Cloth,w:number,h:number,pixels:Uint8ClampedArray){
  const {cols,rows,output}=fabric
  const line=new Float32Array(cols*5)
  let index=0
  const sw=(cols-1)/w
  for(let j=0;j<h;j++){
    const y=j*(rows-1)/h, offset=Math.floor(y), row=offset*line.length
    for(let k=0;k<line.length;k++){
      const a=output[row+k]
      line[k]=a+(y-offset)*(output[row+k+line.length]-a)
    }
    let x=0
    for(let i=0;i<cols-1;i++){
      const k=i*5, start=x*sw-i
      const da=(line[k+5]-line[k])*sw,db=(line[k+6]-line[k+1])*sw
      const dc=(line[k+7]-line[k+2])*sw
      let u=line[k]+da*start/sw,v=line[k+1]+db*start/sw,energy=line[k+2]+dc*start/sw
      const last=Math.min(w,Math.round((i+1)/sw))
      const cool=line[k+3], gain=line[k+4]
      for(;x<last;x++){
        const t=tex[((v*16&127)<<7)+(u*16&127)]/255-.56
        const light=energy*(1+t*1.14)+t*.065*gain
        pixels[index++]=8+light*(196-66*cool)
        pixels[index++]=10+light*(218-34*cool)
        pixels[index++]=15+light*(243+23*cool)
        pixels[index++]=255
        u+=da;v+=db;energy+=dc
      }
    }
  }
}
