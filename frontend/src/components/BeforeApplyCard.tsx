import type { ServiceContent } from '../content/services'
import type { GuidanceResponse } from '../types/guidance'
import { formatDate } from '../utils/date'
import ExtraInfo from './ExtraInfo'
import Scenarios from './Scenarios'
import Timeline from './Timeline'
import Tips from './Tips'

type Props = { data: GuidanceResponse; content: ServiceContent }

// 신청 전인 사람: 예상 날짜를 보고 바로 신청하러 갈 수 있게
export default function BeforeApplyCard({ data, content }: Props) {
  return (
    <section className="card">
      <p className="muted">{data.displayName} · 오늘 신청하면</p>

      {data.recentSlower && <p className="badge">최근 처리가 평소보다 늦어지고 있어요</p>}

      {content.headlineFocus === 'median' ? (
        <p className="headline">
          보통 <strong>{formatDate(data.expectedMedian)}</strong>쯤 {content.outcome} 나요
        </p>
      ) : (
        <p className="headline">
          늦어도 <strong>{formatDate(data.expectedTo)}</strong>이면 대부분 {content.outcome} 나요
        </p>
      )}

      <Timeline data={data} emphasis={content.headlineFocus} />

      <Scenarios data={data} content={content} />

      <Tips title="미리 알아 두세요" items={content.waitingTips(data)} />

      <div className="cta">
        <a className="button" href={content.apply.url} target="_blank" rel="noreferrer">
          {content.apply.label}
        </a>
        <p className="hint">{content.apply.note}</p>
      </div>

      <ExtraInfo data={data} content={content} />
    </section>
  )
}
