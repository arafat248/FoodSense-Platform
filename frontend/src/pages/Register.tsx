import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'

import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { MultiSelect } from '../components/ui/multi-select'
import { User, X } from 'lucide-react'

export default function Register() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    password2: '',
    full_name: '',
    household_size: 1,
    dietary_preferences: [] as string[],
    budget_range: '',
    location: '',
    profile_picture: null as File | null,
  })
  const [preview, setPreview] = useState<string | null>(null)

  const dietaryOptions = [
    'Vegetarian',
    'Vegan',
    'Gluten-Free',
    'Dairy-Free',
    'Nut-Free',
    'Keto',
    'Paleo',
    'Halal',
    'Kosher',
    'Low-Carb',
    'Low-Sodium',
    'Sugar-Free',
  ]
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file')
        return
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB')
        return
      }
      setFormData({ ...formData, profile_picture: file })
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setFormData({ ...formData, profile_picture: null })
    setPreview(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Validate required fields with specific messages
    if (!formData.email || !formData.email.trim()) {
      setError('Email is required')
      setLoading(false)
      return
    }
    
    if (!formData.full_name || !formData.full_name.trim()) {
      setError('Full name is required')
      setLoading(false)
      return
    }
    
    if (!formData.password) {
      setError('Password is required. Password must be at least 8 characters long.')
      setLoading(false)
      return
    }
    
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long')
      setLoading(false)
      return
    }
    
    if (!formData.password2) {
      setError('Please confirm your password')
      setLoading(false)
      return
    }
    
    if (formData.password !== formData.password2) {
      setError('Passwords do not match. Please make sure both passwords are the same.')
      setLoading(false)
      return
    }

    try {
      await register({
        email: formData.email.trim(),
        password: formData.password,
        password2: formData.password2,
        full_name: formData.full_name.trim(),
        household_size: parseInt(formData.household_size.toString()) || 1,
        dietary_preferences: formData.dietary_preferences.length > 0 
          ? formData.dietary_preferences.join(',') 
          : '',
        budget_range: formData.budget_range && formData.budget_range.trim() 
          ? parseFloat(formData.budget_range) 
          : undefined,
        location: formData.location.trim() || '',
        profile_picture: formData.profile_picture,
      })
      navigate('/app/dashboard')
    } catch (err: unknown) {
      // Better error handling with field-specific messages
      const axiosError = err as {
        response?: { data?: Record<string, unknown> }
        message?: string
        code?: string
      }
      console.error('Registration error:', err)
      console.error('Error response:', axiosError.response)
      console.error('Error data:', axiosError.response?.data)
      console.error('Error message:', axiosError.message)
      console.error('Error code:', axiosError.code)
      
      const errorData = axiosError.response?.data || {}
      let errorMessage = 'Registration failed. Please check all fields.'
      
      // Handle network errors
      if (!axiosError.response) {
        if (axiosError.code === 'ECONNABORTED') {
          errorMessage = 'Request timeout. The server is taking too long to respond. Please try again.'
        } else if (axiosError.message === 'Network Error' || axiosError.message?.includes('Network')) {
          errorMessage = 'Network error. Please check your internet connection and try again. If the problem persists, the server might be down.'
        } else {
          errorMessage = axiosError.message || 'Failed to connect to server. Please check your connection and try again.'
        }
      } else if (errorData.error) {
        errorMessage = String(errorData.error)
      } else if (errorData.detail) {
        errorMessage = String(errorData.detail)
      } else {
        // Build a comprehensive error message showing all field errors
        const errorMessages: string[] = []
        
        // Check each field for errors
        if (errorData.password) {
          const passwordErrors = Array.isArray(errorData.password) 
            ? errorData.password 
            : [errorData.password]
          errorMessages.push(`Password: ${passwordErrors.join(', ')}`)
        }
        
        if (errorData.password2) {
          const password2Errors = Array.isArray(errorData.password2) 
            ? errorData.password2 
            : [errorData.password2]
          errorMessages.push(`Confirm Password: ${password2Errors.join(', ')}`)
        }
        
        if (errorData.email) {
          const emailErrors = Array.isArray(errorData.email) 
            ? errorData.email 
            : [errorData.email]
          errorMessages.push(`Email: ${emailErrors.join(', ')}`)
        }
        
        if (errorData.full_name) {
          const nameErrors = Array.isArray(errorData.full_name) 
            ? errorData.full_name 
            : [errorData.full_name]
          errorMessages.push(`Full Name: ${nameErrors.join(', ')}`)
        }
        
        if (errorData.non_field_errors) {
          const nonFieldErrors = Array.isArray(errorData.non_field_errors) 
            ? errorData.non_field_errors 
            : [errorData.non_field_errors]
          errorMessages.push(...nonFieldErrors)
        }
        
        // Check for any other field errors
        Object.keys(errorData).forEach((key) => {
          if (!['password', 'password2', 'email', 'full_name', 'non_field_errors'].includes(key)) {
            const fieldErrors = Array.isArray(errorData[key]) 
              ? errorData[key] 
              : [errorData[key]]
            const fieldName = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
            errorMessages.push(`${fieldName}: ${fieldErrors.join(', ')}`)
          }
        })
        
        if (errorMessages.length > 0) {
          errorMessage = errorMessages.join('\n')
        } else {
          // Fallback: show the raw error data for debugging
          errorMessage = `Registration failed. Error details: ${JSON.stringify(errorData)}`
        }
      }
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen py-8 bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Register</CardTitle>
          <CardDescription>Create a new account to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 whitespace-pre-line rounded-md bg-red-50">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label>Profile Picture</Label>
              <div className="flex items-center gap-4">
                <div className="relative">
                  {preview ? (
                    <div className="relative">
                      <img
                        src={preview}
                        alt="Profile preview"
                        className="object-cover w-24 h-24 border-2 rounded-full border-primary"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute p-1 text-white bg-red-500 rounded-full -top-2 -right-2 hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center w-24 h-24 border-2 border-gray-300 border-dashed rounded-full bg-gray-50">
                      <User className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <label
                    htmlFor="profile_picture"
                    className="inline-flex items-center justify-center h-10 px-4 py-2 text-sm font-medium transition-colors border rounded-md cursor-pointer ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border-input bg-background hover:bg-accent hover:text-accent-foreground"
                  >
                    {formData.profile_picture ? 'Change Picture' : 'Upload Picture'}
                  </label>
                  <input
                    id="profile_picture"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    JPG, PNG (Max 5MB)
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name *</Label>
              <Input
                id="full_name"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password2">Confirm Password *</Label>
              <Input
                id="password2"
                name="password2"
                type="password"
                value={formData.password2}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="household_size">Household Size</Label>
              <Input
                id="household_size"
                name="household_size"
                type="number"
                min="1"
                value={formData.household_size}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label>Dietary Preferences</Label>
              <MultiSelect
                options={dietaryOptions}
                selected={formData.dietary_preferences}
                onChange={(selected) => {
                  setFormData({ ...formData, dietary_preferences: selected })
                }}
                placeholder="Select dietary preferences..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="budget_range">Budget Range ($)</Label>
              <Input
                id="budget_range"
                name="budget_range"
                type="number"
                step="0.01"
                value={formData.budget_range}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="City, State"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </Button>
            <div className="text-sm text-center">
              Already have an account?{' '}
              <a href="/login" className="text-primary hover:underline">
                Login
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

