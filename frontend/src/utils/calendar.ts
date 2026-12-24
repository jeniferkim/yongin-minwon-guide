// "그날 알림 받기" (7일차(6)): 확인할 날짜를 사용자의 캘린더에 넣어서, 날짜를 기억하는 일을 대신 맡는다.
// 로그인도 서버 저장도 없다. 일정은 사용자 기기의 캘린더에만 남고, 알림은 캘린더 앱이 울린다.

export type CheckReminder = {
  title: string // 일정 제목: "기초생활보장 신청 결과 확인하기"
  date: string // "2027-01-27" (하루 종일 일정)
  description: string // 어디서 확인할지, 안 됐으면 누구에게 물을지, 예외
}

const compact = (iso: string) => iso.replaceAll('-', '') // "2027-01-27" → "20270127"

// 하루 종일 일정은 끝 날짜를 "다음 날"로 적는 것이 표준이다.
function nextDay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const next = new Date(y, m - 1, d + 1)
  const mm = String(next.getMonth() + 1).padStart(2, '0')
  const dd = String(next.getDate()).padStart(2, '0')
  return `${next.getFullYear()}${mm}${dd}`
}

// .ics 글자 규칙: 쉼표·세미콜론·역슬래시는 앞에 역슬래시, 줄바꿈은 \n
const escape = (text: string) => text.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')

// 아이폰·삼성·아웃룩 캘린더가 읽는 표준 일정 파일 (RFC 5545)
export function buildIcs(r: CheckReminder): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//yongin-minwon-guide//KO',
    'BEGIN:VEVENT',
    `UID:${compact(r.date)}-${Math.random().toString(36).slice(2)}@yongin-minwon-guide`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(r.date)}`,
    `DTEND;VALUE=DATE:${nextDay(r.date)}`,
    `SUMMARY:${escape(r.title)}`,
    `DESCRIPTION:${escape(r.description)}`,
    // 하루 종일 일정은 그날 0시가 시작이라, 9시간 뒤(오전 9시)에 알림을 울린다
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escape(r.title)}`,
    'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

// 버튼을 누르면 .ics 파일을 내려받는다. 휴대폰에서는 "캘린더에 추가" 화면이 바로 열린다.
export function downloadIcs(r: CheckReminder): void {
  const blob = new Blob([buildIcs(r)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `민원확인-${r.date}.ics`
  a.click()
  URL.revokeObjectURL(url)
}

// 구글 캘린더의 일정 추가 화면 링크. 일정 내용(민원 이름, 날짜)만 담고 개인 정보는 담지 않는다.
export function googleCalendarUrl(r: CheckReminder): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: r.title,
    dates: `${compact(r.date)}/${nextDay(r.date)}`,
    details: r.description,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}
