"use client"
import {useState} from "react"
import {AudioLines, CheckCircle2, Download, RotateCcw} from "lucide-react"
import AdSurface from "./AdSurface"

const markets=[
  {
    id:"us", place:"美国", lang:"en", title:"跑得快，还是跑得完？",
    hook:["Find your\nfastest mile.","Your first mile.\nAt your pace."],cta:"Start your free trial",
    labels:["刷新一英里纪录","按自己的节奏跑"],clicks:[600,400],trials:[12,24],
    brief:"A 用跑鞋特写吸引想突破个人纪录的人。B 让新手看到，第一英里也能按自己的速度跑。",
    reason:"A 的点击率更高，但 600 次点击只带来 12 次试用。B 用更少的点击带来两倍试用，单次成本只有 A 的一半。",
    test:"保留 B 的晨跑画面，对照原版和「Need a walk break?」两个开场。只换第一句，保持受众、预算和试用入口一致。"
  },
  {
    id:"jp", place:"日本",lang:"ja",title:"记录配速，还是有人陪跑？",
    hook:["自分のペースを\n記録しよう。","最初の1キロを、\n一緒に。"],cta:"無料で試す",
    labels:["记录自己的配速","一起跑第一个一公里"],clicks:[400,600],trials:[20,15],
    brief:"A 直接展示记录配速的用途。B 从陪伴感切入，把距离改成一公里，让第一次尝试更具体。",
    reason:"B 多拿到 200 次点击，开始试用的人却少了 5 位。A 的点击后试用率达到 5%，每次试用少花 4 美元。",
    test:"保留 A 的原版，另做一版把前三秒换成跑后配速曲线。保持文案和受众不变，观察功能演示能否带来更多试用。"
  }
]
type Market=typeof markets[number]
const spend=240, impressions=20000
const practiceData=[
  ["教学模拟市场","周期","素材","卖点","花费（美元）","展示次数","点击次数","开始试用人数","点击率","点击后试用率","每次试用成本（美元）"],
  ...markets.flatMap(m=>m.trials.map((n,i)=>[
    m.place,"7 天",i?"B":"A",m.labels[i],spend,impressions,m.clicks[i],n,
    m.clicks[i]*100/impressions+"%",n*100/m.clicks[i]+"%",spend/n
  ]))
].map(row=>row.join(",")).join("\r\n")
const csv="data:text/csv;charset=utf-8,"+encodeURIComponent("\uFEFF"+practiceData)

function FigureValue({value}:{value:number}){
  return <span className="counter"><span className="readValue">{value}</span>
    <span aria-hidden="true">{String(value).split('').map((n,i)=>{
      const start=Number(n)+7
      return <span key={i} className="digit"><i data-reel={[0,1,2,3].map(k=>(start+k)%10).join('\n')} style={{animationDelay:i*52+'ms'}}/></span>
    })}</span></span>
}
function Ad({ad,market,selected,onChoose}:{ad:number,market:Market,selected:boolean,onChoose:()=>void}){
  return <figure className={'creative creative'+ad}>
    <AdSurface lang={market.lang} ad={ad} selected={selected} onChoose={onChoose}>
      <img loading="lazy" alt={ad?'河边晨跑的女性':'正在起跑的跑鞋特写'} src={ad?'/dawn.webp':'/stride.webp'} width={720} height={1279}/>
      <div><AudioLines size={20} strokeWidth={2.6}/><b>{market.hook[ad]}</b></div>
      <span>{market.cta}</span>
    </AdSurface>
    <figcaption>{ad?'B':'A'} · {market.labels[ad]}</figcaption>
  </figure>
}

function Experiment({m}:{m:Market}){
  const [choice,pick]=useState<number|null>(null)
  const best=m.trials[0]>m.trials[1]?0:1
  const cost=m.trials.map(n=>spend/n)
  return <article id={'ad-'+m.id} className="caseStudy">
    <div className="caseHeading">
      <div><span className="tagline">{m.place}市场 · {m.lang==='ja'?'日语':'英语'}素材</span><h3>{m.title}</h3></div><p>{m.brief}</p>
    </div>
    <div className="experiment">
      <div className="creatives">{[0,1].map(i=><Ad key={i} market={m} ad={i} selected={choice===i} onChoose={()=>pick(i)}/>)}</div>
      <div className="report">
        <table>
          <caption>{m.place}市场 · 同期 7 天模拟数据</caption>
          <thead><tr><th>广告表现</th><th scope="col">素材 A</th><th scope="col">素材 B</th></tr></thead>
          <tbody>
            <tr><th scope="row">花费</th>{[0,1].map(i=><td key={i}>${spend}</td>)}</tr>
            <tr><th scope="row">展示次数</th>{[0,1].map(i=><td key={i}>{impressions.toLocaleString("en-US")}</td>)}</tr>
            <tr><th scope="row">点击次数</th>{m.clicks.map(n=><td key={n}><FigureValue value={n}/></td>)}</tr>
            <tr><th scope="row">点击率 CTR</th>{m.clicks.map(n=><td key={n}>{n*100/impressions}%</td>)}</tr>
            <tr><th scope="row">开始试用人数</th>{m.trials.map(n=><td key={n}>{n}</td>)}</tr>
            <tr><th scope="row">点击后试用率</th>{m.trials.map((n,i)=><td key={n}>{n*100/m.clicks[i]}%</td>)}</tr>
            <tr className="cost"><th scope="row">每次试用成本</th>{cost.map((n,i)=><td key={n} className={choice!==null&&i===best?'lower':''}>$<FigureValue key={String(choice)} value={n}/></td>)}</tr>
          </tbody>
        </table>
        <div className="choose" role="group" aria-label={m.place+'市场加预算'}>
          {['A','B'].map((a,i)=><button key={a} aria-pressed={choice===i} onClick={()=>pick(i)}>{choice===i&&<CheckCircle2 size={17}/>}选素材 {a}</button>)}
        </div>
        <div aria-live="polite" className="verdict" key={String(choice)}>
          {choice===null?<p>点一张广告或选择 A、B，和我对一下判断。</p>:<>
            <strong>{choice===best?"我们选的一样。":"我会换个角度看。"}我会先小幅加测 {best?'B':'A'}。</strong>
            <button className="redo" onClick={()=>pick(null)}><RotateCcw size={14}/>重选</button>
          </>}
        </div>
      </div>
    </div>
    <div className="outcome">
      <div className="costChart"><h4>每次试用成本</h4>{cost.map((n,i)=><div key={i} className={i===best?'winner':''}><span>{i?'B':'A'}</span><b><i style={{width:n*5+'%'}}/></b><span>$240 ÷ {m.trials[i]} = ${n}</span></div>)}</div>
      <div><h4>我的复盘 · 先加测 {best?'B':'A'}</h4><p>{m.reason}</p><h4>下一轮怎么验证</h4><p>{m.test}</p></div>
    </div>
  </article>
}

export default function Campaign(){
  return <section id="practice" className="lab">
    <div className="area wrap">
      <div className="chapter">
        <div className="eyebrow" data-chapter="11   /   Campaign">海外投放体验课 · 教学模拟</div>
        <div><h2>两条广告，<wbr/>给哪条加预算？</h2><p className="lead">假设你在推广一款跑步 App。每条广告都花了 240 美元，目标是用同样的预算，让更多人开始试用。</p><div className="jumpLinks"><a href="#ad-us">美国市场</a><a href="#ad-jp">日本市场</a><a href="#case-notes">面试怎么讲</a></div></div>
      </div>
      <div className="metricKey">
        <div><strong>点击率</strong><p>点击次数 ÷ 展示次数</p><small>广告能吸引人点开吗？</small></div>
        <div><strong>点击后试用率</strong><p>试用人数 ÷ 点击次数</p><small>点进来的人愿意尝试吗？</small></div>
        <div><strong>每次试用成本</strong><p>广告花费 ÷ 试用人数</p><small>每带来一次试用花多少钱？</small></div>
      </div>
      {markets.map(m=><Experiment key={m.id} m={m}/>)}
      <div id="case-notes" className="caseNotes">
        <div>
          <h3>面试时，<wbr/>我会让你把结论再往下讲一步。</h3>
          <p>试试把表格最后三列遮住，自己算一次，再用一句话说明预算给谁。</p>
          <a className="download" href={csv} download="Alex的海外投放陪跑-美日投放教学模拟.csv"><Download size={17}/>下载美日案例数据表 · CSV</a>
        </div>
        <div><h4>如果目标换成付费呢？</h4><p>假设美国 A、B 两组都观察满一周，分别有 6 人和 4 人付费。A 每位付费用户花 40 美元，B 花 60 美元。目标变了，选择也会变。样本还小，我会再测一轮。</p>
        <h4>能直接说哪个国家更好投吗？</h4><p>这两次练习里，画面、卖点和人群都可能影响结果。真实投放还要统一币种、事件定义与归因窗口，再看付费和留存。做作品集时，请注明是模拟分析。</p></div>
      </div>
    </div>
  </section>
}
