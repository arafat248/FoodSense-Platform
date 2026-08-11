import { useEffect, useState } from 'react'
import api from '../lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { BookOpen, Video, FileText, Lightbulb } from 'lucide-react'
import type { Resource, RecommendedResource } from '../lib/types'

export default function Resources() {
  const [resources, setResources] = useState<Resource[]>([])
  const [recommended, setRecommended] = useState<RecommendedResource[]>([])

  const [loading, setLoading] = useState(true)
  const [filterCategory, setFilterCategory] = useState('')

  useEffect(() => {
    fetchResources()
    fetchRecommended()
  }, [])

  const fetchResources = async () => {
    try {
      const response = await api.get('/resources/')
      setResources(response.data.results || response.data)
    } catch (error) {
      console.error('Failed to fetch resources:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecommended = async () => {
    try {
      const response = await api.get('/resources/recommended/')
      setRecommended(response.data)
    } catch (error) {
      console.error('Failed to fetch recommended:', error)
    }
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-5 h-5" />
      case 'article':
        return <FileText className="w-5 h-5" />
      case 'tip':
        return <Lightbulb className="w-5 h-5" />
      default:
        return <BookOpen className="w-5 h-5" />
    }
  }

  const filteredResources = filterCategory
    ? resources.filter((r) => r.category.toLowerCase().includes(filterCategory.toLowerCase()))
    : resources

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Resources</h1>
        <p className="text-muted-foreground">Tips and guides for sustainable food practices</p>
      </div>

      {recommended.length > 0 && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>Recommended for You</CardTitle>
            <CardDescription>Resources based on your consumption patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recommended.map((rec, idx) => (
                <div key={idx} className="p-4 border rounded-lg">
                  <div className="flex items-start gap-3">
                    {getIcon(rec.resource.resource_type)}
                    <div className="flex-1">
                      <h3 className="font-semibold">{rec.resource.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {rec.resource.description}
                      </p>
                      <p className="mt-2 text-sm text-primary">{rec.reason}</p>
                      {rec.resource.url && (
                        <a
                          href={rec.resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-2 text-sm text-primary hover:underline"
                        >
                          Learn more →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        <Input
          placeholder="Filter by category..."
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filteredResources.length > 0 ? (
          filteredResources.map((resource) => (
            <Card key={resource.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {getIcon(resource.resource_type)}
                  {resource.title}
                </CardTitle>
                <CardDescription className="capitalize">
                  {resource.category.replace('_', ' ')} • {resource.resource_type}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-sm text-muted-foreground">{resource.description}</p>
                {resource.url && (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline"
                  >
                    View Resource →
                  </a>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="col-span-full">
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No resources found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

