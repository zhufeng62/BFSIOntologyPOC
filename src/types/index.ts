export type Category =
  | 'industry'
  | 'company'
  | 'trial'
  | 'product'
  | 'market'
  | 'policy'
  | 'event'
  | 'geo'
  | 'reified'

export type Priority = 'P0' | 'P1' | 'P2' | 'P3'

export type ViewType = 'graph' | 'list' | 'relation'

export type Selection =
  | { type: 'class'; id: string }
  | { type: 'relation'; name: string; groupName: string }
  | { type: 'relGroup'; groupName: string }
  | { type: 'rules' }
  | null

export interface Property {
  name: string
  type: string
  desc: string
}

export interface OntologyClass {
  id: string
  cn: string
  category: Category
  prefix: string
  priority: Priority
  description: string
  properties: Property[]
  constraints: string[]
}

export interface Relation {
  name: string
  from: string
  to: string
  desc: string
  traits?: string[]
}

export interface RelationGroup {
  group: string
  color: string
  relations: Relation[]
}

export interface CategoryInfo {
  label: string
  color: string
  prefix: string
}

export interface BusinessRule {
  rule: string
  type: '推理' | '约束'
}

export type InstanceValue = string | number | boolean | string[]

export interface OntologyInstanceProperty {
  name: string
  value: InstanceValue
}

export interface OntologyInstance {
  id: string
  classId: string
  label: string
  subtitle?: string
  summary?: string
  properties: OntologyInstanceProperty[]
  source?: string
}

export interface OntologyDataset {
  id: string
  label: string
  description: string
  categories: Record<Category, CategoryInfo>
  classes: OntologyClass[]
  relationGroups: RelationGroup[]
  businessRules: BusinessRule[]
  instancesByClass?: Record<string, OntologyInstance[]>
}

export interface OntologyOption {
  id: string
  label: string
}
