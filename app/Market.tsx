"use client"
import {useState,useEffect} from 'react'
import {ArrowDown,ArrowUpRight, GraduationCap, ChartNoAxesCombined, Milestone} from 'lucide-react'
import PullFrame from "./PullFrame"
import {Career,PayDetails} from './Comp'
import Sectors from './Sectors'
import PayData from './PayData'
import JobBrowser from './PayOffers'
import jobs from './jobs.json'

export default function Market({category,choose}:{category:number;choose:(n:number)=>void}){
  const [preset,setPreset]=useState<{category:string;track?:string}>({category:''})
  useEffect(()=>{
    function openInternships(){
      if(location.hash!=='#internships')return
      setPreset({category:'',track:'实习'})
      requestAnimationFrame(()=>document.getElementById('internships')?.scrollIntoView({block:'start',behavior:'instant'}))
    }
    openInternships()
    window.addEventListener('hashchange',openInternships)
    return ()=>window.removeEventListener('hashchange',openInternships)
  },[])
  return <div className="guide">
    <section className="deck demand" id="demand">
      <PullFrame variant="demand">
        <div className="eyeline">02　/　为什么选海外投放</div>
        <h2 className="display">选第一份工作，<br/>先看这三件事。</h2>
      </PullFrame>
      <div className="proof" data-fade="">
        <article><GraduationCap/><small>专业不对口，能进吗？</small><h3>有些岗位<br/>不限专业。</h3>
          <p>三七互娱的校招看重数据分析。没操作过广告账户，可以先用社团招新的记录，展示你怎么判断哪个渠道更有效。</p>
          <a href="https://www.nowcoder.com/jobs/detail/460085" rel="noreferrer" target="_blank">看往期校招要求 <ArrowUpRight/></a></article>
        <article><ChartNoAxesCombined/><small>毕业时，能拿多少？</small><h3>1.3–2 万元<em> / 月</em><br/><span>校招也有机会。</span></h3>
          <p>趣加北京游戏投放岗的 2027 届校招标注 13 薪，折算年包约 16.9–26 万元。这是单个岗位的报价。</p>
          <a href="#hiring" onClick={()=>setPreset({category:'',track:'校招'})}>对比校招报价 <ArrowDown/></a></article>
        <article><Milestone/><small>做几年，能往哪儿走？</small><h3>增长、产品，<br/>还有 GTM。</h3>
          <p>会找用户，也能继续研究用户为什么留下、产品哪里难用、下一个国家怎么选。这些经验能帮你准备转岗。</p>
          <a href="#path">看五种发展方向 <ArrowDown/></a></article>
      </div>
      <div className="trendNote"><span>招聘趋势</span><p>前程无忧统计，2026 年一季度，电商行业里职位名称含“跨境”“海外业务”等词的岗位同比增加近两成。这个数字覆盖多种岗位，投放岗的机会还要看企业预算和具体品类。</p><a href="https://vapp.grrb.com.cn/webDetails/news?id=13886506&tenantId=124" target="_blank" rel="noreferrer">工人日报 <ArrowUpRight size={15}/></a></div>
    </section>
    <Sectors current={category} choose={choose} filter={category=>setPreset({category})}/>
    <Career/>
    <section id="salary" className="payStage acPay">
      <div className="deck">
        <div className="eyeline">05　/　市场薪资</div>
        <h2 className="display">经验不同，<br/>薪资能差多少？</h2>
        <p className="subline">先看 120 条招聘报价的整体分布。还在读大学？<a className="internJump" href="#internships" onClick={()=>setPreset({category:'',track:'实习'})}>查看千人企业的实习日薪 <ArrowDown size={16}/></a></p>
        <PayData/>
      </div>
    </section>
    <div className="lightZone">
      <JobBrowser preset={preset} rows={jobs}/>
      <PayDetails/>
    </div>
  </div>
}
