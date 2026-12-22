"use client"

import { useEffect, useRef, useState } from "react"
import { createScore } from "./score"

const storageKey="alex-overseas-ads.music"
type Playback="ready"|"playing"|"muted"|"unsupported"

function connectMusic(report:(state:Playback)=>void){
  const Context=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
  if(!Context){
    report("unsupported")
    return
  }

  let ctx:AudioContext|undefined, score:ReturnType<typeof createScore>|undefined
  let closed=false, away=false, film=false, enabled=true, section="home"
  let suspendTimer=0
  try{ enabled=window.localStorage.getItem(storageKey)!=="off" }catch{ /* Private browsing. */ }

  const library=document.querySelector("dialog.player")
  const page=document.querySelector(".sectorControl [aria-live]")
  const category=()=>Math.max(0,parseInt(page?.textContent||"1",10)-1)
  const allowed=()=>enabled && !away && !document.hidden && !film && !library?.querySelector("video")

  function silence(){
    score?.stop()
    report(enabled?"ready":"muted")
    if(ctx?.state==="running"&&!suspendTimer){
      // Fade before suspending to avoid a pop, even on fast modal changes.
      suspendTimer=window.setTimeout(()=>{
        suspendTimer=0
        if(!closed&&!allowed())void ctx?.suspend().then(()=>{
          if(!closed&&allowed())sync()
        }).catch(()=>{})
      },document.hidden||away?0:65)
    }
  }

  function stateChanged(){
    if(closed||!ctx)return
    if(!allowed()){silence();return}
    if(ctx.state!=="running"){
      score?.stop()
      report("ready")
      return
    }
    score??=createScore(ctx)
    score.select(section,category())
    score.start()
    report("playing")
  }

  function sync(){
    if(closed)return
    if(!allowed()){silence();return}
    window.clearTimeout(suspendTimer)
    suspendTimer=0
    try{
      if(!ctx||ctx.state==="closed"){
        score=undefined
        ctx=new Context()
        ctx.onstatechange=stateChanged
      }
      // A first visit can leave resume() pending until a trusted gesture.
      if(ctx.state!=="running")void ctx.resume().catch(()=>{})
      stateChanged()
    }catch{report("ready")}
  }

  function toggle(){
    enabled=!(enabled&&ctx?.state==="running")
    try{ window.localStorage.setItem(storageKey,enabled?"on":"off") }catch{ /* Keep the in-memory preference. */ }
    sync()
  }

  function interact(event:Event){
    if(!enabled||!(event.target instanceof Element)||event.target.closest(".soundtrack,video"))return
    if(ctx?.state!=="running" && allowed())sync()
    if(event.type==="click" && event.target.closest(".field,.sectorOptions button,.sectorTiles button,.acPayFilter button,.rolesTabs button,.topicSwitch button")){
      score?.tap()
    }
  }

  // These two nodes are stable across clip changes and smooth scrolling.
  const clips=new MutationObserver(sync)
  if(library)clips.observe(library,{childList:true,subtree:true})
  const position=new MutationObserver(()=>score?.select(section,category()))
  if(page)position.observe(page,{characterData:true,childList:true,subtree:true})

  const gestures=["pointerdown","pointerup","touchend","keydown","click"]
  const hide=()=>{away=true;sync()}
  const show=()=>{away=false;sync()}
  gestures.forEach(type=>document.addEventListener(type,interact,{passive:true,capture:true}))
  document.addEventListener("visibilitychange",sync)
  window.addEventListener("pagehide",hide)
  window.addEventListener("pageshow",show)
  queueMicrotask(sync)
  return {
    toggle,
    select(next:string){
      section=next
      score?.select(next,category())
    },
    setFilm(open:boolean){
      if(film===open)return
      film=open
      sync()
    },
    dispose(){
      closed=true
      window.clearTimeout(suspendTimer)
      gestures.forEach(type=>document.removeEventListener(type,interact,true))
      document.removeEventListener("visibilitychange",sync)
      window.removeEventListener("pagehide",hide)
      window.removeEventListener("pageshow",show)
      clips.disconnect()
      position.disconnect()
      score?.stop()
      if(ctx){ctx.onstatechange=null;void ctx.close().catch(()=>{})}
    }
  }
}

const styles=`
.soundtrack{display:inline-flex;flex:none;align-items:center;justify-content:center;color:inherit;gap:7px;height:38px;width:76px;border-radius:28px;font-size:13px;line-height:1;white-space:nowrap}
.soundtrack:hover{background:color-mix(in srgb,currentColor 9%,transparent)}
.soundtrack:disabled{opacity:.5;cursor:default}
.soundtrack .soundBars{display:flex;position:relative;width:18px;height:18px;align-items:center;justify-content:center;gap:2px}
.soundBars i{height:14px;width:2px;background:currentColor;border-radius:4px;transform:scaleY(.5)}
.soundBars i:nth-child(1),.soundBars i:nth-child(5){height:9px}
.soundBars i:nth-child(3){height:18px}
.soundtrack[aria-pressed=true] .soundBars i{transform:scaleY(.8)}
.soundtrack[aria-pressed=false] .soundBars:after{content:"";width:1.5px;height:21px;position:absolute;background:currentColor;border-radius:10px;transform:rotate(45deg)}
.soundtrack[data-state=ready] .soundBars:after{display:none}
.soundtrack[data-state=ready] .soundBars i{transform:scaleY(.69)}
@media (prefers-reduced-motion:no-preference) {
 .soundtrack[aria-pressed=true] .soundBars i{animation:alexSound .9375s ease-out infinite}
 .soundtrack .soundBars i:nth-child(2){animation-delay:-.234375s}
 .soundtrack .soundBars i:nth-child(3){animation-delay:-.1171875s}
 .soundtrack .soundBars i:nth-child(4){animation-delay:-.46875s}
 .soundtrack .soundBars i:nth-child(5){animation-delay:-.703125s}
 @keyframes alexSound {0%,100%{transform:scaleY(.93)}22%,68%{transform:scaleY(.32)}39%{transform:scaleY(.78)}81%{transform:scaleY(.57)}}
}
@media(max-width:1179px){
 .soundtrack{width:32px;height:36px;gap:0}
 .soundtrack .soundLabel{display:none}
}
`

export default function Soundtrack({section,filmOpen}:{section:string;filmOpen:boolean}){
  const control=useRef<ReturnType<typeof connectMusic>>(undefined)
  const [state,report]=useState<Playback>("ready")
  useEffect(()=>{
    const player=connectMusic(report)
    control.current=player
    return ()=>player?.dispose()
  },[])
  useEffect(()=>{control.current?.select(section)},[section])
  useEffect(()=>{control.current?.setFilm(filmOpen)},[filmOpen])
  const live=state==="playing"
  const label=live?"关闭背景音乐":state==="unsupported"?"当前浏览器不支持背景音乐":"开启背景音乐"
  return <>
    <style>{styles}</style>
    <button className="soundtrack" type="button" title={label} aria-label={label}
      data-state={state} disabled={state==="unsupported"} aria-pressed={live}
      onClick={()=>control.current?.toggle()}>
      <span className="soundBars" aria-hidden="true"><i/><i/><i/><i/><i/></span>
      <span className="soundLabel">{live?"音乐":state==="muted"?"已静音":state==="unsupported"?"无音频":"开音乐"}</span>
    </button>
  </>
}
