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
  sampleSize: number
  onTimeRate: number // 화면에는 보여 주지 않음 (5일차 판단: 연장된 기한 기준이라 오해를 줄 수 있음)
  recentSlower: boolean
  asOfDate: string
  legalDays: number
  processSteps: string
  contact: string
}

// API를 부른 결과는 셋 중 하나
export type GuidanceResult =
  | { kind: 'ok'; data: GuidanceResponse }
  | { kind: 'notFound' }
  | { kind: 'error' }
