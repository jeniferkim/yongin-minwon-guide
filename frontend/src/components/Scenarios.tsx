import { hasExtension } from '../utils/progress'
import type { ServiceContent } from '../content/services'
import { outOfTen } from '../content/services'
import type { GuidanceResponse } from '../types/guidance'
import { formatShortDate } from '../utils/date'

type Props = {
  data: GuidanceResponse
  content: ServiceContent
  extendedOnly?: boolean // 법정 기간이 이미 지났으면 "연장 안 되면"은 흐리게
}

// "4건 중 1건은 늦었어요" 대신, 처리 기간이 연장되는지에 따라 두 경우를 나란히 보여 준다.
// 늦게 끝난 건은 모두 처리 기간이 연장된 건이었다 (12/6 확인).
// 연장 정보가 없는 민원은 두 경우로 나눌 수 없으므로 아무것도 보여 주지 않는다 (7일차(5)).
export default function Scenarios({ data, content, extendedOnly = false }: Props) {
  if (!hasExtension(data) || data.extendedRate === null || data.expectedExtendedMedian === null || data.expectedExtendedTo === null) {
    return null
  }
  const extendedCount = outOfTen(data.extendedRate)

  return (
    <div className="scenarios">
      <div className="scenario-row">
        <div className="scenario">
          <p className="scenario-name">연장되면 · 10건 중 {extendedCount}건</p>
          <p className="scenario-date">{formatShortDate(data.expectedExtendedMedian)}쯤</p>
          <p className="scenario-sub">늦어도 {formatShortDate(data.expectedExtendedTo)}</p>
        </div>
        <div className={`scenario${extendedOnly ? ' is-dim' : ''}`}>
          <p className="scenario-name">연장 안 되면 · 10건 중 {10 - extendedCount}건</p>
          <p className="scenario-date">{formatShortDate(data.legalDue)}까지</p>
          <p className="scenario-sub">법정 처리기간 안</p>
        </div>
      </div>
      <p className="scenario-reason">{content.extendReason}</p>
    </div>
  )
}
