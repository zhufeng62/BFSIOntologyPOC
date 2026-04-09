import type { OntologyDataset, Selection } from '../types'

interface Props {
  ontology: OntologyDataset
  searchQuery: string
  onSelect: (s: Selection) => void
}

export default function RelationView({ ontology, searchQuery, onSelect }: Props) {
  const q = searchQuery.toLowerCase()
  const totalCount = ontology.relationGroups.reduce((s, g) => s + g.relations.length, 0)

  const filteredGroups = ontology.relationGroups.map(rg => ({
    ...rg,
    relations: rg.relations.filter(r =>
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.desc.includes(searchQuery) ||
      r.from.toLowerCase().includes(q) ||
      r.to.toLowerCase().includes(q)
    ),
  })).filter(rg => rg.relations.length > 0)

  const visibleCount = filteredGroups.reduce((s, g) => s + g.relations.length, 0)

  return (
    <div className="relation-view">
      <div className="view-header">
        <h2>关系列表</h2>
        <span className="view-header__badge">
          {q ? `${visibleCount} / ${totalCount}` : `${totalCount} 个关系`}
        </span>
      </div>

      {filteredGroups.map(rg => (
        <div key={rg.group} className="rel-group">
          <div className="rel-group__title">
            <span
              style={{
                width: 8, height: 8, borderRadius: '50%',
                background: rg.color, display: 'inline-block', flexShrink: 0,
              }}
            />
            {rg.group}
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>关系名</th>
                <th>主体域</th>
                <th style={{ width: 20 }}></th>
                <th>客体域</th>
                <th>说明</th>
                <th>特性</th>
              </tr>
            </thead>
            <tbody>
              {rg.relations.map(r => (
                <tr
                  key={r.name}
                  onClick={() => onSelect({ type: 'relation', name: r.name, groupName: rg.group })}
                >
                  <td className="cell-name">
                    <span className="tag" style={{ color: rg.color }}>{r.name}</span>
                  </td>
                  <td>{r.from}</td>
                  <td style={{ color: 'var(--text-muted)', textAlign: 'center' }}>→</td>
                  <td>{r.to}</td>
                  <td>{r.desc}</td>
                  <td>
                    {(r.traits ?? []).map(t => (
                      <span key={t} className="tag">{t}</span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  )
}
