import type { ServiceContent } from '../content/services'
import type { GuidanceResponse } from '../types/guidance'
import { formatDate } from '../utils/date'
import { downloadIcs, googleCalendarUrl, type CheckReminder } from '../utils/calendar'
import { getProgress, lastExpectedDate, nextCheckDate } from '../utils/progress'
import ExtraInfo from './ExtraInfo'
import Scenarios from './Scenarios'
import Timeline from './Timeline'
import Tips from './Tips'

type Props = { data: GuidanceResponse; content: ServiceContent; today: string }

// 이미 신청한 사람: 지금 어떤 상태인지, 그래서 무엇을 하면 되는지를 가장 먼저
export default function AfterApplyCard({ data, content, today }: Props) {
  const progress = getProgress(data, today)
  const checkDate = nextCheckDate(data, progress)
  // 알림을 받은 날 이 웹을 다시 열지 않아도 되도록, 어디서 확인하고 누구에게 물을지까지 일정 메모에 넣는다
  const reminder = (date: string): CheckReminder => ({
    title: `${data.displayName} 결과 확인하기`,
    date,
    description: `${content.checkResult}.\n아직 처리되지 않았다면 ${data.contact}에 진행 상황을 물어보세요.\n그 전에 서류 보완 연락이 오면 바로 답하세요.`,
  })

  return (
    <section className="card">
      <p className="muted">
        {data.displayName} · {formatDate(data.receivedDate)} 접수
      </p>

      {/* 7일차(6): 첫 문장은 통계가 아니라 행동 한 줄. 통계는 그 행동의 근거로 아래에 작게 둔다. */}
      <div className={`status status-${progress}`}>
        {checkDate !== null ? (
          <>
            <p className="status-title">{formatDate(checkDate)}까지는 확인하지 않아도 돼요</p>
            <p className="status-reason">
              {progress === 'onTrack' && '이날이 법정 처리기한이에요. 그 전에 연장하면 기관이 사유와 새 날짜를 알려야 해요.'}
              {progress === 'likelyExtended' && '법정 기한이 지나 연장됐을 가능성이 높아요. 연장된 건도 4건 중 3건은 이날까지 끝났어요.'}
              {progress === 'waiting' && '비슷한 신청 4건 중 3건이 이날까지 끝났어요.'}
            </p>
            <div className="reminder">
              <button type="button" onClick={() => downloadIcs(reminder(checkDate))}>
                그날 알림 받기
              </button>
              <a href={googleCalendarUrl(reminder(checkDate))} target="_blank" rel="noreferrer">
                구글 캘린더에 추가
              </a>
            </div>
            <p className="status-exception">단, 그 전에 서류 보완 연락이 오면 바로 답하세요.</p>
          </>
        ) : (
          <>
            <p className="status-title">오늘 한 번 확인해 보세요</p>
            <p className="status-reason">
              비슷한 신청이 대부분 끝나는 날({formatDate(lastExpectedDate(data))})이 지났어요. 이미 결과가 나왔을 수 있어요.
            </p>
            <p className="status-reason">{content.checkResult}.</p>
            <p className="status-reason">아직 처리되지 않았다면 {data.contact}에 진행 상황을 물어보세요.</p>
            {/* 이 화면은 비슷한 민원의 통계만 알고, 내 민원이 끝났는지는 모른다. "늦어지고 있다"고 단정하지 않는다. */}
            <p className="status-exception">이 화면은 내 민원의 실제 처리 결과는 알 수 없어요.</p>
          </>
        )}
        {progress === 'likelyExtended' && (
          <details className="status-action">
            <summary>연장됐다면: {content.extendedAdvice.title}</summary>
            <p>{content.extendedAdvice.detail}</p>
          </details>
        )}
      </div>

      {/* 이미 처리됐을 수 있는 경우에는 기다리는 사람을 위한 막대·두 경우·팁을 보여 주지 않는다 */}
      {progress !== 'late' && (
        <>
          <Timeline
            data={data}
            emphasis={content.headlineFocus}
            today={today}
            progress={progress}
            basis={progress === 'likelyExtended' ? 'extended' : 'all'}
          />
          <Scenarios data={data} content={content} extendedOnly={progress === 'likelyExtended'} />
          <Tips title="기다리는 동안" items={content.waitingTips(data)} />
        </>
      )}

      <ExtraInfo data={data} content={content} />
    </section>
  )
}
