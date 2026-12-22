import {Check} from "lucide-react"

const help=[
  ["零基础岗位教学","从招聘要求里找关键词，自学点击率、转化率和获客成本。","我和你选一款出海 App，从受众和广告开场开始，接着看报表，最后写一份能解释预算取舍的作品。","一页素材分析与测试方案","#practice"],
  ["简历优化","套用模板，列出课程、实习和社团分工。","我会对着目标岗位追问原始记录。比如「负责宣传」这句，哪些数据能证明你判断过渠道质量？一起核对后再改成项目要点。","原稿、改稿和逐条批注","#resume"],
  ["面经定制","从公开面经里整理常见题，准备一版通用回答。","你投美国跑步 App，我会问你怎么用英文说服新手。你投优化岗，我会追到注册成本翻倍的那两列数据。","按经历和岗位定制的问答题单","#interview"],
  ["模拟面试","照着答案练，很难提前知道对方会在哪句话上追问。","我当面试官，先听你讲，再换一个条件追问。比如目标从试用改成付费，刚才的预算决定还成立吗？我会陪你重答卡住的部分。","模拟追问、反馈和重答练习","#q02"],
  ["定期复盘","记录投了几份、收到几次回复，自己判断下一步。","我们按投递、初面和业务面分开看。简历没回音，先看岗位匹配。面试卡在数据题，就把原题和当时的回答一起拆开。","投递复盘记录和下一轮任务","#review-example"],
  ["实时答疑","遇到陌生指标，自己搜索后再猜适用条件。","带着具体问题和脱敏数据来问我。比如点击单价没变，注册成本为什么翻倍？我会带你重新核对注册率的分母和事件记录。","问题定位和验证步骤","#q10"],
  ["Offer 解析","按月薪、地点和公司名比较两份录用通知。","我会陪你分清固定工资与浮动绩效，核对试用期，再看具体负责的市场、投放权限、考核指标和带教方式。","岗位对照表和待确认问题","#offer-example"],
  ["背调准备","自己回忆任职时间、工作内容和证明材料。","把简历、申请表和证明里的时间、岗位、职责逐项对齐。有差异就按真实情况说明，提前确认可以联系的证明人。","真实履历核对清单","#check-example"]
]
export default function Compare(){
  return <section className="compare" id="services">
    <div className="area wrap">
      <div className="chapter">
        <div className="eyebrow" data-chapter="09   /   Coaching">八项陪跑服务</div>
        <div><h2>自己准备和有我陪跑，<br/>差别在哪？</h2><p className="lead">从岗位入门到入职前核对，我把八项服务逐项列了出来。每一项都可以点开对应的示范。</p>
          <div className="jumpLinks"><a href="#plans">直接看套餐价格</a><a href="#practice">体验投放练习</a><a href="#resume">看完整简历改稿</a></div></div>
      </div>
      <div className="vs">
        <div className="line vsHead" aria-hidden="true"><span>求职阶段</span><span>自己准备</span><span>有我陪跑</span></div>
        {help.map(([name,solo,paired,item,href])=><article key={name} className="line">
          <h3>{name}</h3>
          <div><b>自己准备</b><p>{solo}</p></div>
          <div><b>有我陪跑</b><p>{paired}</p><a href={href}><Check size={16}/>{item}</a></div>
        </article>)}
      </div>
      <div className="coachingNotes">
        <div id="review-example">
          <span className="tagline">复盘示范 · 模拟记录</span>
          <h3>面试后没了下文</h3>
          <p>投了 12 份，收到 3 次邀约。已面 2 场，都在数据题上卡住，还有 1 场待面。</p>
          <p><b>下一步</b>　下场面试前，用 60 秒解释注册成本为什么从 8 美元涨到 16 美元。重讲一次，检查有没有交代周期、分母和验证方法。</p>
        </div>
        <div id="offer-example">
          <span className="tagline">Offer 解析 · 模拟对照</span>
          <h3>都写月薪一万</h3>
          <p>A 是固定税前 10,000 元。B 是固定 8,000 元加最高 2,000 元绩效。我会先把固定部分单列出来。</p>
          <p><b>要问 HR</b>　试用期按哪个数发薪？绩效按什么算？入职后由谁带，什么时候能接触真实账户？有浮动项时，陪跑计费基数也要事先确认。</p>
        </div>
        <div id="check-example">
          <span className="tagline">背调服务 · 自查示范</span>
          <h3>入职前再核对一次</h3>
          <ul>
            {["起止时间和证明材料是否一致","岗位名称与实际分工是否准确","课程练习是否和真实实习分开","证明人是否知情并同意被联系"].map(item=><li key={item}><label><input type="checkbox"/>{item}</label></li>)}
          </ul>
          <p>勾选只在本页生效。我们按真实经历准备，不代开证明或代接背调电话。</p>
        </div>
      </div>
    </div>
  </section>
}
