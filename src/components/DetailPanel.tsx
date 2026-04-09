import { useEffect, useState } from 'react'
import type { InstanceValue, OntologyDataset, OntologyInstance, Selection } from '../types'

interface Props {
  ontology: OntologyDataset
  selection: Selection
}

function EmptyState() {
  return (
    <div className="detail-empty">
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 3v18M3 9h6M3 15h6M15 3v18M15 9h6M15 15h6" />
      </svg>
      <p>选择左侧对象或关系查看详情</p>
    </div>
  )
}

function renderInstanceValue(value: InstanceValue) {
  if (Array.isArray(value)) {
    return (
      <div className="instance-array">
        {value.map(item => (
          <span key={item} className="instance-pill">{item}</span>
        ))}
      </div>
    )
  }
  if (typeof value === 'boolean') return value ? '是' : '否'
  return String(value)
}

function InstanceCards({ instances }: { instances: OntologyInstance[] }) {
  return (
    <div className="instance-list">
      {instances.map(instance => (
        <article key={instance.id} className="instance-card">
          <div className="instance-card__header">
            <div>
              <div className="instance-card__title">{instance.label}</div>
              {instance.subtitle && (
                <div className="instance-card__subtitle">{instance.subtitle}</div>
              )}
            </div>
          </div>

          {instance.summary && (
            <p className="instance-card__summary">{instance.summary}</p>
          )}

          <table className="prop-table prop-table--instance">
            <tbody>
              {instance.properties.map(property => (
                <tr key={`${instance.id}-${property.name}`}>
                  <td className="prop-field">{property.name}</td>
                  <td className="prop-desc">{renderInstanceValue(property.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {instance.source && (
            <div className="instance-card__source">来源：{instance.source}</div>
          )}
        </article>
      ))}
    </div>
  )
}

function ClassDetail({ ontology, id }: { ontology: OntologyDataset; id: string }) {
  const instances = ontology.instancesByClass?.[id] ?? []
  const [showInstances, setShowInstances] = useState(false)

  useEffect(() => {
    setShowInstances(false)
  }, [id, ontology.id])

  const cls = ontology.classes.find(c => c.id === id)
  if (!cls) return <EmptyState />
  const cat = ontology.categories[cls.category]

  const related: { name: string; other: string; dir: 'out' | 'in'; groupColor: string }[] = []
  for (const rg of ontology.relationGroups) {
    for (const r of rg.relations) {
      const froms = r.from.split('/')
      const tos = r.to.split('/')
      if (froms.includes(id)) related.push({ name: r.name, other: r.to, dir: 'out', groupColor: rg.color })
      else if (tos.includes(id)) related.push({ name: r.name, other: r.from, dir: 'in', groupColor: rg.color })
    }
  }

  return (
    <div className="fade-in">
      <div className="detail-header">
        <div className="detail-header__top">
          <div>
            <span
              className="detail-header__badge"
              style={{ background: `${cat.color}22`, color: cat.color }}
            >
              {cat.label} · {cls.prefix}:
            </span>
            <div className="detail-header__title">{cls.cn}</div>
            <div className="detail-header__sub">{cls.id}</div>
          </div>

          {instances.length > 0 && (
            <button
              type="button"
              className={`detail-action${showInstances ? ' detail-action--active' : ''}`}
              onClick={() => setShowInstances(value => !value)}
            >
              {showInstances ? '收起实例' : `查看实例 (${instances.length})`}
            </button>
          )}
        </div>
      </div>

      <div className="detail-section">
        <div className="detail-section__label">描述</div>
        <p className="detail-section__desc">{cls.description}</p>
      </div>

      <div className="detail-section">
        <div className="detail-section__label">元信息</div>
        <table className="prop-table">
          <tbody>
            <tr>
              <td className="prop-field">优先级</td>
              <td>
                <span className={`priority-badge priority-${cls.priority.toLowerCase()}`}>
                  {cls.priority}
                </span>
              </td>
            </tr>
            <tr>
              <td className="prop-field">命名前缀</td>
              <td className="prop-type">{cls.prefix}:</td>
            </tr>
            <tr>
              <td className="prop-field">属性数量</td>
              <td className="prop-desc">{cls.properties.length}</td>
            </tr>
            <tr>
              <td className="prop-field">实例数量</td>
              <td className="prop-desc">{instances.length}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {showInstances && instances.length > 0 && (
        <div className="detail-section">
          <div className="detail-section__heading">
            <div className="detail-section__label">对象实例</div>
            <span className="detail-section__meta">{instances.length} 条</span>
          </div>
          <InstanceCards instances={instances} />
        </div>
      )}

      <div className="detail-section">
        <div className="detail-section__label">数据属性 ({cls.properties.length})</div>
        <table className="prop-table">
          <tbody>
            {cls.properties.map(p => (
              <tr key={p.name}>
                <td className="prop-field">{p.name}</td>
                <td className="prop-type">{p.type}</td>
                <td className="prop-desc">{p.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {related.length > 0 && (
        <div className="detail-section">
          <div className="detail-section__label">关联关系 ({related.length})</div>
          {related.map((r, i) => (
            <div key={i} className="rel-edge">
              <span className="rel-edge__dir">{r.dir === 'out' ? '→' : '←'}</span>
              <span className="rel-edge__name" style={{ color: r.groupColor }}>{r.name}</span>
              <span className="rel-edge__target">{r.other}</span>
            </div>
          ))}
        </div>
      )}

      {cls.constraints.length > 0 && (
        <div className="detail-section">
          <div className="detail-section__label">约束规则</div>
          {cls.constraints.map((c, i) => (
            <div key={i} className="constraint-item">{c}</div>
          ))}
        </div>
      )}
    </div>
  )
}

function RelGroupDetail({ ontology, groupName }: { ontology: OntologyDataset; groupName: string }) {
  const rg = ontology.relationGroups.find(g => g.group === groupName)
  if (!rg) return <EmptyState />

  return (
    <div className="fade-in">
      <div className="detail-header">
        <span
          className="detail-header__badge"
          style={{ background: `${rg.color}22`, color: rg.color }}
        >
          关系组
        </span>
        <div className="detail-header__title">{rg.group}</div>
        <div className="detail-header__sub">{rg.relations.length} 个关系</div>
      </div>

      {rg.relations.map(r => (
        <div key={r.name} className="detail-section">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span className="tag" style={{ color: rg.color, fontSize: 13, fontWeight: 600 }}>{r.name}</span>
            {(r.traits ?? []).map(t => <span key={t} className="tag">{t}</span>)}
          </div>
          <table className="prop-table">
            <tbody>
              <tr>
                <td className="prop-field">主体域 (Domain)</td>
                <td className="prop-desc">{r.from}</td>
              </tr>
              <tr>
                <td className="prop-field">客体域 (Range)</td>
                <td className="prop-desc">{r.to}</td>
              </tr>
              <tr>
                <td className="prop-field">说明</td>
                <td className="prop-desc">{r.desc}</td>
              </tr>
            </tbody>
          </table>
        </div>
      ))}
    </div>
  )
}

function RelationDetail({ ontology, name, groupName }: { ontology: OntologyDataset; name: string; groupName: string }) {
  const rg = ontology.relationGroups.find(g => g.group === groupName)
  const r = rg?.relations.find(rel => rel.name === name)
  if (!rg || !r) return <EmptyState />

  return (
    <div className="fade-in">
      <div className="detail-header">
        <span
          className="detail-header__badge"
          style={{ background: `${rg.color}22`, color: rg.color }}
        >
          关系
        </span>
        <div className="detail-header__title">{r.name}</div>
        <div className="detail-header__sub">{r.desc}</div>
      </div>

      <div className="detail-section">
        <div className="detail-section__label">定义</div>
        <table className="prop-table">
          <tbody>
            <tr>
              <td className="prop-field">主体域 (Domain)</td>
              <td className="prop-desc">{r.from}</td>
            </tr>
            <tr>
              <td className="prop-field">客体域 (Range)</td>
              <td className="prop-desc">{r.to}</td>
            </tr>
            <tr>
              <td className="prop-field">所属分组</td>
              <td className="prop-desc" style={{ color: rg.color }}>{rg.group}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {r.traits && r.traits.length > 0 && (
        <div className="detail-section">
          <div className="detail-section__label">关系特性</div>
          {r.traits.map((t, i) => (
            <div key={i} className="constraint-item constraint-item--purple">{t}</div>
          ))}
        </div>
      )}
    </div>
  )
}

function RulesDetail({ ontology }: { ontology: OntologyDataset }) {
  const axioms = ontology.businessRules.filter(r => r.type === '约束')
  const inferences = ontology.businessRules.filter(r => r.type === '推理')

  return (
    <div className="fade-in">
      <div className="detail-header">
        <span
          className="detail-header__badge"
          style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}
        >
          约束与推理
        </span>
        <div className="detail-header__title">业务规则</div>
        <div className="detail-header__sub">{ontology.businessRules.length} 条规则</div>
      </div>

      {axioms.length > 0 && (
        <div className="detail-section">
          <div className="detail-section__label">结构约束 ({axioms.length})</div>
          {axioms.map((a, i) => (
            <div key={i} className="constraint-item">{a.rule}</div>
          ))}
        </div>
      )}

      {inferences.length > 0 && (
        <div className="detail-section">
          <div className="detail-section__label">推理规则 ({inferences.length})</div>
          {inferences.map((inf, i) => (
            <div key={i} className="constraint-item constraint-item--purple">{inf.rule}</div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function DetailPanel({ ontology, selection }: Props) {
  if (!selection) return <aside className="detail-panel"><EmptyState /></aside>

  return (
    <aside className="detail-panel">
      {selection.type === 'class' && <ClassDetail ontology={ontology} id={selection.id} />}
      {selection.type === 'relGroup' && <RelGroupDetail ontology={ontology} groupName={selection.groupName} />}
      {selection.type === 'relation' && (
        <RelationDetail ontology={ontology} name={selection.name} groupName={selection.groupName} />
      )}
      {selection.type === 'rules' && <RulesDetail ontology={ontology} />}
    </aside>
  )
}
