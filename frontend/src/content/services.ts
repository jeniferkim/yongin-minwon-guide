import type { GuidanceResponse, WaitType } from '../types/guidance'
import { formatShortDate } from '../utils/date'

// 한 줄 제목 + (펼치면 보이는) 설명
export type Note = { title: string; detail?: string }

// 민원마다 다른 화면 문구와 다음 행동 안내.
// 화면을 실험하는 중이라 자주 바뀌므로 DB(service_guide)가 아니라 여기에 둔다.
// 원칙: 첫 화면에는 한 줄 제목만, 설명은 펼쳐야 보이게 (12/6 가독성 개선)
export type ServiceContent = {
  // 가장 크게 보여 줄 날짜: 보통 날짜(중앙값) / 늦어도 안전한 날짜(75%)
  headlineFocus: 'median' | 'p75'
  outcome: string // "결정이" / "허가가" (문장 안에 그대로 들어간다)
  afterTitle: string // 결과가 나온 뒤 할 일의 제목
  extendReason: string // 처리 기간이 연장되는 경우 (한 줄)
  apply: { label: string; url: string; note: string }
  waitingTips: (d: GuidanceResponse) => Note[] // 기다리는 동안 알아 둘 것
  extendedAdvice: Note // 처리 기간이 연장됐을 때 할 일
  checkResult: string // 오래전에 접수한 경우: 처리 결과를 확인하는 곳 (이 화면은 개별 민원의 결과를 모른다)
  afterDecision: string[] // 결과가 나온 뒤 할 일 (짧은 동작, 순서대로)
  sourceNote?: string
}

// 10건 중 몇 건인지 (71.8% → 7)
export const outOfTen = (rate: number) => Math.round(rate / 10)

export const SERVICE_CONTENT: Record<string, ServiceContent> = {
  'basic-living': {
    headlineFocus: 'median',
    outcome: '결정이',
    afterTitle: '결정이 나면',
    extendReason: '부양의무자의 소득·재산 조사가 길어지면 연장돼요 (최대 60일)',
    apply: {
      label: '복지로에서 신청하기',
      url: 'https://www.bokjiro.go.kr',
      note: '주소지 읍·면·동 행정복지센터에서도 신청할 수 있어요.',
    },
    waitingTips: () => [
      { title: '늦어져도 급여는 신청한 날부터 계산돼요' },
      {
        title: '생활비가 급하면 결정 전에 먼저 받을 수 있어요',
        detail: '긴급급여나 긴급복지지원을 행정복지센터 또는 보건복지상담센터(129)에 물어보세요.',
      },
    ],
    extendedAdvice: {
      title: '행정복지센터에 연장 여부를 물어보세요',
      detail: '연장되면 결정 통지서에 그 사유가 적혀요.',
    },
    checkResult: '복지로 신청 내역이나 주소지 행정복지센터에서 결정 결과를 확인하세요',
    afterDecision: ['결정 통지서에서 급여 종류·시작일 확인', '전기·통신요금, TV 수신료 감면 신청 (행정복지센터·복지로)'],
  },
  'road-occupancy': {
    headlineFocus: 'p75',
    outcome: '허가가',
    afterTitle: '허가가 나면',
    extendReason: '관계 기관 협조나 현장 확인이 필요하면 연장돼요',
    apply: {
      label: '정부24에서 신청하기',
      url: 'https://www.gov.kr',
      note: '관할 구청 건설과에 직접 신청할 수도 있어요.',
    },
    waitingTips: (d) => [
      {
        title: `인력·장비 일정은 법정 기간(${d.legalDays}일)보다 넉넉하게 잡으세요`,
        // 도로점용은 연장 여부를 데이터로 구분할 수 없어서 연장 비율 대신 전체 기간을 말한다 (7일차(5))
        detail: `비슷한 민원은 대부분 접수 후 ${d.typicalMaxDays}근무일 안에 끝났어요.`,
      },
    ],
    extendedAdvice: {
      title: '연장 통지서의 처리완료 예정일로 일정을 다시 잡으세요',
      detail: '한 번 더 연장하려면 신청인의 동의가 있어야 해요.',
    },
    checkResult: '정부24 신청 내역이나 관할 구청 건설과에서 허가 결과를 확인하세요',
    afterDecision: ['점용료 고지서 받아 납부', '허가 조건(점용 기간·면적) 확인', '공사 시작'],
    sourceNote:
      '2026년 5월부터 단순히 일이 많다는 이유로는 처리 기간을 늘릴 수 없게 바뀌어서, 지금은 이보다 빨리 끝날 수도 있어요.',
  },
}

// 유형별 문구 틀 (7일차(8)). 기다리는 사람이 무엇을 궁금해하는지에 따라 강조할 날짜와 말투가 달라진다.
// 원칙: 틀에는 데이터에서 나온 문장과, 모든 민원에 공통인 법령 문장(시행령 제21조)만 넣는다.
// 민원마다 다른 제도 안내(급여 계산 시점, 긴급지원 등)는 확인한 민원에만 SERVICE_CONTENT로 따로 쓴다.
const applyGov24 = (d: GuidanceResponse) => ({
  label: '정부24에서 찾아보기',
  url: 'https://www.gov.kr',
  note: `${d.contact}에 직접 신청할 수도 있어요.`,
})
const extendedAdvice = (d: GuidanceResponse): Note => ({
  title: `${d.contact}에 연장 여부를 물어보세요`,
  detail: '처리 기간을 연장하면 기관은 그 사유와 새 처리 예정일을 알려야 해요.', // 민원처리법 시행령 제21조
})

const TYPE_CONTENT: Record<WaitType, (d: GuidanceResponse) => ServiceContent> = {
  // 돈이 언제 들어오나: "보통 언제"가 가장 궁금하다
  payment: (d) => ({
    headlineFocus: 'median',
    outcome: '결정이',
    afterTitle: '결정이 나면',
    extendReason: '소득·재산 조사에 시간이 걸리면 처리 기간이 연장될 수 있어요',
    apply: { label: '복지로에서 찾아보기', url: 'https://www.bokjiro.go.kr', note: `${d.contact}에서도 신청할 수 있어요.` },
    waitingTips: () => [],
    extendedAdvice: extendedAdvice(d),
    checkResult: `복지로 신청 내역이나 ${d.contact}에서 결정 결과를 확인하세요`,
    afterDecision: [],
  }),
  // 일정을 맞춰야 함: 일정을 잡을 때 안전한 "늦어도 언제"를 강조한다
  schedule: (d) => ({
    headlineFocus: 'p75',
    outcome: '허가가',
    afterTitle: '허가가 나면',
    extendReason: '관계 기관 협의나 현장 확인이 필요하면 처리 기간이 연장될 수 있어요',
    apply: applyGov24(d),
    waitingTips: (x) => [
      {
        title: `일정은 "늦어도" 날짜(${formatShortDate(x.expectedTo)})를 기준으로 잡으세요`,
        detail: '비슷한 민원 4건 중 3건이 이 날까지 끝났어요.',
      },
    ],
    extendedAdvice: extendedAdvice(d),
    checkResult: `정부24 신청 내역이나 ${d.contact}에서 허가 결과를 확인하세요`,
    afterDecision: [],
  }),
  // 끝났는지만 확인하면 됨: 확인할 날짜 하나면 충분하다
  completion: (d) => ({
    headlineFocus: 'p75',
    outcome: '처리가',
    afterTitle: '처리되면',
    extendReason: '서류 보완이 필요하면 처리 기간이 연장될 수 있어요',
    apply: applyGov24(d),
    waitingTips: () => [],
    extendedAdvice: extendedAdvice(d),
    checkResult: `정부24 신청 내역이나 ${d.contact}에서 처리 결과를 확인하세요`,
    afterDecision: [],
  }),
  // 다른 도움으로 이어 줘야 함: 신청하는 사람은 보호자다.
  // 함께 받을 수 있는 지원은 공식 안내로 확인한 뒤 SERVICE_CONTENT에 넣는다 (아직 확인하지 않음).
  support: (d) => ({
    headlineFocus: 'median',
    outcome: '결정이',
    afterTitle: '결정이 나면',
    extendReason: '소득·재산 조사에 시간이 걸리면 처리 기간이 연장될 수 있어요',
    apply: { label: '복지로에서 찾아보기', url: 'https://www.bokjiro.go.kr', note: `${d.contact}에서도 신청할 수 있어요.` },
    waitingTips: () => [],
    extendedAdvice: extendedAdvice(d),
    checkResult: `복지로 신청 내역이나 ${d.contact}에서 결정 결과를 확인하세요`,
    afterDecision: [],
  }),
}

// 민원별 문구: 확인해서 따로 쓴 문구가 있으면 그것을, 없으면 유형별 틀을 쓴다
export function getContent(d: GuidanceResponse): ServiceContent {
  return SERVICE_CONTENT[d.code] ?? TYPE_CONTENT[d.waitType](d)
}
