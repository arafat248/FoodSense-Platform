import { useEffect, useState } from 'react'
import api from '../lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Users, TrendingUp, Package, BookOpen, BarChart3 } from 'lucide-react'

interface AnalyticsData {
  users: {
    total: number
    active: number
    with_logs: number
    with_inventory: number
  }
  popular_foods: Array<{ item_name: string; count: number }>
  category_trends: Array<{ category: string; total_quantity: number; count: number }>
  inventory: {
    total_items: number
    expiring_soon: number
  }
  resources: {
    by_category: Array<{ category: string; count: number }>
    total: number
  }
  engagement_rate: number
}

export default function Admin() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/admin/analytics/')
      setData(response.data)
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { error?: string } } }
      setError(axiosError.response?.data?.error || 'Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div>Loading analytics...</div>
  }

  if (error) {
    return (
      <div className="py-8 text-center">
        <p className="text-red-600">{error}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Admin access required. Please contact your administrator.
        </p>
      </div>
    )
  }

  if (!data) {
    return <div>No data available</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Admin Analytics</h1>
        <p className="text-muted-foreground">Platform statistics and insights</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.users.total}</div>
            <p className="text-xs text-muted-foreground">
              {data.users.active} active (last 30 days)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.engagement_rate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Active users / Total users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Inventory</CardTitle>
            <Package className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.inventory.total_items}</div>
            <p className="text-xs text-muted-foreground">
              {data.inventory.expiring_soon} expiring soon
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Resources</CardTitle>
            <BookOpen className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.resources.total}</div>
            <p className="text-xs text-muted-foreground">
              Available resources
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Popular Foods
            </CardTitle>
            <CardDescription>Most logged food items</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.popular_foods.slice(0, 10).map((food, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 border rounded">
                  <span className="font-medium">{food.item_name}</span>
                  <span className="text-sm text-muted-foreground">{food.count} logs</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Category Trends
            </CardTitle>
            <CardDescription>Consumption by category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.category_trends.map((trend, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <span className="font-medium capitalize">{trend.category}</span>
                    <p className="text-xs text-muted-foreground">{trend.count} entries</p>
                  </div>
                  <span className="text-sm font-medium">
                    {Number(trend.total_quantity).toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Engagement</CardTitle>
          <CardDescription>Platform usage statistics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="p-4 text-center border rounded">
              <div className="text-2xl font-bold">{data.users.total}</div>
              <div className="text-sm text-muted-foreground">Total Users</div>
            </div>
            <div className="p-4 text-center border rounded">
              <div className="text-2xl font-bold">{data.users.active}</div>
              <div className="text-sm text-muted-foreground">Active Users</div>
            </div>
            <div className="p-4 text-center border rounded">
              <div className="text-2xl font-bold">{data.users.with_logs}</div>
              <div className="text-sm text-muted-foreground">With Logs</div>
            </div>
            <div className="p-4 text-center border rounded">
              <div className="text-2xl font-bold">{data.users.with_inventory}</div>
              <div className="text-sm text-muted-foreground">With Inventory</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

