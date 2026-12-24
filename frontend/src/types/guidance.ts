// Spring의 GuidanceResponse(record)와 같은 모양
export type GuidanceResponse = {
  code: string
  displayName: string
  typicalMinDays: number
  typicalMaxDays: number
  medianDays: number
  receivedDate: string // "2026-11-02"
  expectedFrom: string
  expectedMedian: string
  expectedTo: string
  legalDue: string // 법정 처리기간이 끝나는 날. 연장되지 않은 건은 모두 이 안에 끝났다
  // 연장 관련 세 값은 연장 여부를 데이터로 구분할 수 있는 민원에만 있다 (7일차(5)). 없으면 null.
  expectedExtendedMedian: string | null // 처리 기간이 연장된 건의 중앙값
  expectedExtendedTo: string | null // 처리 기간이 연장된 건의 75% 지점
  extendedRate: number | null // 연장된 건의 비율 (%)
  sampleSize: number
  onTimeRate: number // 화면에는 보여 주지 않음 (5일차 판단: 연장된 기한 기준이라 오해를 줄 수 있음)
  recentSlower: boolean
  asOfDate: string
  legalDays: number
  processSteps: string
  contact: string
  waitType: WaitType
}

// 기다리는 사람이 궁금한 것 (7일차(8)): 돈이 언제 / 일정 맞추기 / 끝났는지 확인 / 다른 도움으로 연결
export type WaitType = 'payment' | 'schedule' | 'completion' | 'support'

// 민원 목록의 한 줄 (GET /api/services)
export type ServiceSummary = { code: string; displayName: string }

// 신청 전 / 이미 신청함
export type Mode = 'before' | 'after'

// API를 부른 결과는 셋 중 하나
export type GuidanceResult =
  | { kind: 'ok'; data: GuidanceResponse }
  | { kind: 'notFound' }
  | { kind: 'error' }
