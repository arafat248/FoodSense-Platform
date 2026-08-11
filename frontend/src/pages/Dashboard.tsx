import { useEffect, useState } from 'react'
import api from '../lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Package, AlertTriangle, TrendingUp, BookOpen } from 'lucide-react'
import type { DashboardData } from '../lib/types'

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)


  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/dashboard/')
      setData(response.data)
    } catch (error) {
      console.error('Failed to fetch dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  if (!data) {
    return <div>Failed to load dashboard</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {data.user.full_name}!</h1>
        <p className="text-muted-foreground">Here's your food management overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Inventory Items</CardTitle>
            <Package className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.inventory_summary.total_items}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {data.inventory_summary.expiring_soon}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Weekly Consumption</CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Object.keys(data.weekly_summary).length} categories
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Resources Available</CardTitle>
            <BookOpen className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.recommended_resources.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Consumption Logs</CardTitle>
            <CardDescription>Your latest food consumption entries</CardDescription>
          </CardHeader>
          <CardContent>
            {data.recent_logs.length > 0 ? (
              <div className="space-y-2">
                {data.recent_logs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <p className="font-medium">{log.item_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {log.quantity} {log.unit} • {log.category}
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground">{log.date}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No recent logs</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly Summary</CardTitle>
            <CardDescription>Consumption by category this week</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(data.weekly_summary).length > 0 ? (
              <div className="space-y-2">
                {Object.entries(data.weekly_summary).map(([category, quantity]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="capitalize">{category}</span>
                    <span className="font-medium">{quantity.toFixed(1)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No consumption data this week</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recommended Resources</CardTitle>
          <CardDescription>Resources tailored to your consumption patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.recommended_resources.map((resource) => (
              <div key={resource.id} className="p-4 border rounded-lg">
                <h3 className="font-semibold">{resource.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{resource.description}</p>
                {resource.url && (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-2 text-sm text-primary hover:underline"
                  >
                    Learn more →
                  </a>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

