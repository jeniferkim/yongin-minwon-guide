import { useEffect, useState, type FormEvent } from 'react'
import { fetchGuidance, fetchServices } from './api/guidance'
import AfterApplyCard from './components/AfterApplyCard'
import BeforeApplyCard from './components/BeforeApplyCard'
import ServicePicker from './components/ServicePicker'
import { getContent } from './content/services'
import type { GuidanceResult, Mode, ServiceSummary } from './types/guidance'
import { todayIso } from './utils/date'
import './App.css'

export default function App() {
  // 고를 수 있는 민원은 서버에서 받는다 (service_guide에 있는 민원). null = 불러오는 중, [] = 불러오지 못함
  const [services, setServices] = useState<ServiceSummary[] | null>(null)
  const [service, setService] = useState<string | null>(null)
  const [mode, setMode] = useState<Mode>('before')
  const [receivedDate, setReceivedDate] = useState(todayIso())
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GuidanceResult | null>(null)
  const [shownMode, setShownMode] = useState<Mode>('before') // 결과를 불러올 때의 상황 (라디오만 바꿔도 카드가 바뀌지 않게)

  useEffect(() => {
    fetchServices().then((list) => setServices(list ?? []))
  }, [])

  // 폼 제출과 "다시 시도" 버튼이 같이 쓴다
  async function load() {
    if (service === null) return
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
        <div className="field">
          <span>민원</span>
          {services === null && <p className="hint">민원 목록을 불러오는 중…</p>}
          {services?.length === 0 && <p className="hint">민원 목록을 불러오지 못했어요. 잠시 후 새로고침해 주세요.</p>}
          {services && services.length > 0 && <ServicePicker services={services} value={service} onChange={setService} />}
        </div>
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
        <button type="submit" disabled={loading || service === null}>
          {loading ? '불러오는 중…' : '확인하기'}
        </button>
      </form>

      <p className="hint">
        찾는 민원이 없나요? 지금은 법정 처리기간을 확인한 {services?.length || ''}개 민원만 안내해요.{' '}
        <a href="https://www.gov.kr" target="_blank" rel="noreferrer">
          정부24에서 찾아보기
        </a>
      </p>

      {result?.kind === 'ok' &&
        (shownMode === 'before' ? (
          <BeforeApplyCard data={result.data} content={getContent(result.data)} />
        ) : (
          <AfterApplyCard data={result.data} content={getContent(result.data)} today={todayIso()} />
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
