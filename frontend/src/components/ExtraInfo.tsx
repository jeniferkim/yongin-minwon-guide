import type { ServiceContent } from '../content/services'
import type { GuidanceResponse } from '../types/guidance'
import { formatDate } from '../utils/date'

type Props = { data: GuidanceResponse; content: ServiceContent }

// 결과가 나온 뒤 할 일과 세부 정보는 접어 두고, 출처는 맨 아래 작게
export default function ExtraInfo({ data, content }: Props) {
  return (
    <>
      <div className="folds">
        {content.afterDecision.length > 0 && (
          <details className="fold">
            <summary>{content.afterTitle} 할 일</summary>
            <ol className="steps">
              {content.afterDecision.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        )}

        <details className="fold">
          <summary>처리 과정 · 법정 기간 · 문의</summary>
          <dl>
            <dt>처리 과정</dt>
            <dd>{data.processSteps}</dd>
            <dt>법정 처리기간</dt>
            <dd>{data.legalDays}일</dd>
            <dt>문의</dt>
            <dd>{data.contact}</dd>
          </dl>
        </details>
      </div>

      <p className="source">
        {formatDate(data.asOfDate)}까지 처리된 {data.sampleSize.toLocaleString()}건으로 계산했어요. 처리 날짜를
        약속하는 것은 아니에요.
        {content.sourceNote && ` ${content.sourceNote}`}
      </p>
    </>
  )
}
