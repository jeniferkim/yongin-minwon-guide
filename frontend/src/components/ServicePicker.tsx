import { useId, useState } from 'react'
import type { ServiceSummary } from '../types/guidance'

type Props = {
  services: ServiceSummary[]
  value: string | null // 고른 민원의 code
  onChange: (code: string) => void
}

// 공백을 빼고 비교한다: "기초 연금"으로 찾아도 "기초연금 신청"이 나오게
const normalize = (text: string) => text.replace(/\s+/g, '').toLowerCase()

// 민원 이름으로 찾아서 고른다. 민원이 늘어나면 select 목록은 끝까지 내려 봐야 해서 검색으로 바꿨다.
export default function ServicePicker({ services, value, onChange }: Props) {
  const selected = services.find((s) => s.code === value)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const listId = useId()

  const matches = services.filter((s) => normalize(s.displayName).includes(normalize(query)))

  function choose(s: ServiceSummary) {
    onChange(s.code)
    setQuery('')
    setOpen(false)
  }

  return (
    <div className="picker">
      <input
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        placeholder={selected ? selected.displayName : '민원 이름으로 찾기 (예: 기초연금)'}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        // 목록을 누르기 전에 닫히지 않게 조금 늦게 닫는다
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && open && matches.length > 0) {
            e.preventDefault() // 폼이 제출되지 않게
            choose(matches[0])
          }
          if (e.key === 'Escape') setOpen(false)
        }}
      />
      {selected && !open && <p className="picker-selected">선택: {selected.displayName}</p>}
      {open && (
        <ul id={listId} role="listbox" className="picker-list">
          {matches.map((s) => (
            <li key={s.code} role="option" aria-selected={s.code === value}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => choose(s)}>
                {s.displayName}
              </button>
            </li>
          ))}
          {matches.length === 0 && <li className="picker-empty">"{query}"에 맞는 민원이 없어요</li>}
        </ul>
      )}
    </div>
  )
}
