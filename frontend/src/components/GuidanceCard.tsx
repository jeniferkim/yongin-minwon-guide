import type { GuidanceResponse } from '../types/guidance'
import { formatDate } from '../utils/date'
import { getProgress } from '../utils/progress'
import Timeline from './Timeline'

type Props = {
  data: GuidanceResponse
  today: string
}

export default function GuidanceCard({ data, today }: Props) {
  const progress = getProgress(data, today)

  return (
    <section className="card">
      <p className="muted">
        {data.displayName} · {formatDate(data.receivedDate)} 접수
      </p>

      {data.recentSlower && <p className="badge">최근 처리가 평소보다 늦어지고 있어요</p>}

      <p className="headline">
        보통 <strong>{formatDate(data.expectedMedian)}</strong>쯤 끝나요
      </p>

      <Timeline data={data} today={today} progress={progress} />

      <p className="muted">4건 중 1건은 이보다 늦게 끝났어요.</p>

      {/* 늦어진 경우에만 짧게 알린다. 보통 기간 안이면 막대의 '오늘' 표시로 충분하다. */}
      {progress === 'slightlyLate' && (
        <p className="progress progress-slightlyLate">보통보다 조금 늦어지고 있어요.</p>
      )}
      {progress === 'late' && (
        <p className="progress progress-late">
          예상보다 오래 걸리고 있어요. <strong>{data.contact}</strong>에 문의해 보세요.
        </p>
      )}

      <details className="details">
        <summary>처리 과정 · 법정 기간 · 문의</summary>
        <dl>
          <dt>처리 과정</dt>
          <dd>{data.processSteps}</dd>
          <dt>법정 처리기간</dt>
          <dd>{data.legalDays}일 (서류 보완이나 조사가 필요하면 늘어날 수 있어요)</dd>
          <dt>문의</dt>
          <dd>{data.contact}</dd>
        </dl>
      </details>

      <p className="source">
        {formatDate(data.asOfDate)}까지 처리된 {data.sampleSize.toLocaleString()}건으로 계산했어요.
        처리 날짜를 약속하는 것은 아니에요.
      </p>
    </section>
  )
}
