import { useState } from 'react'
import type { ViewType, Selection } from './types'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import GraphView from './components/GraphView'
import ListView from './components/ListView'
import RelationView from './components/RelationView'
import DetailPanel from './components/DetailPanel'
import { DEFAULT_ONTOLOGY_ID, ONTOLOGY_OPTIONS, getOntologyById } from './data/ontology'

const VALID_ONTOLOGY_IDS = new Set(ONTOLOGY_OPTIONS.map(option => option.id))

export default function App() {
  const [view, setView] = useState<ViewType>('graph')
  const [selection, setSelection] = useState<Selection>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [ontologyId, setOntologyId] = useState(DEFAULT_ONTOLOGY_ID)

  const ontology = getOntologyById(ontologyId)

  const handleOntologyChange = (nextOntologyId: string) => {
    if (!VALID_ONTOLOGY_IDS.has(nextOntologyId)) return
    if (nextOntologyId === ontologyId) return

    setOntologyId(nextOntologyId)
    setSelection(null)
    setSearchQuery('')
  }

  return (
    <div className="app">
      <Header
        view={view}
        onViewChange={setView}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        ontologyId={ontologyId}
        ontologyOptions={ONTOLOGY_OPTIONS}
        onOntologyChange={handleOntologyChange}
      />
      <Sidebar ontology={ontology} selection={selection} onSelect={setSelection} />
      <main className="main">
        {view === 'graph' && (
          <GraphView
            ontology={ontology}
            selection={selection}
            onSelect={setSelection}
            searchQuery={searchQuery}
          />
        )}
        {view === 'list' && (
          <ListView ontology={ontology} searchQuery={searchQuery} onSelect={setSelection} />
        )}
        {view === 'relation' && (
          <RelationView ontology={ontology} searchQuery={searchQuery} onSelect={setSelection} />
        )}
      </main>
      <DetailPanel ontology={ontology} selection={selection} />
    </div>
  )
}
