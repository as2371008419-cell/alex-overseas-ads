"use client";
import {useEffect, useRef, useState} from "react";
import { ArrowUpRight, ArrowUp, X } from 'lucide-react';
import {type Goal} from './content';
import Consult from './Consult';
import Estimate from './Estimate';
import Hero from './Hero';
import Opening,{Outlook,Wordmark} from './Opening';
import OrbitHero from './OrbitHero';

import Compare from './Compare';
import Market from './Market';
import {MotionConfig} from 'motion/react';
import MotionDetails from './MotionDetails';
import Soundtrack from './Soundtrack';

const links=[
  ['market','投放做什么'],['demand','为什么选它'],['sectors','行业与品类'],['path','发展方向'],
  ['salary','市场薪资'],['hiring','岗位与要求'],['structure','年包试算'],['services','陪跑案例'],['plans','套餐价格']
]
const groups=[['market','了解投放'],['sectors','行业与品类'],['salary','市场薪资'],['hiring','岗位要求'],['services','陪跑案例'],['plans','套餐价格']]
function groupFor(section:string){
  return ({demand:"market",path:"sectors",structure:"hiring"} as Record<string,string>)[section]||section
}
function Brand(){
  return <a href="#home" className="brand" aria-label="Alex的海外投放陪跑首页"><Wordmark/><strong>海外投放陪跑</strong></a>
}
function Plans({ask}:{ask:(g:Goal)=>void}){
  return <section className="pricing" id="plans"><div className="area wrap deck">
    <div className="chapter">
      <div className="eyeline">08　/　陪跑方案</div>
      <div><h2>实习和正职，<br/>陪跑怎么收费？</h2><p className="lead">实习和正职都包含八项陪跑服务。选你这次想拿到的 Offer，看看什么时候付、要付多少。</p></div>
    </div>
    <div className="plans">
      <article>
        <h3><small>01 / Internship</small>实习陪跑</h3>
        <p>适合在校找第一段实习。一起把社团或课程经历写成项目，再做一页广告分析，练好英文开场和基础数据题。</p>
        <div className="price"><strong><small>¥</small>899</strong>总费用</div>
        <ul><li><b>报名时</b><span>支付定金 ¥400</span></li><li><b>接受 Offer 后</b><span>补齐尾款 ¥499</span></li></ul>
        <button className="pill blue" onClick={()=>ask('实习陪跑')}>咨询实习陪跑</button>
      </article>
      <article className="fulltime">
        <h3><small>02 / Full-time</small>正职陪跑</h3>
        <p>适合准备校招或全职入职。重点练成本异常排查、预算取舍和业务面追问，再一起比较录用条件。</p>
        <div className="price"><strong>40<small>%</small></strong>按 Offer 税前月薪计一次</div>
        <ul><li><b>报名时</b><span>定金 ¥799 抵扣总价</span></li><li><b>首月工资发放后</b><span>补齐差额</span></li></ul>
        <button className="pill blue" onClick={()=>ask('正职陪跑')}>咨询正职陪跑</button>
      </article>
    </div>
    <Estimate/>
    <p className="paymentNote">两种方案的定金都抵扣总费用。试算金额仅供参考，不会保存你输入的月薪。</p>
  </div></section>
}

function Film({close}:{close:()=>void}){
  const [ended,finish]=useState(false)
  const video=useRef<HTMLVideoElement>(null)
  function follow(event:React.MouseEvent<HTMLAnchorElement>){
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    const hash=event.currentTarget.hash
    event.preventDefault()
    close()
    // Let the native dialog restore focus and the scrollbar first. A jump of
    // several screen lengths can otherwise race with that focus restoration.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const dest=document.getElementById(hash.slice(1))
      if(!dest)return
      if(location.hash!==hash)try{history.pushState(null,"",hash)}catch{ /* Local file mode */ }
      dest.setAttribute("tabindex","-1")
      dest.focus({preventScroll:true})
      dest.scrollIntoView({block:"start",behavior:"instant"})
    }))
  }
  return <>
    <video ref={video} controls={!ended} autoPlay playsInline src="/intro.mp4" poster="/audition-mobile.jpg" aria-label="Alex的海外投放陪跑 · 《渡海录》第一话，时长 1 分 36 秒，含中文对白和字幕" onEnded={()=>finish(true)} onPlay={()=>finish(false)}/>
    {ended&&<div className="filmEnd">
      <h2>换你来答，选哪条广告？</h2>
      <div>
        <a href="#services" onClick={follow}>看陪跑示范</a>
        <a href="#plans" onClick={follow}>查看费用</a>
        <button onClick={()=>{if(video.current){video.current.currentTime=0;finish(false);void video.current.play().catch(()=>{})}}}>再看一遍</button>
      </div>
    </div>}
  </>
}

export default function Home(){
  const [scene,setScene]=useState("")
  const [example,setExample]=useState<number|null>(null)
  const [category,choose]=useState(0)
  const bar=useRef<HTMLElement>(null)
  const menu=useRef<HTMLDialogElement>(null)
  const [current,setCurrent]=useState("home"),[raised,raise]=useState(false),[open,toggle]=useState(false);

  const [modal,setModal]=useState<Goal|'film'|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  function show(what:Goal|'film'){
    menu.current?.close()

    setModal(what)
  }
  function close(){dialog.current?.close();setModal(null)}
  useEffect(()=>{
    setScene(new URLSearchParams(location.search).get('scene')||'')
    const update=()=>{
      if(bar.current)bar.current.classList.toggle("moving",scrollY>32)
      raise((document.getElementById("hiring")?.getBoundingClientRect().top??Infinity)<56);
      const active=links.filter(([hash])=>(document.getElementById(hash)?.getBoundingClientRect().top??Infinity)<window.innerHeight*.33);
      setCurrent(active[active.length-1]?.[0]||"home");
    };
    update();document.addEventListener("scroll",update,{passive:true});
    window.addEventListener('resize',update)
    return ()=>{document.removeEventListener("scroll",update);window.removeEventListener("resize",update)}
  },[scene]);
  useEffect(()=>{
    if(modal){
      dialog.current?.showModal();
      document.body.style.overflow="hidden";
      return ()=>{document.body.style.overflow=""}
    }
  },[modal]);
  return <MotionConfig reducedMotion="user">
    <MotionDetails/>
    <header ref={bar} className={"mast"+(raised?" paperNav":"")+(scene==='cloth'?" clothNav":"")}>
      <div className="mastInner">
        <Brand/>
        <nav className="quickNav" aria-label="主导航">{groups.map(([id,label])=><a aria-current={groupFor(current)===id?'location':undefined} href={'#'+id} key={id}>{label}</a>)}<a href="./academy/index.html" className="studyLink">学习与考试 <ArrowUpRight size={13}/></a></nav>
        <Soundtrack section={current} filmOpen={modal==="film"||example!==null}/>
        <button className="askAlex" onClick={()=>show("还没决定")}>微信咨询 <ArrowUpRight size={15}/></button>
        <button className="openMenu" aria-label="打开菜单" aria-controls="chapters" aria-expanded={open} onClick={()=>{menu.current?.showModal();toggle(true)}}><i/><i/></button>
      </div>
    </header>
    <dialog ref={menu} className="chapters" id="chapters" onClose={()=>toggle(false)} aria-label="全站目录" onClick={e=>{if(e.target===e.currentTarget)menu.current?.close()}}>
      <div>
        <div className="menuHeading"><Wordmark/><button aria-label="关闭菜单" onClick={()=>menu.current?.close()}><X size={22}/></button></div>
        <nav aria-label="页面目录">
          <a href="./academy/index.html" className="studyLink"><small>GO</small>海外投放学习与考试<ArrowUpRight size={21}/></a>
          {links.map(([id,label],i)=><a href={'#'+id} key={id} onClick={()=>menu.current?.close()}><small>{String(i+1).padStart(2,"0")}</small>{label}<ArrowUpRight size={21}/></a>)}
        </nav>
        <button className="askAlex" onClick={()=>show("还没决定")}>微信咨询 <ArrowUpRight size={16}/></button>
      </div>
    </dialog>
    <main>
      {['1','2','3','cloth'].includes(scene)?<>
        {scene==="cloth"?<Hero watch={()=>show("film")}/>:<OrbitHero watch={()=>show("film")}/>}
        <div id="market" className="altOutlook"><Outlook/></div>
      </>:<Opening choose={choose} watch={()=>show("film")}/>}
      <Market category={category} choose={choose}/>
      <Compare example={example} setExample={setExample}/>
      <Plans ask={show}/>
    </main>
    <footer><div className="wrap"><Brand/><button className="footerTalk" onClick={()=>show("还没决定")}>微信联系 Alex <ArrowUpRight size={15}/></button><a href="#home">回到顶部 <ArrowUp size={16}/></a></div></footer>
    <dialog ref={dialog} className={modal==="film"?"film portraitFilm":""} aria-label={modal==="film"?"陪跑介绍视频":"微信咨询"} onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
      <div className="modalInner">
        <button className="dismiss" aria-label="关闭" onClick={close}><X size={20}/></button>
        {modal==="film"?<Film close={close}/>:modal?<Consult initial={modal}/>:null}
      </div>
    </dialog>
  </MotionConfig>
}
