"use client";
import {useEffect,useRef,useState} from "react";
import {Pause,Play,RotateCcw,MoveHorizontal} from "lucide-react";
import {motion,useReducedMotion} from "motion/react";
import type {mountOrbit} from "./orbit/interaction";

const scenes=["亚太","北美","欧洲"];
export default function OrbitHero({watch}:{watch:()=>void}){
  const el=useRef<HTMLCanvasElement>(null);
  const control=useRef<ReturnType<typeof mountOrbit>>(undefined);
  const [index,choose]=useState(0),[manual,setManual]=useState(false);
  const [ready,show]=useState(false),[paused,pause]=useState(false);
  const reduce=useReducedMotion()
  useEffect(()=>{
    let alive=true;
    const scene=Number(new URLSearchParams(location.search).get("scene"))
    const start=scene===3||scene===2 ? scene-1 : 0
    choose(start)
    import("./orbit/interaction").then(({mountOrbit})=>{
      if(alive&&el.current){
        control.current=mountOrbit(el.current,()=>show(true),()=>setManual(true),start)
      }
    }).catch(()=>show(false))
    return ()=>{alive=false;control.current?.dispose();control.current=undefined}
  },[])
  function select(i:number,replay=false){
    setManual(false);choose(i)
    if(replay){pause(false);control.current?.pause(false)}
    control.current?.next(i,replay)
  }
  return <section id="home" className="hero">
    <div className="showcase">
      <div className="heroText">
        <h1>海外广告投放<wbr/><span>职业陪跑</span></h1>
        <p>从看懂第一条海外广告开始，<span>我陪你准备实习与校招。</span></p>
        <div className="actions">
          <a className="pill blue" href="#services">看陪跑示范</a>
          <button className="watch" title="观看 96 秒求职漫剧《渡海录》" onClick={watch}>看《渡海录》<i><Play size={11} strokeWidth={1.6} fill="currentColor"/></i></button>
        </div>
      </div>
      <div className={'art'+(ready?' ready':'')}>
        <img src="/orbit.webp" alt="蓝色纸飞机飞过广告数据柱状图和立体地球" width={2000} height={1064} fetchPriority="high" aria-hidden={ready}/>
        <canvas ref={el} tabIndex={ready?0:-1} role="slider" aria-label="地球经度" aria-describedby="orbitHelp" aria-hidden={!ready} aria-valuemin={-180} aria-valuemax={180} aria-valuenow={105}/>
      </div>
      <div className="reel" hidden={!ready}>
        <span className="gesture" id="orbitHelp"><MoveHorizontal size={17}/>左右拖动地球<span className="keyboard">，或用方向键旋转</span></span>
        <div className="switchZone" role="group" aria-label="切换地球视角">
          {scenes.map((v,i)=><button key={v} aria-pressed={!manual&&i===index} onClick={()=>select(i)}>
            {!manual&&i===index&&<motion.i layoutId="orbit" transition={{type:"spring",stiffness:400,damping:32}}/>}<span>{v}</span>
          </button>)}
        </div>
        <div className="motionControls">
          {!reduce&&<button onClick={()=>{pause(!paused);control.current?.pause(!paused)}} title={paused?'继续动画':'暂停动画'} aria-label={paused?'继续动画':'暂停动画'}>{paused?<Play size={15} fill="currentColor"/>:<Pause size={15} fill="currentColor"/>}</button>}
          <button title={reduce?"还原视角":"重播开场"} aria-label={reduce?"还原视角":"重播开场"} onClick={()=>select(index,true)}><RotateCcw size={16}/></button>
        </div>
      </div>
    </div>
  </section>
}
