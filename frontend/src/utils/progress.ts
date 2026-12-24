import type { GuidanceResponse } from '../types/guidance'

// 이미 신청한 사람의 진행 상태 (7일차(6): 상태마다 "다음에 확인할 날짜" 하나를 정한다)
// 연장 정보가 있는 민원 (extension_ok = 'Y', 7일차(5))
// - onTrack: 아직 법정 처리기간 안 → 법정 기한까지 기다리면 된다
// - likelyExtended: 법정 처리기간이 지남 → 연장됐을 가능성이 높음, 연장된 건의 75% 날짜까지 기다리면 된다
// 연장 정보가 없는 민원 (도로점용 등: 연장 여부를 데이터로 구분할 수 없다)
// - waiting: 전체 75% 날짜까지 기다리면 된다
// 공통
// - late: 기다릴 날짜가 모두 지남 → 이미 처리됐을 수 있으니 결과를 확인한다 (개별 민원의 결과는 알 수 없다)
export type Progress = 'onTrack' | 'likelyExtended' | 'waiting' | 'late'

// 연장 비율이 이보다 낮으면 연장된 건이 몇 건 안 돼서 그 날짜를 믿을 수 없다.
// 예: 학교 교육비는 연장이 2.2%뿐이라, 연장된 건의 날짜가 법정 기한보다 빠르게 나왔다. 10건 중 1건 미만이면 연장 안내를 하지 않는다.
const MIN_EXTENDED_RATE = 10

// 연장 안내를 할 수 있는지: 연장 통계가 있고(API가 null을 보내지 않음), 연장이 드물지 않을 때
export function hasExtension(data: GuidanceResponse): boolean {
  return (
    data.expectedExtendedTo !== null &&
    data.expectedExtendedMedian !== null &&
    data.extendedRate !== null &&
    data.extendedRate >= MIN_EXTENDED_RATE
  )
}

// 비슷한 민원이 대부분 끝나는 마지막 날짜: 연장 정보가 있으면 연장된 건의 75%, 없으면 전체 75%
export function lastExpectedDate(data: GuidanceResponse): string {
  return (hasExtension(data) ? data.expectedExtendedTo : null) ?? data.expectedTo
}

// "YYYY-MM-DD" 형식은 글자 순서와 날짜 순서가 같아서 그대로 비교해도 된다.
export function getProgress(data: GuidanceResponse, today: string): Progress {
  if (!hasExtension(data)) {
    return today <= data.expectedTo ? 'waiting' : 'late'
  }
  if (today <= data.legalDue) return 'onTrack'
  if (today <= lastExpectedDate(data)) return 'likelyExtended'
  return 'late'
}

// 이 날까지는 확인하지 않아도 되는 날짜. late면 지금 확인해야 하므로 null.
export function nextCheckDate(data: GuidanceResponse, progress: Progress): string | null {
  switch (progress) {
    case 'onTrack':
      return data.legalDue
    case 'likelyExtended':
      return lastExpectedDate(data)
    case 'waiting':
      return data.expectedTo
    case 'late':
      return null
  }
}
