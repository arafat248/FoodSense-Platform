import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Apple, Carrot, Leaf, TrendingDown, Users, ArrowRight, CheckCircle2 } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative flex items-center justify-center min-h-screen overflow-hidden">
        {/* Background with gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
          {/* Animated background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute w-32 h-32 bg-green-300 rounded-full top-20 left-10 blur-3xl animate-pulse"></div>
            <div className="absolute w-40 h-40 delay-1000 rounded-full top-40 right-20 bg-emerald-300 blur-3xl animate-pulse"></div>
            <div className="absolute bg-teal-300 rounded-full bottom-20 left-1/4 w-36 h-36 blur-3xl animate-pulse delay-2000"></div>
            <div className="absolute bg-green-200 rounded-full bottom-40 right-1/3 w-28 h-28 blur-3xl animate-pulse delay-3000"></div>
          </div>

          {/* Floating icons */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <Apple className="absolute w-16 h-16 text-green-400 delay-500 top-20 left-10 opacity-20 animate-bounce" style={{ animationDuration: '3s' }} />
            <Carrot className="absolute text-orange-400 delay-1000 top-40 right-20 w-14 h-14 opacity-20 animate-bounce" style={{ animationDuration: '4s' }} />
            <Leaf className="absolute w-12 h-12 bottom-32 left-20 text-emerald-400 opacity-20 animate-bounce delay-1500" style={{ animationDuration: '3.5s' }} />
            <Apple className="absolute w-10 h-10 text-green-500 bottom-20 right-10 opacity-20 animate-bounce delay-2000" style={{ animationDuration: '4.5s' }} />
            <Carrot className="absolute w-8 h-8 text-orange-500 delay-500 top-1/2 left-1/4 opacity-20 animate-bounce" style={{ animationDuration: '5s' }} />
            <Leaf className="absolute top-1/3 right-1/4 w-14 h-14 text-emerald-500 opacity-20 animate-bounce delay-2500" style={{ animationDuration: '3.8s' }} />
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-5xl px-4 mx-auto text-center sm:px-6 lg:px-8">
          {/* Headline */}
          <h1 className="mb-6 text-4xl font-bold leading-tight text-gray-900 sm:text-5xl md:text-6xl lg:text-7xl">
            Track Your Food.{' '}
            <span className="text-green-600">Reduce Waste.</span>{' '}
            <span className="text-emerald-600">Eat Smarter.</span>
          </h1>

          {/* Subheadline */}
          <p className="max-w-3xl mx-auto mb-8 text-lg leading-relaxed text-gray-700 sm:text-xl md:text-2xl">
            Manage your household inventory, log daily consumption, and get tips for sustainable eating.
            Join hundreds of households making a difference.
          </p>

          {/* Key Benefits */}
          <div className="flex flex-wrap justify-center gap-4 mb-10 text-sm sm:text-base">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full shadow-sm bg-white/80 backdrop-blur-sm">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="font-medium text-gray-700">Reduce Food Waste</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full shadow-sm bg-white/80 backdrop-blur-sm">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="font-medium text-gray-700">Track Consumption</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full shadow-sm bg-white/80 backdrop-blur-sm">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="font-medium text-gray-700">Manage Inventory</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full shadow-sm bg-white/80 backdrop-blur-sm">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="font-medium text-gray-700">Sustainable Tips</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col items-center justify-center gap-4 mb-12 sm:flex-row">
            <Link to="/register">
              <Button
                size="lg"
                className="w-full px-8 py-6 text-lg text-white transition-all duration-300 bg-green-600 shadow-lg sm:w-auto hover:bg-green-700 hover:shadow-xl"
              >
                Get Started
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/login">
              <Button
                size="lg"
                variant="outline"
                className="w-full px-8 py-6 text-lg transition-all duration-300 border-2 border-gray-300 sm:w-auto hover:border-green-600 hover:bg-green-50"
              >
                Login
              </Button>
            </Link>
          </div>

          {/* Social Proof */}
          <div className="flex flex-col items-center justify-center gap-6 text-gray-600 sm:flex-row">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-green-600" />
              <span className="text-sm sm:text-base">Trusted by hundreds of households</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-emerald-600" />
              <span className="text-sm sm:text-base">Reduce waste by up to 30%</span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute transform -translate-x-1/2 bottom-8 left-1/2 animate-bounce">
          <div className="flex justify-center w-6 h-10 border-2 border-gray-400 rounded-full">
            <div className="w-1 h-3 mt-2 bg-gray-400 rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl px-4 mx-auto sm:px-6 lg:px-8">
          <h2 className="mb-12 text-3xl font-bold text-center text-gray-900 sm:text-4xl">
            Everything You Need to Manage Your Food
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {/* Feature 1 */}
            <div className="p-6 text-center transition-shadow rounded-lg hover:shadow-lg">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full">
                <Apple className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Smart Inventory</h3>
              <p className="text-gray-600">Track your food items with expiration dates and get alerts before they expire.</p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 text-center transition-shadow rounded-lg hover:shadow-lg">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-orange-100 rounded-full">
                <Carrot className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Daily Logging</h3>
              <p className="text-gray-600">Log your daily food consumption and track your eating patterns over time.</p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 text-center transition-shadow rounded-lg hover:shadow-lg">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100">
                <Leaf className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Sustainability Tips</h3>
              <p className="text-gray-600">Access expert tips and resources to reduce waste and eat more sustainably.</p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 text-center transition-shadow rounded-lg hover:shadow-lg">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-teal-100 rounded-full">
                <TrendingDown className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Waste Reduction</h3>
              <p className="text-gray-600">Get insights on how to minimize food waste and save money on groceries.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Team Section */}
      <section className="py-20 bg-blue-50">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <h2 className="mb-16 text-3xl font-bold text-center text-gray-900 sm:text-4xl">
            About Me
          </h2>
          <div className="flex justify-center">
            {/* Team Member */}
            <div className="w-full max-w-md p-6 text-center transition-shadow bg-white rounded-lg shadow-sm hover:shadow-lg">
              <div className="relative flex items-center justify-center w-32 h-32 mx-auto mb-6 overflow-hidden text-4xl font-bold text-green-600 bg-green-100 border-4 border-white rounded-full shadow-lg">
                <span aria-hidden="true">AA</span>
                <img
                  src="/Arafat.png"
                  alt="Abdulla Al Bin Arafat"
                  className="absolute inset-0 object-cover object-top w-full h-full"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              </div>
              <h3 className="mb-2 text-xl font-bold text-gray-900">Abdulla Al Bin Arafat</h3>
              <p className="text-sm leading-relaxed text-gray-700">
                A passionate and dedicated software engineer committed to building innovative and user-friendly applications. Skilled in web development with a strong focus on delivering high-quality solutions that solve real-world problems.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

