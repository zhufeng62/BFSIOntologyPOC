import type { OntologyDataset, Selection } from '../types'

interface Props {
  ontology: OntologyDataset
  searchQuery: string
  onSelect: (s: Selection) => void
}

export default function ListView({ ontology, searchQuery, onSelect }: Props) {
  const q = searchQuery.toLowerCase()
  const filtered = ontology.classes.filter(c =>
    !q ||
    c.id.toLowerCase().includes(q) ||
    c.cn.includes(searchQuery) ||
    c.description.includes(searchQuery) ||
    c.category.includes(q)
  )

  return (
    <div className="list-view">
      <div className="view-header">
        <h2>对象类列表</h2>
        <span className="view-header__badge">{filtered.length} 个类</span>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>名称</th>
            <th>英文标识</th>
            <th>分类</th>
            <th>属性数</th>
            <th>优先级</th>
            <th>前缀</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(cls => {
            const cat = ontology.categories[cls.category]
            return (
              <tr key={cls.id} onClick={() => onSelect({ type: 'class', id: cls.id })}>
                <td className="cell-name">{cls.cn}</td>
                <td><span className="tag">{cls.id}</span></td>
                <td style={{ color: cat.color }}>{cat.label}</td>
                <td>{cls.properties.length}</td>
                <td>
                  <span className={`priority-badge priority-${cls.priority.toLowerCase()}`}>
                    {cls.priority}
                  </span>
                </td>
                <td><span className="tag">{cls.prefix}:</span></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
