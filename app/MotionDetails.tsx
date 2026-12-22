"use client"
import {useEffect} from "react"
import {motion,useScroll,useSpring,useReducedMotion} from "motion/react"

export default function MotionDetails(){
  const reduce=useReducedMotion()
  const {scrollYProgress}=useScroll()
  const progress=useSpring(scrollYProgress,{mass:.4,stiffness:250,damping:22})
  useEffect(()=>{
    if(reduce||typeof IntersectionObserver==="undefined")return
    const observer=new IntersectionObserver(entries=>{
      for(const {isIntersecting,target} of entries){
        if(!isIntersecting)continue
        observer.unobserve(target)
        target.setAttribute("data-arrived","")
      }
    },{rootMargin:"0px 0px -3% 0px"})
    document.querySelectorAll('.guideHeading,[data-fade],.chapter,.report,.costChart,.sectorArt,.mentor,.caseHeading,.revision,.interviewBody,.closing .wrap').forEach(el=>observer.observe(el))
    const frames=new IntersectionObserver(entries=>{
      for(const {isIntersecting,target} of entries)target.toggleAttribute('data-in-view',isIntersecting)
    },{rootMargin:"0px 0px -9% 0px"})
    document.querySelectorAll('.outlookScene,.pull-demand').forEach(el=>frames.observe(el))
    return ()=>{observer.disconnect();frames.disconnect()}
  },[reduce])
  return <motion.div className="readingLine" aria-hidden="true" style={{scaleX:reduce?scrollYProgress:progress}}/>
}
