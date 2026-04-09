import type { OntologyDataset, Selection } from '../types'

interface Props {
  ontology: OntologyDataset
  selection: Selection
  onSelect: (s: Selection) => void
}

export default function Sidebar({ ontology, selection, onSelect }: Props) {
  const grouped: Record<string, typeof ontology.classes> = {}
  for (const cls of ontology.classes) {
    if (!grouped[cls.category]) grouped[cls.category] = []
    grouped[cls.category].push(cls)
  }

  const isClassActive = (id: string) =>
    selection?.type === 'class' && selection.id === id

  const isRelGroupActive = (name: string) =>
    (selection?.type === 'relGroup' && selection.groupName === name) ||
    (selection?.type === 'relation' && selection.groupName === name)

  const isRulesActive = () => selection?.type === 'rules'

  return (
    <nav className="sidebar">
      {Object.entries(grouped).map(([catKey, clsList]) => {
        const cat = ontology.categories[catKey as keyof typeof ontology.categories]
        return (
          <div key={catKey}>
            <div className="sidebar__section-title">{cat.label}</div>
            {clsList.map(cls => (
              <div
                key={cls.id}
                className={`sidebar__item${isClassActive(cls.id) ? ' sidebar__item--active' : ''}`}
                onClick={() => onSelect({ type: 'class', id: cls.id })}
              >
                <span className="sidebar__dot" style={{ background: cat.color }} />
                <span>{cls.cn}</span>
                <span className="sidebar__count">{cls.properties.length}</span>
              </div>
            ))}
          </div>
        )
      })}

      <div className="sidebar__section-title" style={{ marginTop: 8 }}>关系组</div>
      {ontology.relationGroups.map(rg => (
        <div
          key={rg.group}
          className={`sidebar__item${isRelGroupActive(rg.group) ? ' sidebar__item--active' : ''}`}
          onClick={() => onSelect({ type: 'relGroup', groupName: rg.group })}
        >
          <span className="sidebar__dot" style={{ background: rg.color }} />
          <span>{rg.group}</span>
          <span className="sidebar__count">{rg.relations.length}</span>
        </div>
      ))}

      <div className="sidebar__section-title" style={{ marginTop: 8 }}>约束与推理</div>
      <div
        className={`sidebar__item${isRulesActive() ? ' sidebar__item--active' : ''}`}
        onClick={() => onSelect({ type: 'rules' })}
      >
        <span className="sidebar__dot" style={{ background: '#ef4444' }} />
        <span>业务规则</span>
        <span className="sidebar__count">{ontology.businessRules.length}</span>
      </div>
    </nav>
  )
}
