const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

// "2027-01-27" → Date. new Date("2027-01-27")은 세계 표준시 자정으로 읽혀 하루 밀릴 수 있어서 직접 나눠서 만든다.
function parse(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// "2027-01-27" → "2027년 1월 27일(수)"
export function formatDate(iso: string): string {
  const date = parse(iso)
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일(${WEEKDAYS[date.getDay()]})`
}

// 오늘을 "YYYY-MM-DD"로 (input type="date"가 쓰는 형식)
export function todayIso(): string {
  const now = new Date()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${m}-${d}`
}

// "2027-02-02" → "2/2(화)" (막대 아래처럼 자리가 좁은 곳에 쓴다)
export function formatShortDate(iso: string): string {
  const date = parse(iso)
  return `${date.getMonth() + 1}/${date.getDate()}(${WEEKDAYS[date.getDay()]})`
}

// 두 날짜 사이의 달력 일수 (to - from)
export function daysBetween(from: string, to: string): number {
  const MS_PER_DAY = 24 * 60 * 60 * 1000
  return Math.round((parse(to).getTime() - parse(from).getTime()) / MS_PER_DAY)
}
