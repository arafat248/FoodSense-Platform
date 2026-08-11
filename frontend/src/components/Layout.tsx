import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth-context'

import { Button } from './ui/button'
import { 
  LayoutDashboard, 
  User, 
  FileText, 
  Package, 
  BookOpen, 
  MessageSquare,
  LogOut,
  BarChart3
} from 'lucide-react'

export default function Layout() {
  const { logout, user } = useAuth()
  const location = useLocation()

  // Get profile picture URL
  const profilePictureUrl = user?.profile_picture_url || user?.profile_picture

  const navItems = [
    { path: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/app/logs', label: 'Logs', icon: FileText },
    { path: '/app/inventory', label: 'Inventory', icon: Package },
    { path: '/app/resources', label: 'Resources', icon: BookOpen },
    { path: '/app/chat', label: 'Chat', icon: MessageSquare },
    { path: '/app/profile', label: 'Profile', icon: User },
  ]

  // Add admin link if user is staff
  if (user?.is_staff) {
    navItems.push({ path: '/app/admin', label: 'Admin', icon: BarChart3 })
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b">
        <div className="container px-4 mx-auto">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link to="/app/dashboard" className="text-xl font-bold text-primary">
                Food Management
              </Link>
              <div className="flex space-x-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = location.pathname === item.path
                  return (
                    <Link key={item.path} to={item.path}>
                      <Button
                        variant={isActive ? "default" : "ghost"}
                        className="flex items-center gap-2"
                      >
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </Button>
                    </Link>
                  )
                })}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {profilePictureUrl ? (
                <Link to="/app/profile">
                  <img
                    src={profilePictureUrl}
                    alt={user?.full_name || 'Profile'}
                    className="object-cover w-10 h-10 transition-opacity border-2 rounded-full cursor-pointer border-primary hover:opacity-80"
                  />
                </Link>
              ) : (
                <Link to="/app/profile">
                  <div className="flex items-center justify-center w-10 h-10 transition-colors border-2 rounded-full cursor-pointer bg-primary/10 border-primary hover:bg-primary/20">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                </Link>
              )}
              <Button variant="outline" onClick={logout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>
      <main className="container px-4 py-8 mx-auto">
        <Outlet />
      </main>
    </div>
  )
}

