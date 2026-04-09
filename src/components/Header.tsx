import type { OntologyOption, ViewType } from '../types'

interface Props {
  view: ViewType
  onViewChange: (v: ViewType) => void
  searchQuery: string
  onSearch: (q: string) => void
  ontologyId: string
  ontologyOptions: OntologyOption[]
  onOntologyChange: (ontologyId: string) => void
}

const VIEWS: { id: ViewType; label: string }[] = [
  { id: 'graph',    label: '图谱视图' },
  { id: 'list',     label: '对象列表' },
  { id: 'relation', label: '关系列表' },
]

export default function Header({
  view,
  onViewChange,
  searchQuery,
  onSearch,
  ontologyId,
  ontologyOptions,
  onOntologyChange,
}: Props) {
  return (
    <header className="header">
      <div className="header__logo">
        <span className="header__logo-icon">◈</span>
        <div className="header__ontology-picker">
          <span className="header__ontology-label">本体名称</span>
          <select
            className="header__ontology-select"
            value={ontologyId}
            onChange={e => onOntologyChange(e.target.value)}
          >
            {ontologyOptions.map(option => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="header__tabs">
        {VIEWS.map(v => (
          <button
            key={v.id}
            className={`header__tab${view === v.id ? ' header__tab--active' : ''}`}
            onClick={() => onViewChange(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="header__search">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          placeholder="搜索对象或关系…"
          value={searchQuery}
          onChange={e => onSearch(e.target.value)}
        />
      </div>
    </header>
  )
}
