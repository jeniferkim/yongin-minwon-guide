import type { ServiceContent } from '../content/services'
import type { GuidanceResponse } from '../types/guidance'
import { formatDate } from '../utils/date'
import { getProgress } from '../utils/progress'
import ExtraInfo from './ExtraInfo'
import Scenarios from './Scenarios'
import Timeline from './Timeline'
import Tips from './Tips'

type Props = { data: GuidanceResponse; content: ServiceContent; today: string }

// 이미 신청한 사람: 지금 어떤 상태인지, 그래서 무엇을 하면 되는지를 가장 먼저
export default function AfterApplyCard({ data, content, today }: Props) {
  const progress = getProgress(data, today)

  return (
    <section className="card">
      <p className="muted">
        {data.displayName} · {formatDate(data.receivedDate)} 접수
      </p>

      <div className={`status status-${progress}`}>
        {progress === 'onTrack' && (
          <>
            <p className="status-title">아직 법정 처리기간 안이에요</p>
            <p>{formatDate(data.legalDue)}이 지나면 처리 기간이 연장된 거예요.</p>
          </>
        )}
        {progress === 'likelyExtended' && (
          <>
            <p className="status-title">처리 기간이 연장됐을 가능성이 높아요</p>
            <p>
              연장된 건은 보통 <strong>{formatDate(data.expectedExtendedMedian)}</strong>쯤 끝났어요.
            </p>
          </>
        )}
        {/* 이 화면은 비슷한 민원의 통계만 알고, 내 민원이 끝났는지는 모른다.
            연장된 건의 75% 날짜도 지났다면 "늦어지고 있다"고 단정하지 않고 결과부터 확인하게 한다. */}
        {progress === 'late' && (
          <>
            <p className="status-title">이미 처리됐을 수 있어요</p>
            <p>
              비슷한 민원은 연장된 건도 대부분 {formatDate(data.expectedExtendedTo)}까지 끝났어요. 이 화면은 내 민원의
              실제 처리 결과는 알 수 없어요.
            </p>
            <details className="status-action">
              <summary>지금 할 일: {content.checkResult}</summary>
              <p>아직 처리되지 않았다면 {data.contact}에 진행 상황을 물어보세요.</p>
            </details>
          </>
        )}
        {progress === 'likelyExtended' && (
          <details className="status-action">
            <summary>지금 할 일: {content.extendedAdvice.title}</summary>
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
            basis={progress === 'onTrack' ? 'all' : 'extended'}
          />
          <Scenarios data={data} content={content} extendedOnly={progress !== 'onTrack'} />
          <Tips title="기다리는 동안" items={content.waitingTips(data)} />
        </>
      )}

      <ExtraInfo data={data} content={content} />
    </section>
  )
}
