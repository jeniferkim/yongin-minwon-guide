import { useState, type FormEvent } from 'react'
import { fetchGuidance } from './api/guidance'
import AfterApplyCard from './components/AfterApplyCard'
import BeforeApplyCard from './components/BeforeApplyCard'
import { SERVICE_CONTENT } from './content/services'
import type { GuidanceResult, Mode } from './types/guidance'
import { todayIso } from './utils/date'
import './App.css'

// 고를 수 있는 민원 (service_guide의 code와 같아야 한다)
const SERVICES = [
  { code: 'basic-living', label: '기초생활보장 신청' },
  { code: 'road-occupancy', label: '도로점용허가' },
]

export default function App() {
  const [service, setService] = useState(SERVICES[0].code)
  const [mode, setMode] = useState<Mode>('before')
  const [receivedDate, setReceivedDate] = useState(todayIso())
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GuidanceResult | null>(null)
  const [shownMode, setShownMode] = useState<Mode>('before') // 결과를 불러올 때의 상황 (라디오만 바꿔도 카드가 바뀌지 않게)

  // 폼 제출과 "다시 시도" 버튼이 같이 쓴다
  async function load() {
    setLoading(true)
    // 신청 전이면 오늘 신청한다고 보고 계산한다
    setResult(await fetchGuidance(service, mode === 'before' ? todayIso() : receivedDate))
    setShownMode(mode)
    setLoading(false)
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault() // 폼 제출 때 페이지가 새로고침되지 않게
    load()
  }

  return (
    <main className="page">
      <h1>용인시 민원 처리 기간 안내</h1>
      <p className="lead">비슷한 민원이 실제로 얼마나 걸렸는지 보고, 언제쯤 끝날지 가늠해 보세요.</p>

      <form className="form" onSubmit={handleSubmit}>
        <label>
          민원
          <select value={service} onChange={(e) => setService(e.target.value)}>
            {SERVICES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="mode">
          <legend>지금 상황</legend>
          <label className="mode-option">
            <input type="radio" name="mode" checked={mode === 'before'} onChange={() => setMode('before')} />
            아직 신청 전이에요
          </label>
          <label className="mode-option">
            <input type="radio" name="mode" checked={mode === 'after'} onChange={() => setMode('after')} />
            이미 신청했어요
          </label>
        </fieldset>
        {mode === 'after' && (
          <label>
            접수일
            <input
              type="date"
              value={receivedDate}
              max={todayIso()}
              onChange={(e) => setReceivedDate(e.target.value)}
              required
            />
          </label>
        )}
        <button type="submit" disabled={loading}>
          {loading ? '불러오는 중…' : '확인하기'}
        </button>
      </form>

      <p className="hint">
        찾는 민원이 없나요? 지금은 2개 민원만 안내해요.{' '}
        <a href="https://www.gov.kr" target="_blank" rel="noreferrer">
          정부24에서 찾아보기
        </a>
      </p>

      {result?.kind === 'ok' &&
        (shownMode === 'before' ? (
          <BeforeApplyCard data={result.data} content={SERVICE_CONTENT[result.data.code]} />
        ) : (
          <AfterApplyCard data={result.data} content={SERVICE_CONTENT[result.data.code]} today={todayIso()} />
        ))}

      {result?.kind === 'notFound' && (
        <section className="card">
          <h2>안내 정보가 없는 민원이에요</h2>
          <p>정부24에서 민원 이름으로 처리 기간을 확인해 주세요.</p>
        </section>
      )}

      {/* 서버가 죽으면 API의 contact도 못 받으므로 연락처를 화면에 직접 적는다 */}
      {result?.kind === 'error' && (
        <section className="card">
          <h2>잠시 안내를 불러오지 못했어요</h2>
          <p>죄송해요. 잠시 후 다시 시도해 주세요. 급하면 주소지 읍·면·동 행정복지센터에 문의해 주세요.</p>
          <button onClick={load} disabled={loading}>
            다시 시도
          </button>
        </section>
      )}
    </main>
  )
}
