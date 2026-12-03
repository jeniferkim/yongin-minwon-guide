import type { GuidanceResult } from '../types/guidance'

// 주소 없이 경로만 쓴다. 개발 중에는 Vite 프록시가 Spring(8080)으로 넘겨 준다.
export async function fetchGuidance(service: string, receivedDate: string): Promise<GuidanceResult> {
  const params = new URLSearchParams({ service, receivedDate })
  try {
    const res = await fetch(`/api/guidance?${params}`)
    if (res.status === 404) return { kind: 'notFound' }
    if (!res.ok) return { kind: 'error' }
    return { kind: 'ok', data: await res.json() }
  } catch {
    return { kind: 'error' } // 서버가 꺼져 있거나 네트워크 문제
  }
}
