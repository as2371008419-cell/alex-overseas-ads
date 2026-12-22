"use client";
import {motion,useMotionValue,useReducedMotion,useSpring,useTransform} from "motion/react";
import type {PointerEvent,ReactNode} from "react";

export default function AdSurface({ad,lang,selected,onChoose,children}:{ad:number,lang:string,selected:boolean,onChoose:()=>void,children:ReactNode}){
  const reduce=useReducedMotion()
  const x=useMotionValue(0),y=useMotionValue(0)
  const opts={stiffness:228,damping:21,mass:.55}
  const sx=useSpring(x,opts),sy=useSpring(y,opts)
  const rx=useTransform(sy,[-1,1],[9,-9]),ry=useTransform(sx,[-1,1],[-13,13])
  const glow=useTransform(()=> 'radial-gradient(circle at '+(50+sx.get()*45)+'% '+(50+sy.get()*48)+'%,#ffffff42,transparent 60%)')
  function track(e:PointerEvent<HTMLButtonElement>){
    if(reduce||e.pointerType!=='mouse')return
    const rect=e.currentTarget.parentElement!.getBoundingClientRect()
    x.set(2*(e.clientX-rect.left)/rect.width-1)
    y.set(2*(e.clientY-rect.top)/e.currentTarget.offsetHeight-1)
  }
  function reset(){x.set(0);y.set(0)}
  return <motion.button type="button" className="adFrame" lang={lang} aria-label={'选择广告素材 '+(ad?'B':'A')} aria-pressed={selected}
    onPointerMove={track} onPointerLeave={reset} onPointerCancel={reset} onBlur={reset} onClick={onChoose}
    style={{rotateX:rx,rotateY:ry,transformPerspective:920}}
    animate={{scale:selected?1.025:1,y:selected?-6:0}}
    whileHover={{scale:1.04,y:-8}} whileTap={{scale:.97}} transition={{type:'spring',stiffness:290,damping:22}}>
    {children}<motion.i className="gloss" style={{background:glow}}/>
  </motion.button>
}
