"use client"

import { useState } from "react"
import PayData from "./PayData"
import PayOffers from "./PayOffers"

const paths=[
  ["用户增长","喜欢分析数据","新用户第二天还跑吗？","学会分析留存，试着设计一次打卡提醒，比较两组用户一周后的跑步次数。"],
  ["产品经理","喜欢琢磨体验","为什么有人注册完就走？","找几位同学试用，观察他们在哪一步卡住，画出更简单的首次跑步流程。"],
  ["GTM 市场进入策略","喜欢研究市场","去日本，先把产品推给谁？","访谈当地跑者，比较竞品定价，再选第一批目标用户、卖点和上线渠道。"],
  ["创意策略","喜欢做内容","哪一句话能让人停下来？","同一条视频换两个开头，分别讲减压和备赛，看哪个带来的试用更多。"],
  ["投放负责人","喜欢做决策","下个月的钱往哪里投？","按国家和渠道比较每位付费用户的成本，再写一份预算分配方案，带团队验证。"]
]

const money = (value: number) => value.toLocaleString("zh-CN")

function Breakdown() {
  const [base, setBase] = useState(12000)
  const [months, setMonths] = useState(12)
  const [bonus, setBonus] = useState(2)
  const [rate, setRate] = useState(50)
  const guaranteed = base * months
  const target = base * bonus
  const variable = target * rate / 100
  return <div data-fade="" className="acPayTool">
    <div className="acPayMath">
      <div className="acPayInputs">
        <label>税前固定月薪 <b>¥{money(base)}</b>
          <input type="range" aria-label="税前固定月薪" min="4000" max="40000" step="500" value={base} aria-valuetext={money(base)+" 元"} onChange={e=>setBase(+e.target.value)}/>
        </label>
        <label>全年保证发放 <b>{months} 个月</b>
          <input type="range" aria-label="全年保证发放月数" min="12" max="16" value={months} aria-valuetext={months+" 个月"} onChange={e=>setMonths(+e.target.value)}/>
        </label>
        <label>目标绩效奖金 <b>{bonus} 个月</b>
          <input type="range" aria-label="目标绩效奖金月数" min="0" max="6" step="0.5" value={bonus} aria-valuetext={bonus+" 个月"} onChange={e=>setBonus(+e.target.value)}/>
        </label>
        <div className="acPayPayout" role="group" aria-label="绩效奖金兑现比例">
          <span>奖金兑现比例</span>
          {[0,50,100].map(percent=>
            <button key={percent} type="button" disabled={!bonus} aria-pressed={rate===percent} onClick={()=>setRate(percent)}>{percent}%</button>
          )}
        </div>
      </div>
      <div className="acPayResult" aria-live="polite" aria-atomic="true">
        <span>预计全年税前收入 · 教学试算</span>
        <strong><small>¥</small>{money(guaranteed+variable)}</strong>
        <div className="acPayMeter" aria-hidden="true">
          <i style={{width:100*guaranteed/(guaranteed+target)+"%"}}/>
          <i style={{width:100*variable/(guaranteed+target)+"%"}}/>
        </div>
        <p>固定收入 <b>¥{money(guaranteed)}</b></p>
        <p>假设兑现的奖金 <b>¥{money(variable)}</b></p>
        <p>若奖金全部兑现 <b>¥{money(guaranteed+target)}</b></p>
      </div>
    </div>
    <p className="acPayNote">按完整工作一年、月薪不变计算。保证发放月数已包含 12 个月工资。浮动奖金按固定月薪的倍数举例，不含补贴、提成、股权或个人扣款。</p>
    <div className="acPayAsk">
      <h3>聊 Offer 时，<br/>我会追问这三句。</h3>
      <div>
        <p>写着 14 薪，哪几个月是保证发的？试用期和入职不满一年怎么算？</p>
        <p>奖金看广告花费、回收还是利润？个人和团队的结果各占多少？</p>
        <p>按月还是按季度结算？发放时要满足哪些在岗条件，能写进 Offer 吗？</p>
      </div>
    </div>
  </div>
}

export default function Comp() {
  return <>
    <section id="salary" className="wrap guidePart acPay">
      <div className="guideHeading"><small>03　/　Salary</small><h2>做海外投放，<br/>一个月能拿多少？</h2><p>先看不同年限的平均月薪，再对比大厂的校招和社招年包。</p></div>
      <PayData/>
      <PayOffers/>
    </section>
    <section id="path" className="wrap guidePart acPay">
      <div className="guideHeading"><small>04　/　Career path</small><h2>从投放出发，<br/>还有哪些路？</h2><p>以同一款跑步 App 为例，看看投放经验怎么用在增长、产品、GTM、创意和团队管理上。</p></div>
      <div className="roadStart" data-fade="">
        <div><small>第一步　/　实习生</small><strong>跟一条广告</strong><p>看花了多少钱，带来多少人下载、试用。</p></div>
        <div><small>第二步　/　投放优化师</small><strong>独立管一个渠道</strong><p>试不同广告，找到更愿意付费的人群。</p></div>
      </div>
      <h3 className="branchTitle">同一款产品，五种不同的工作。</h3>
      <ol data-fade="" className="acPayPath">
        {paths.map(([role,interest,question,practice],i)=>
          <li key={role}>
            <span className="acPayStep">0{i+1}</span>
            <div><small>{interest}</small><h3>{role}</h3></div>
            <p><b>{question}</b>{practice}</p>
          </li>)}
      </ol>
      <p className="acPayNote">GTM 是 Go-to-Market 的缩写，负责产品怎么进入一个市场。想转方向，可以先选一个问题做成小项目，在面试里展示新能力。</p>
    </section>
    <section id="structure" className="wrap guidePart acPay">
      <div className="guideHeading"><small>05　/　Pay structure</small><h2>写着 14 薪，一定能拿满吗？</h2><p>如果 12 薪固定，另 2 薪看绩效，奖金发一半就相当于拿 13 薪。拖动下面的滑块，算算自己的 Offer。</p></div>
      <dl className="payTypes" data-fade="">
        <div><dt>实习看日薪</dt><dd>每天 200 元，出勤 20 天就是 4,000 元。</dd></div>
        <div><dt>校招看保底</dt><dd>固定月薪乘以保证发放的月数，再问清试用期工资。</dd></div>
        <div><dt>社招看浮动</dt><dd>问清绩效、提成和项目奖各按什么算、何时发。</dd></div>
      </dl>
      <Breakdown/>
    </section>
  </>
}
