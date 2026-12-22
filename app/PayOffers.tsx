"use client"
import { useState } from "react"
import { ArrowUpRight } from "lucide-react"

type Quote=[company:string,type:"校招"|"社招"|"实习",city:string,title:string,stage:string,min:number,max:number,months:number,url:string]
const listings:Quote[]=[
  ["三七互娱","校招","广州","海外广告优化师","2027 届",15,25,15,"https://www.nowcoder.com/jobs/detail/460085"],
  ["三七互娱","社招","广州","海外游戏广告投放","3–5 年",15,30,15,"https://www.zhipin.com/zhaopin/61a185add221a31c1nd-39y4EQ~~/"],
  ["趣加 FunPlus","校招","北京","海外广告投放优化师","2027 届",13,20,13,"https://www.nowcoder.com/jobs/detail/467263"],
  ["趣加 FunPlus","社招","杭州","海外投放优化师","3–5 年",20,40,15,"https://www.zhipin.com/zhaopin/46d006ee6340c1e1031y2di-Fg~~/"],
  ["麦吉太文","校招","北京","海外游戏广告优化师","2027 届",10,15,12,"https://www.nowcoder.com/jobs/detail/457876"],
  ["麦吉太文","社招","北京","海外游戏投放","1–3 年",20,40,15,"https://www.zhipin.com/zhaopin/55b6fc9c7c6d9be61nB62NS0FQ~~/"],
  ["昆仑万维","校招","北京","市场运营（含海外投放）","2027 届",20,40,13,"https://www.nowcoder.com/jobs/detail/464798"],
  ["点点互动","校招","北京","海外广告投放","2025 届",10,15,14,"https://www.nowcoder.com/jobs/detail/349970"],
  ["胜加科技","校招","杭州","海外投放优化师","2026 届",6,8,12,"https://www.nowcoder.com/jobs/detail/433603?urlSource=sitemap"],
  ["网易","社招","杭州","海外广告投放优化师","3–5 年",20,40,16,"https://www.zhipin.com/zhaopin/2ac59190a76ea7293nZ_09y8/"],
  ["字节跳动","社招","北京","增长营销专家（国际化短视频投放）","3–5 年",30,60,15,"https://www.zhipin.com/zhaopin/9bb4099e95f30e7d1nZ63Nm0GA~~/"],
  ["美团","社招","上海","境外广告投放专家","5–10 年",40,60,16,"https://www.zhipin.com/zhaopin/3f86847d3822102a0nV52ty-Fg~~/"],
  ["吉比特","社招","深圳","海外广告投放主管","3–5 年",30,40,16,"https://www.nowcoder.com/jobs/detail/120939"],
  ["友塔游戏","社招","上海","海外广告投放师","1–3 年",15,30,14,"https://www.zhipin.com/zhaopin/23cf0df272bf2b651XJ-39W6/"],
  ["原生益动","社招","成都","海外广告优化师","1–3 年",5,8,12,"https://www.nowcoder.com/jobs/detail/402001"],
  ["微派","社招","武汉","广告优化师（含国内投放）","1–3 年",10,15,12,"https://mnowpick.nowcoder.com/m/detail/index?jobId=299419"],
  ["美团","实习","北京","海外效果广告投放实习生","每周 5 天，3 个月",200,250,0,"https://www.shixiseng.com/intern/inn_dgrwly1mol8s?pcm=pc_SearchList"],
  ["微幕光影","实习","杭州","海外短剧投放实习生","每周 5 天，3 个月",120,180,0,"https://www.shixiseng.com/intern/inn_fowcnzxkv6jp?pcm=pc_SearchList"]
]
const paired=listings.filter(q=>q[1]==="校招" && listings.some(s=>s[0]===q[0]&&s[1]==="社招"))
const unit=(v:number)=>v/10

function Rate({item}:{item:Quote}){
  const [,type,city,title,stage,low,high,months,url]=item
  const perDay=type==="实习"
  const source=url.includes('zhipin')?'BOSS 直聘':url.includes('shixiseng')?'实习僧':'牛客'
  return <a href={url} target="_blank" rel="noreferrer" className="acPayRate" title={source+' · '+title}>
    <span className="rateType">{type} · {city} · {stage}</span>
    <span className="ratePrice"><b>{perDay?low:low*months/10}–{perDay?high:high*months/10}</b> {perDay?'元/天':'万/年'} <ArrowUpRight size={16}/></span>
    {!perDay&&<span>{unit(low)}–{unit(high)} 万/月 × {months} 薪</span>}
    <span>{title}</span>
  </a>
}

function Row({company,quotes}:{company:string,quotes:Quote[]}){
  return <li><h4>{company}</h4>{quotes.map(item=><Rate key={item[8]} item={item}/>)}</li>
}

export default function PayOffers(){
  const [group,setGroup]=useState("全部")
  const full=group==="全部"
  const rest=listings.filter(([name,type])=>full?type==="实习"||!paired.some(r=>r[0]===name):type===group)
  return <div className="acPayQuotes" data-fade="">
    <h3><span>大厂校招和社招，</span><span>年包有多少？</span></h3>
    <p>月薪乘以招聘页标注的薪数，就能估算年包。比如 1.5 万元 × 15 薪，每年约 22.5 万元。</p>
    <div className="acPayToolbar">
      <div className="acPayFilter" role="group" aria-label="按薪资样本类型筛选">
        {["全部","校招","社招","实习"].map(type=>
          <button key={type} type="button" aria-pressed={group===type} onClick={()=>setGroup(type)}>{type}</button>)}
      </div>
      <span aria-live="polite">{full?listings.length:rest.length} 份报价</span>
    </div>
    {full&&<ul className="packagePairs">{paired.map(q=>
      <Row key={q[0]} company={q[0]} quotes={[q,listings.find(s=>s[0]===q[0]&&s[1]==="社招")!]}/>
    )}</ul>}
    <details key={group} className="offerRest" open={!full}>
      <summary>{full?'展开网易、字节跳动、美团等 '+rest.length+' 份报价':group+(group==='实习'?'日薪':'年包')+' · 点击报价查看来源'}</summary>
      <ul className="packageSingles">{rest.map(q=><Row key={q[8]} company={q[0]} quotes={[q]}/>)}</ul>
    </details>
    <p className="acPayNote">点报价可查来源，包含往期岗位。不同城市和职级的报价只作参考。额外薪数、股票和补贴以书面 Offer 为准。</p>
  </div>
}
