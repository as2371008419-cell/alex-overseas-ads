"use client";
import {useEffect,useRef,useState} from 'react'
import {Play, RotateCcw} from 'lucide-react'
import type {mountFabric} from './cloth/control'

export function Fabric({replay=false}:{replay?:boolean}){
  const host=useRef<HTMLDivElement>(null)
  const surface=useRef<ReturnType<typeof mountFabric>>(undefined)
  const [ready,show]=useState(false)
  useEffect(()=>{
    let active=true
    import('./cloth/control').then(({mountFabric})=>{
      if(active&&host.current)surface.current=mountFabric(host.current,()=>show(true))
    }).catch(()=>{if(active)show(false)})
    return ()=>{active=false;surface.current?.dispose();surface.current=undefined}
  },[])
  return <>
    <div className={'fabric'+(ready?' woven':'')} ref={host} aria-hidden="true"/>
    {replay&&ready&&<button type="button" className="reweave" onClick={()=>surface.current?.replay()} aria-label="重播布面动画" title="重播布面动画"><RotateCcw size={17}/></button>}
  </>
}
export default function Hero({watch}:{watch:()=>void}){
  return <section id="home" className="loom">
    <Fabric replay/>
    <div className="loomCopy">
      <h1>海外广告投放<span>职业陪跑</span></h1>
      <p>我是 <b>Alex</b>，陪你准备实习和校招。<br/>一起拆解海外广告，改简历，练面试。</p>
      <div className="actions">
        <a className="pill" href="#services">看陪跑示范</a>
        <button className="watch" title="观看 96 秒求职漫剧《渡海录》" onClick={watch}><i><Play size={11} strokeWidth={1.6} fill="currentColor"/></i>看《渡海录》</button>
      </div>
    </div>
  </section>
}
