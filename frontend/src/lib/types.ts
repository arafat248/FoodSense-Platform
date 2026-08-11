export interface User {
  id: number
  email: string
  full_name: string
  household_size: number
  dietary_preferences: string
  budget_range: number | null
  location: string
  username?: string
  is_staff?: boolean
  profile_picture?: string | null
  profile_picture_url?: string | null
}

export interface ConsumptionLog {
  id: number
  item_name: string
  quantity: number
  unit: string
  category: string
  date: string
  notes?: string
}

export interface Resource {
  id: number
  title: string
  description: string
  url: string
  category: string
  resource_type: string
}

export interface RecommendedResource {
  resource: Resource
  reason: string
}

export interface InventorySummary {
  total_items: number
  expiring_soon: number
}

export interface DashboardData {
  user: User
  recent_logs: ConsumptionLog[]
  inventory_summary: InventorySummary
  weekly_summary: Record<string, number>
  recommended_resources: Resource[]
}
