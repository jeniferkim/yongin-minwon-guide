import type { GuidanceResponse } from '../types/guidance'

// 아직 신청 전 / 보통 기간 안 / 조금 늦어짐 / 예상보다 오래 걸림
export type Progress = 'notStarted' | 'onTrack' | 'slightlyLate' | 'late'

// "YYYY-MM-DD" 형식은 글자 순서와 날짜 순서가 같아서 그대로 비교해도 된다.
export function getProgress(data: GuidanceResponse, today: string): Progress {
  if (data.receivedDate >= today) return 'notStarted' // 오늘 신청(또는 앞으로 신청)
  if (today <= data.expectedMedian) return 'onTrack'
  if (today <= data.expectedTo) return 'slightlyLate'
  return 'late'
}
