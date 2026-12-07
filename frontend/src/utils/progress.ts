import type { GuidanceResponse } from '../types/guidance'

// 이미 신청한 사람의 진행 상태
// - onTrack: 아직 법정 처리기간 안
// - likelyExtended: 법정 처리기간이 지남 → 처리 기간이 연장됐을 가능성이 높음
//   (기한 내 비율이 100%라서, 법정 기간을 넘긴 건은 모두 처리예정일이 늘어나 있었다)
// - late: 연장된 건의 75% 지점도 지남 → 이미 처리됐을 수 있음 (개별 민원의 결과는 알 수 없다)
export type Progress = 'onTrack' | 'likelyExtended' | 'late'

// "YYYY-MM-DD" 형식은 글자 순서와 날짜 순서가 같아서 그대로 비교해도 된다.
export function getProgress(data: GuidanceResponse, today: string): Progress {
  if (today <= data.legalDue) return 'onTrack'
  if (today <= data.expectedExtendedTo) return 'likelyExtended'
  return 'late'
}
