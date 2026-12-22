// An eight-bar original theme. Keep one clock and one progression across
// sections so that a cross-cut can happen on any eighth note.
const bpm=128
const step=60/bpm/4
const tau=2*Math.PI
const {sin,exp}=Math

// Bass, close upper voices, then call/response melody in MIDI notes.
const harmony=[
  [33,57,60,64,71, 76,72,74,76,69], // Am9
  [29,57,60,64,67, 72,69,67,69,72], // Fmaj9
  [36,55,60,64,67, 76,79,76,74,72], // C
  [31,55,59,62,69, 71,74,76,74,67], // Gadd9
  [38,57,60,65,69, 77,76,74,72,69], // Dm7
  [29,57,60,64,67, 72,69,72,76,77],
  [33,57,60,64,71, 76,72,71,69,64],
  [31,55,59,62,69, 67,69,71,74,71]
]

// Each lane is one bar of 16ths. A dash is a rest. Numbers pick the
// consonant chord tones or notes in the melody for this bar.
const arrangements={
  launch:   ['K---K---K---K---','--0---0---0--1--','0--1--23---4----','1---2---1---2---'],
  horizon:  ['K-----K---K---k-','0--1--0---0----1','-----1-2----3-4-','--1--2--3--2--4-'],
  drive:    ['K---K---K---K-k-','--0--01---0---1-','0-----2----43---','--1---3---2---4-'],
  sprint:   ['K--k--K--kK---k-','-10---0--10--0--','--1--2-3--4-----','1---3-4-2---3---'],
  flight:   ['K---K---K---K---','--0---1---0---2-','0----1----32--4-','1234321323412342'],
  nocturne: ['K------k--K-----','0------1--0---1-','---1---2----4---','--2---1---3---1-'],
  glide:    ['K-----K---K----k','0--1--0---0--2--','0------1--2--3--','-1---2---4---2--'],
  finale:   ['K---K---K---K---','--0--01---02--1-','0--1--2----3--4-','1--3--4-2--4--3-']
}
type Style=keyof typeof arrangements
const sections:Record<string,Style>={
  home:'launch',market:'horizon',demand:'drive',salary:'sprint',path:'flight',
  structure:'glide',hiring:'drive',mentor:'horizon',services:'glide',plans:'launch',
  practice:'finale',resume:'nocturne',interview:'sprint',library:'flight',faq:'glide'
}
const categories:Style[]=['finale','flight','drive','sprint']

// Generate a small one-shot sample bank, then transpose on the audio clock.
// These sounds are built once, with no media downloads or worklets.
function instruments(ctx:AudioContext){
  const rate=24000
  let seed=1871,previous=0
  const noise=()=>((seed=(seed*16807)%2147483647)/1073741824)-1
  const air=()=>{const next=noise(),high=next-previous;previous=next;return high}
  function sample(length:number,wave:(t:number)=>number){
    const data=ctx.createBuffer(1,Math.ceil(length*rate),rate)
    const dst=data.getChannelData(0)
    for(let i=0;i<dst.length;i++){
      const t=i/rate
      dst[i]=wave(t)*Math.min(1,t*1400,(length-t)*95)
    }
    return data
  }
  const kick=sample(.36,t=>{
    const a=tau*(50*t+2.3*(1-exp(-55*t))+.52*(1-exp(-225*t)))
    return (.84*sin(a)+.18*sin(2*a)*exp(-12*t))*exp(-10*t)+.21*noise()*exp(-370*t)
  })
  const clap=sample(.26,t=>{
    const r=t%.012,burst=t<.036 ? .76*exp(-170*r):.51*exp(-23*(t-.036))
    return burst*(noise()+.24*air())+.4*sin(tau*193*t)*exp(-27*t)
  })
  const hat=sample(.18,t=>air()*.49*exp(-31*t))
  const crash=sample(1.2,t=>(air()*.36+noise()*.31)*exp(-4.2*t))
  const sweep=sample(.4,t=>{
    const env=t/.4
    return (noise()*.6+sin(tau*(220*t+275*t*t))*.09)*env**2
  })
  const bass=sample(.72,t=>{
    const a=tau*55*t
    return (.8*sin(a)+.31*sin(2*a)+exp(-7*t)*(.23*sin(3*a)+.18*sin(4*a)+.08*sin(7*a)))*exp(-2.8*t)
  })
  const key=sample(1.7,t=>{
    const a=tau*440*t
    return (.63*sin(a+.59*sin(2*a)*exp(-10*t))+.24*sin(a*1.006)+.21*sin(2*a)*exp(-6*t))*exp(-3.3*t)
  })
  const synth=sample(2.5,t=>{
    const a=tau*220*t
    const v=(k:number)=>sin(k)+.37*sin(2*k)+.24*sin(3*k)+.16*sin(4*k)+.09*sin(6*k)
    return (v(a)+v(.994*a)+v(1.005*a))*.26*exp(-.79*t)
  })
  return {kick,clap,hat,crash,sweep,bass,key,synth}
}

export function createScore(ctx:AudioContext){
  const kit=instruments(ctx)
  const output=ctx.createGain()
  const mix=ctx.createGain()
  const space=ctx.createDelay(1)
  const echo=ctx.createGain()
  // Dotted-eighth slap with one quiet repeat, only on the lead notes.
  space.delayTime.value=step*3
  echo.gain.value=.24
  space.connect(echo).connect(mix)
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-9
  limiter.ratio.value=5
  limiter.knee.value=8
  limiter.attack.value=.004
  limiter.release.value=.12
  mix.connect(limiter).connect(output).connect(ctx.destination)
  output.gain.value=0

  function hit(buffer:AudioBuffer,time:number,gain:number,rate=1,pan=0,duration=1.5,delay=false){
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.playbackRate.value=rate
    const amp=ctx.createGain()
    const tail=Math.min(duration,buffer.duration/rate)
    const attack=buffer===kit.synth ? .025 : .002
    amp.gain.setValueAtTime(0,time)
    amp.gain.linearRampToValueAtTime(gain,time+attack)
    amp.gain.setValueAtTime(gain,time+tail*.76)
    amp.gain.linearRampToValueAtTime(0,time+tail)
    source.connect(amp)
    let node:AudioNode=amp
    if(pan && ctx.createStereoPanner){
      const stereo=ctx.createStereoPanner()
      stereo.pan.value=pan
      node=amp.connect(stereo)
    }
    node.connect(mix)
    if(delay)node.connect(space)
    source.start(time)
    source.stop(time+tail+.002)
  }
  const pitch=(note:number,base=69)=>2**((note-base)/12)
  let beat=0,when=0,timer=0,lastChange=-5,lastTap=-5,accent=0
  let style:Style='launch',requested:Style='launch'
  let changeAt=0,lastSweep=-5

  function playStep(at:number){
    const bar=Math.floor(beat/16),i=beat%16,chord=harmony[bar%8]
    const time=at+(i%2 ? .006 : 0)
    if(style!==requested && i%2===0 && at>=changeAt){
      style=requested
      if(at-lastChange>.85){
        hit(kit.crash,time,.134,.85)
        hit(kit.kick,time,.31,.76)
        lastChange=at
      }
    }
    const [drums,low,hook,arp]=arrangements[style]
    const half=style==='horizon'||style==='nocturne'
    const soft=style==='nocturne'||style==='glide'
    const lift=style==='flight'||style==='finale'
    const fill=bar%8===7 && i>=12
    const thin=bar%16===11||bar%16===12

    // Brief drum breaks leave space between phrases.
    if(!fill && (!thin||i===0) && drums[i]!=='-'){
      hit(kit.kick,time,drums[i]==='K' ? (soft ? .43 : .57) : .31)
    }
    if((half?i===8:i%8===4) && !thin)hit(kit.clap,time,.244)
    if(fill){
      hit(kit.clap,time,.07+.046*(i-12),.88+.055*(i-12),.15*(i-13))
      if(i===12)hit(kit.sweep,time,.124,.4/(4*step))
    }else if(!thin && (!half||i%2===0||i>12) && (i%2===0||lift||bar%2)){
      const open=i%4===2
      const velocity=open ? .125 : (i%2 ? .041 : .069)
      hit(kit.hat,time,velocity,open ? .94 : 1.4,open ? .3 : -.24,open ? .139 : .051)
    }
    if(i===0&&bar%8===0)hit(kit.crash,time,.13,.92)
    if(low[i]!=='-' && !fill && !thin){
      const interval=[0,12,7][Number(low[i])]
      hit(kit.bass,time,interval ? .19 : .31,pitch(chord[0]+interval,33),0,half ? .37 : .198)
    }

    // Wide chord pulses, displaced from the kick to leave room for the bass.
    if(i%(half||thin?8:4)===0){
      for(let n=1;n<=4;n++){
        hit(kit.synth,time+.064+n*.007,soft ? .072 : .093,pitch(chord[n],57),n%2===1 ? -.57 : .57,half||thin ? .78 : .387)
      }
    }
    if(arp[i]!=='-'&&!fill && !thin){
      const note=chord[Number(arp[i])]+(lift?12:0)
      hit(kit.key,time,lift ? .063 : .089,pitch(note),i%4<2 ? -.37 : .37,.244)
    }
    if(hook[i]!=='-' && !fill && (!thin||i<8) && (bar%16<8||bar%2===0)){
      const note=chord[5+Number(hook[i])]-(soft||bar%16>=8?12:0)
      hit(kit.key,time,soft ? .102 : .129,pitch(note),.055,.53,true)
      if(!half && !soft)hit(kit.synth,time,.078,pitch(note-12,57),-.09,.246)
    }
  }
  function schedule(){
    const now=ctx.currentTime
    // A slow frame should skip past overdue beats, never burst them at once.
    if(when<now) {
      const gap=Math.ceil((now-when)/step)
      beat+=gap
      when+=gap*step
    }
    while(when<now+.155){
      playStep(when)
      beat++
      when+=step
    }
  }
  function fade(level:number){
    const now=ctx.currentTime
    output.gain.setTargetAtTime(level,now,level ? .038 : .012)
  }
  function stop(){
    window.clearInterval(timer)
    timer=0
    fade(0)
  }
  return {
    start(){
      if(timer)return
      style=requested
      // Preserve scheduled tails on quick video or mute toggles.
      when=Math.max(when,ctx.currentTime+.028)
      fade(.56)
      schedule()
      timer=window.setInterval(schedule,36)
    },
    stop,
    select(section:string,category:number){
      const next=section==='sectors'?categories[category]||categories[0]:sections[section]||'launch'
      if(next===requested)return
      requested=next
      changeAt=ctx.currentTime+.095
      if(timer && ctx.currentTime-Math.max(lastChange,lastSweep)>.85 && requested!==style){
        lastSweep=ctx.currentTime
        hit(kit.sweep,ctx.currentTime+.006,.135,1.8)
      }
    },
    tap(){
      const time=ctx.currentTime+.01
      if(!timer || time-lastTap<.19)return
      lastTap=time
      const chord=harmony[Math.floor(Math.max(0,beat-2)/16)%8]
      const index=accent++%3
      const note=chord[1+index]
      hit(kit.key,time,.132,pitch(note+12),-.18,.155)
      hit(kit.key,time+.074,.078,pitch(chord[2+index]+12),.18,.135,true)
    }
  }
}
