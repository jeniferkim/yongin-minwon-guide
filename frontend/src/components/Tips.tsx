import type { Note } from '../content/services'

type Props = { title: string; items: Note[] }

// 한 줄 제목만 보이고, 설명이 있는 항목은 눌러야 펼쳐진다.
export default function Tips({ title, items }: Props) {
  if (items.length === 0) return null // 확인한 내용이 없으면 제목도 보여 주지 않는다
  return (
    <div className="tips">
      <p className="section-title">{title}</p>
      <ul>
        {items.map((item) =>
          item.detail ? (
            <li key={item.title}>
              <details>
                <summary>{item.title}</summary>
                <p>{item.detail}</p>
              </details>
            </li>
          ) : (
            <li key={item.title} className="plain">
              {item.title}
            </li>
          ),
        )}
      </ul>
    </div>
  )
}
