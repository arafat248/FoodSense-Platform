import { useState } from 'react'
import api from '../lib/api'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'

type ChatEntry = {
  role: 'user' | 'assistant'
  content: string
}

const suggestedPrompts = [
  'How can I reduce food waste?',
  'Any tips to save money on groceries?',
  'How do I keep food from expiring too soon?',
]

export default function Chat() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      role: 'assistant',
      content: 'Ask me about food waste, budgeting, nutrition, expiration, or meal planning.',
    },
  ])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const sendMessage = async (value: string) => {
    const trimmed = value.trim()
    if (!trimmed || loading) {
      return
    }

    setError('')
    setLoading(true)
    setMessages((current) => [...current, { role: 'user', content: trimmed }])

    try {
      const response = await api.post('/chat/', { message: trimmed })
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: response.data.response },
      ])
      setMessage('')
    } catch (requestError: unknown) {
      const axiosError = requestError as { response?: { data?: { error?: string } } }
      setError(axiosError.response?.data?.error || 'Failed to send message')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Chat</h1>
        <p className="text-muted-foreground">
          Get quick guidance from NourishBot on food waste, nutrition, and planning.
        </p>
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>NourishBot</CardTitle>
          <CardDescription>Use the suggestions below or ask your own question.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((prompt) => (
              <Button key={prompt} type="button" variant="outline" onClick={() => setMessage(prompt)}>
                {prompt}
              </Button>
            ))}
          </div>

          <div className="p-4 space-y-3 border rounded-lg bg-muted/20">
            {messages.map((entry, index) => (
              <div
                key={`${entry.role}-${index}`}
                className={`flex ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-3xl rounded-2xl px-4 py-3 text-sm leading-6 ${
                    entry.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background border'
                  }`}
                >
                  {entry.content}
                </div>
              </div>
            ))}
          </div>

          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault()
              void sendMessage(message)
            }}
          >
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              placeholder="Ask a question about food waste, budgeting, nutrition, expiration, or meal planning..."
              className="w-full px-3 py-2 text-sm transition-colors border rounded-md shadow-sm outline-none border-input bg-background placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
            />

            {error && <div className="text-sm text-red-600">{error}</div>}

            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {loading ? 'Sending message...' : 'Powered by your existing backend chat endpoint.'}
              </p>
              <Button type="submit" disabled={loading || !message.trim()}>
                {loading ? 'Sending...' : 'Send'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}