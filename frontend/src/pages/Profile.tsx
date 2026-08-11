import { useEffect, useState } from 'react'
import { useAuth } from '../context/auth-context'

import api from '../lib/api'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Checkbox } from '../components/ui/checkbox'
import { User, X, Upload } from 'lucide-react'

export default function Profile() {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    full_name: '',
    household_size: 1,
    dietary_preferences: [] as string[],
    budget_range: '',
    location: '',
  })
  const [profilePicture, setProfilePicture] = useState<File | null>(null)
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
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        household_size: user.household_size || 1,
        dietary_preferences: user.dietary_preferences
          ? user.dietary_preferences.split(',').map((p) => p.trim())
          : [],
        budget_range: user.budget_range?.toString() || '',
        location: user.location || '',
      })
      // Set profile picture preview if user has one
      if (user.profile_picture_url) {
        setPreview(user.profile_picture_url)
      } else if (user.profile_picture) {
        setPreview(user.profile_picture)
      }
    }
  }, [user])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleDietaryPreferenceChange = (preference: string, checked: boolean) => {
    setFormData((prev) => {
      const currentPreferences = [...prev.dietary_preferences]
      if (checked) {
        if (!currentPreferences.includes(preference)) {
          currentPreferences.push(preference)
        }
      } else {
        const index = currentPreferences.indexOf(preference)
        if (index > -1) {
          currentPreferences.splice(index, 1)
        }
      }
      return { ...prev, dietary_preferences: currentPreferences }
    })
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setMessage('Please select an image file')
        return
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setMessage('Image size should be less than 5MB')
        return
      }
      setProfilePicture(file)
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setProfilePicture(null)
    setPreview(user?.profile_picture_url || user?.profile_picture || null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const formDataToSend = new FormData()
      formDataToSend.append('full_name', formData.full_name)
      formDataToSend.append('household_size', formData.household_size.toString())
      formDataToSend.append('dietary_preferences', formData.dietary_preferences.join(','))
      if (formData.budget_range) {
        formDataToSend.append('budget_range', formData.budget_range)
      }
      if (formData.location) {
        formDataToSend.append('location', formData.location)
      }
      if (profilePicture) {
        formDataToSend.append('profile_picture', profilePicture)
      }

      const response = await api.put('/auth/profile/', formDataToSend)
      
      // Update user in context/localStorage
      const updatedUser = { ...user, ...response.data }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      
      setMessage('Profile updated successfully!')
      setTimeout(() => setMessage(''), 3000)
      
      // Reload page to reflect changes
      window.location.reload()
    } catch (error: unknown) {
      const err = error as { response?: { data?: Record<string, unknown> } }
      const errorData = err.response?.data || {}
      const firstError = Object.values(errorData)[0]
      const errorMessage = 
        (errorData.error as string) || 
        (Array.isArray(firstError) ? String(firstError[0]) : String(firstError || '')) || 
        'Failed to update profile'
      setMessage(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>Update your profile information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {message && (
              <div className={`p-3 text-sm rounded-md ${
                message.includes('success') 
                  ? 'text-green-600 bg-green-50' 
                  : 'text-red-600 bg-red-50'
              }`}>
                {message}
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
                    <Upload className="w-4 h-4 mr-2" />
                    {profilePicture ? 'Change Picture' : 'Upload Picture'}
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
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                name="full_name"
                value={formData.full_name}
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
              <div className="grid grid-cols-2 gap-3 p-3 overflow-y-auto border rounded-md max-h-48">
                {dietaryOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`dietary-${option}`}
                      checked={formData.dietary_preferences.includes(option)}
                      onCheckedChange={(checked) =>
                        handleDietaryPreferenceChange(option, checked === true)
                      }
                    />
                    <Label
                      htmlFor={`dietary-${option}`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
              {formData.dietary_preferences.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  Selected: {formData.dietary_preferences.join(', ')}
                </p>
              )}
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
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

