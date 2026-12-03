import type { GuidanceResponse } from '../types/guidance'
import { daysBetween, formatShortDate } from '../utils/date'
import type { Progress } from '../utils/progress'

type Props = {
  data: GuidanceResponse
  today: string
  progress: Progress
}

// 접수일 → 보통(중앙값) → 대부분 끝남(75%)을 막대 하나로 보여 준다.
// 이미 접수한 경우에는 오늘 위치를 막대 위에 표시한다.
export default function Timeline({ data, today, progress }: Props) {
  const showToday = progress !== 'notStarted'
  // 오늘이 75% 날짜보다 늦으면 막대를 오늘까지 늘린다.
  const end = showToday && today > data.expectedTo ? today : data.expectedTo
  const total = Math.max(daysBetween(data.receivedDate, end), 1)
  const at = (iso: string) => `${(daysBetween(data.receivedDate, iso) / total) * 100}%`

  return (
    <div className="timeline">
      <div className="timeline-top">
        {showToday && (
          <span className={`today today-${progress}`} style={{ left: at(today) }}>
            오늘
          </span>
        )}
      </div>

      <div className="timeline-bar">
        <span className="seg seg-median" style={{ width: at(data.expectedMedian) }} />
        <span
          className="seg seg-most"
          style={{ left: at(data.expectedMedian), width: `calc(${at(data.expectedTo)} - ${at(data.expectedMedian)})` }}
        />
        <span className="dot dot-start" style={{ left: 0 }} />
        <span className="dot" style={{ left: at(data.expectedMedian) }} />
        <span className="dot dot-end" style={{ left: at(data.expectedTo) }} />
        {showToday && <span className={`today-line today-${progress}`} style={{ left: at(today) }} />}
      </div>

      <div className="timeline-labels">
        <span className="label label-start" style={{ left: 0 }}>
          {formatShortDate(data.receivedDate)}
          <small>접수</small>
        </span>
        <span className="label" style={{ left: at(data.expectedMedian) }}>
          {formatShortDate(data.expectedMedian)}
          <small>보통</small>
        </span>
        <span className="label" style={{ left: at(data.expectedTo) }}>
          {formatShortDate(data.expectedTo)}
          <small>대부분 끝남</small>
        </span>
      </div>
    </div>
  )
}
