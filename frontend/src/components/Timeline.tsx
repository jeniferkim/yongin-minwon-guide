import type { GuidanceResponse } from '../types/guidance'
import { daysBetween, formatShortDate } from '../utils/date'
import { hasExtension, type Progress } from '../utils/progress'

type Props = {
  data: GuidanceResponse
  emphasis: 'median' | 'p75' // 더 눈에 띄게 할 날짜
  today?: string // 이미 신청한 경우에만 넘긴다
  progress?: Progress
  basis?: 'all' | 'extended' // 법정 기간이 지났으면 연장된 건 기준으로 그린다
}

// 접수일 → 보통(중앙값) → 대부분 끝남(75%)을 막대 하나로 보여 준다.
// basis가 'extended'면 연장된 건의 날짜로 그려서, 아래 상자·진행 상태와 같은 날짜를 쓴다.
export default function Timeline({ data, emphasis, today, progress, basis = 'all' }: Props) {
  // 연장 정보가 없는 민원은 basis와 상관없이 전체 기준으로 그린다 (7일차(5))
  const extended = basis === 'extended' && hasExtension(data)
  const median = (extended ? data.expectedExtendedMedian : null) ?? data.expectedMedian
  const most = (extended ? data.expectedExtendedTo : null) ?? data.expectedTo
  const showToday = today !== undefined && progress !== undefined && today > data.receivedDate
  // 오늘이 75% 날짜보다 늦으면 막대를 오늘까지 늘린다.
  const end = showToday && today > most ? today : most
  const total = Math.max(daysBetween(data.receivedDate, end), 1)
  const ratio = (iso: string) => daysBetween(data.receivedDate, iso) / total
  const at = (iso: string) => `${ratio(iso) * 100}%`
  // 두 날짜가 가까우면 글자가 겹치므로, 보통은 왼쪽으로 · 대부분 끝남은 오른쪽으로 비켜 놓는다
  const close = ratio(most) - ratio(median) < 0.2
  const emph = (key: 'median' | 'p75') => ((extended ? 'median' : emphasis) === key ? ' is-emphasis' : '')

  return (
    <div className="timeline">
      <div className="timeline-top">
        {showToday && (
          <span className={`today today-${progress}`} style={{ left: at(today) }}>
            오늘 {formatShortDate(today)}
          </span>
        )}
      </div>

      <div className="timeline-bar">
        <span className="seg seg-median" style={{ width: at(median) }} />
        <span
          className="seg seg-most"
          style={{ left: at(median), width: `calc(${at(most)} - ${at(median)})` }}
        />
        <span className="dot dot-start" style={{ left: 0 }} />
        <span className={`dot${emph('median')}`} style={{ left: at(median) }} />
        <span className={`dot dot-end${emph('p75')}`} style={{ left: at(most) }} />
        {showToday && <span className={`today-line today-${progress}`} style={{ left: at(today) }} />}
      </div>

      <div className="timeline-labels">
        <span className="label label-start" style={{ left: 0 }}>
          {formatShortDate(data.receivedDate)}
          <small>접수</small>
        </span>
        <span className={`label${emph('median')}${close ? ' label-before' : ''}`} style={{ left: at(median) }}>
          {formatShortDate(median)}
          <small>{extended ? '연장 시 보통' : '보통'}</small>
        </span>
        <span className={`label${emph('p75')}${close ? ' label-after' : ''}`} style={{ left: at(most) }}>
          {formatShortDate(most)}
          <small>{extended ? '늦어도' : '대부분 끝남'}</small>
        </span>
      </div>
    </div>
  )
}
