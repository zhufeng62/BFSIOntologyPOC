import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import type { OntologyDataset, Selection } from '../types'

interface Props {
  ontology: OntologyDataset
  selection: Selection
  onSelect: (s: Selection) => void
  searchQuery: string
}

interface NodeDatum extends d3.SimulationNodeDatum {
  id: string
  label: string
  category: string
  color: string
  propCount: number
  radius: number
}

interface EdgeDatum {
  source: string | NodeDatum
  target: string | NodeDatum
  label: string
  groupColor: string
}

function buildGraphData(ontology: OntologyDataset): { nodes: NodeDatum[]; edges: EdgeDatum[] } {
  const nodes: NodeDatum[] = ontology.classes
    .map(cls => ({
      id: cls.id,
      label: cls.cn,
      category: cls.category,
      color: ontology.categories[cls.category].color,
      propCount: cls.properties.length,
      radius: cls.category === 'reified'
        ? 12 + cls.properties.length * 0.45
        : 14 + cls.properties.length * 0.7,
    }))

  const nodeIds = new Set(nodes.map(n => n.id))
  const edgeSet = new Set<string>()
  const edges: EdgeDatum[] = []

  for (const rg of ontology.relationGroups) {
    for (const r of rg.relations) {
      for (const f of r.from.split('/')) {
        for (const t of r.to.split('/')) {
          if (nodeIds.has(f) && nodeIds.has(t)) {
            const key = `${f}→${t}→${r.name}`
            if (!edgeSet.has(key)) {
              edgeSet.add(key)
              edges.push({ source: f, target: t, label: r.name, groupColor: rg.color })
            }
          }
        }
      }
    }
  }

  return { nodes, edges }
}

export default function GraphView({ ontology, selection, onSelect, searchQuery }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const simRef = useRef<d3.Simulation<NodeDatum, EdgeDatum> | null>(null)
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null)
  const nodeSelRef = useRef<d3.Selection<SVGGElement, NodeDatum, SVGGElement, unknown> | null>(null)
  const edgeLabelSelRef = useRef<d3.Selection<SVGTextElement, EdgeDatum, SVGGElement, unknown> | null>(null)
  const [showLabels, setShowLabels] = useState(true)
  const showLabelsRef = useRef(showLabels)
  const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null)

  useEffect(() => {
    showLabelsRef.current = showLabels
  }, [showLabels])

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return

    const container = containerRef.current
    const { nodes, edges } = buildGraphData(ontology)

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    setTooltip(null)

    const width = svgRef.current.clientWidth || container.clientWidth || 800
    const height = svgRef.current.clientHeight || container.clientHeight || 600

    // Arrow markers per color
    const defs = svg.append('defs')
    const colors = [...new Set(edges.map(e => e.groupColor))]
    for (const c of colors) {
      defs.append('marker')
        .attr('id', `arrow-${c.slice(1)}`)
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 32).attr('refY', 0)
        .attr('markerWidth', 5).attr('markerHeight', 5)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', c)
        .attr('opacity', 0.55)
    }

    const g = svg.append('g')

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.15, 5])
      .on('zoom', e => g.attr('transform', e.transform.toString()))
    svg.call(zoom)
    zoomRef.current = zoom

    // Links
    const link = g.append('g').selectAll<SVGLineElement, EdgeDatum>('line')
      .data(edges).join('line')
      .attr('stroke', d => d.groupColor)
      .attr('stroke-opacity', 0.22)
      .attr('stroke-width', 1.4)
      .attr('marker-end', d => `url(#arrow-${d.groupColor.slice(1)})`)

    // Edge labels
    const edgeLabel = g.append('g').selectAll<SVGTextElement, EdgeDatum>('text')
      .data(edges).join('text')
      .attr('class', 'edge-label')
      .text(d => d.label)
      .attr('opacity', showLabelsRef.current ? 0.6 : 0)

    // Node groups
    const node = g.append('g')
      .selectAll<SVGGElement, NodeDatum>('g')
      .data(nodes).join('g')
      .attr('cursor', 'pointer')

    node.append('circle')
      .attr('r', d => d.radius)
      .attr('fill', d => d.color)
      .attr('fill-opacity', 0.12)
      .attr('stroke', d => d.color)
      .attr('stroke-width', 1.8)
      .attr('stroke-opacity', 0.6)

    node.append('circle')
      .attr('r', 4)
      .attr('fill', d => d.color)
      .attr('fill-opacity', 0.9)

    node.append('text')
      .attr('class', 'node-label')
      .attr('dy', d => -(d.radius + 6))
      .text(d => d.label)

    node.append('text')
      .attr('class', 'node-sublabel')
      .attr('dy', d => -(d.radius - 4))
      .text(d => d.id)

    // Interactions
    node
      .on('mouseover', function (event, d) {
        d3.select(this).select('circle').attr('fill-opacity', 0.28).attr('stroke-opacity', 1)
        link.attr('stroke-opacity', e => {
          const sid = typeof e.source === 'string' ? e.source : (e.source as NodeDatum).id
          const tid = typeof e.target === 'string' ? e.target : (e.target as NodeDatum).id
          return sid === d.id || tid === d.id ? 0.7 : 0.06
        })
        edgeLabel.attr('opacity', e => {
          if (!showLabelsRef.current) return 0
          const sid = typeof e.source === 'string' ? e.source : (e.source as NodeDatum).id
          const tid = typeof e.target === 'string' ? e.target : (e.target as NodeDatum).id
          return sid === d.id || tid === d.id ? 1 : 0
        })
        const rect = (event.target as Element).closest('.graph-view')!.getBoundingClientRect()
        setTooltip({
          x: event.clientX - rect.left + 12,
          y: event.clientY - rect.top + 12,
          text: `${d.label}  (${d.id}) — ${d.propCount} 个属性`,
        })
      })
      .on('mouseout', function () {
        d3.select(this).select('circle').attr('fill-opacity', 0.12).attr('stroke-opacity', 0.6)
        link.attr('stroke-opacity', 0.22)
        edgeLabel.attr('opacity', showLabelsRef.current ? 0.6 : 0)
        setTooltip(null)
      })
      .on('click', (_e, d) => {
        onSelect({ type: 'class', id: d.id })
      })

    // Drag
    const drag = d3.drag<SVGGElement, NodeDatum>()
      .on('start', (event, d) => {
        if (!event.active) sim.alphaTarget(0.3).restart()
        d.fx = d.x; d.fy = d.y
      })
      .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y })
      .on('end', (event, d) => {
        if (!event.active) sim.alphaTarget(0)
        d.fx = null; d.fy = null
      })
    node.call(drag)

    const sim = d3.forceSimulation<NodeDatum>(nodes)
      .force('link', d3.forceLink<NodeDatum, EdgeDatum>(edges).id(d => d.id).distance(170))
      .force('charge', d3.forceManyBody().strength(-700))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide<NodeDatum>().radius(d => d.radius + 12))
      .on('tick', () => {
        link
          .attr('x1', d => (d.source as NodeDatum).x!)
          .attr('y1', d => (d.source as NodeDatum).y!)
          .attr('x2', d => (d.target as NodeDatum).x!)
          .attr('y2', d => (d.target as NodeDatum).y!)

        edgeLabel
          .attr('x', d => ((d.source as NodeDatum).x! + (d.target as NodeDatum).x!) / 2)
          .attr('y', d => ((d.source as NodeDatum).y! + (d.target as NodeDatum).y!) / 2)

        node.attr('transform', d => `translate(${d.x!},${d.y!})`)
      })

    simRef.current = sim

    edgeLabelSelRef.current = edgeLabel
    nodeSelRef.current = node

    return () => {
      sim.stop()
      edgeLabelSelRef.current = null
      nodeSelRef.current = null
    }
  }, [ontology, onSelect])

  // Highlight nodes based on search
  useEffect(() => {
    const nodeSel = nodeSelRef.current
    if (!nodeSel) return
    if (!searchQuery) {
      nodeSel.select('circle').attr('fill-opacity', 0.12).attr('stroke-opacity', 0.6)
      return
    }
    const q = searchQuery.toLowerCase()
    nodeSel.select('circle')
      .attr('fill-opacity', d =>
        d.label.includes(searchQuery) || d.id.toLowerCase().includes(q) ? 0.35 : 0.04)
      .attr('stroke-opacity', d =>
        d.label.includes(searchQuery) || d.id.toLowerCase().includes(q) ? 1 : 0.15)
  }, [searchQuery])

  // Highlight selected node
  useEffect(() => {
    const nodeSel = nodeSelRef.current
    if (!nodeSel) return

    if (selection?.type !== 'class') {
      nodeSel.select('circle')
        .attr('stroke-width', 1.8)
        .attr('stroke-opacity', 0.6)
      return
    }

    nodeSel.select('circle')
      .attr('stroke-width', d => d.id === selection.id ? 3 : 1.8)
      .attr('stroke-opacity', d => d.id === selection.id ? 1 : 0.6)
      .attr('fill-opacity', d => d.id === selection.id ? 0.3 : 0.12)
  }, [selection])

  const doZoom = (factor: number) => {
    if (!svgRef.current || !zoomRef.current) return
    d3.select(svgRef.current).transition().duration(280)
      .call(zoomRef.current.scaleBy, factor)
  }

  const resetZoom = () => {
    if (!svgRef.current || !zoomRef.current || !containerRef.current) return
    const w = containerRef.current.clientWidth
    const h = containerRef.current.clientHeight
    d3.select(svgRef.current).transition().duration(450)
      .call(zoomRef.current.transform,
        d3.zoomIdentity.translate(w / 2, h / 2).scale(0.72).translate(-w / 2, -h / 2))
  }

  const toggleLabels = () => {
    setShowLabels(v => {
      const next = !v
      edgeLabelSelRef.current?.attr('opacity', next ? 0.6 : 0)
      return next
    })
  }

  return (
    <div className="graph-view" ref={containerRef}>
      <svg ref={svgRef} />

      {/* Legend */}
      <div className="graph-legend">
        <div className="graph-legend__title">对象分类</div>
        {Object.entries(ontology.categories)
          .filter(([k]) => ontology.classes.some(c => c.category === k))
          .map(([k, cat]) => {
            const count = ontology.classes.filter(c => c.category === k).length
            return (
              <div key={k} className="graph-legend__item">
                <span className="graph-legend__dot" style={{ background: cat.color }} />
                {cat.label} ({count})
              </div>
            )
          })}
      </div>

      {/* Controls */}
      <div className="graph-controls">
        <button onClick={() => doZoom(1.35)} title="放大">+</button>
        <button onClick={() => doZoom(0.74)} title="缩小">−</button>
        <button onClick={resetZoom} title="重置视图">⊙</button>
        <button
          onClick={toggleLabels}
          className={showLabels ? 'active' : ''}
          title="切换关系标签"
        >≡</button>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="graph-tooltip graph-tooltip--visible"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  )
}
