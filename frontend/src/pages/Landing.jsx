import { Link } from 'react-router-dom'
import { Heart, Search, MessageCircle, Shield, Star, ChevronRight, Users } from 'lucide-react'
import { motion } from 'framer-motion'

const features = [
  {
    icon: Search,
    title: 'Smart Discovery',
    desc: 'Find your perfect match with advanced filters — religion, caste, education, location and more.',
  },
  {
    icon: Heart,
    title: 'Swipe & Express Interest',
    desc: 'Swipe right to send a personalized message of interest. Connect meaningfully from the start.',
  },
  {
    icon: MessageCircle,
    title: 'Real-time Chat',
    desc: 'Chat instantly with your matches. Build a connection before meeting.',
  },
  {
    icon: Shield,
    title: 'Verified Profiles',
    desc: 'All profiles are genuine and privacy-protected. Your safety is our priority.',
  },
]

const stats = [
  { value: '10L+', label: 'Happy Couples' },
  { value: '50L+', label: 'Registered Members' },
  { value: '2000+', label: 'New Joinings Daily' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-maroon rounded-full flex items-center justify-center">
              <Heart className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-serif font-bold text-xl text-maroon">Shaadi</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-gray-700 font-medium hover:text-maroon transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary py-2 px-5 text-sm">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative gradient-hero min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute text-white text-4xl"
              style={{
                left: `${(i * 17) % 100}%`,
                top: `${(i * 13) % 100}%`,
                opacity: 0.3 + (i % 3) * 0.2,
              }}
            >
              ❤️
            </div>
          ))}
        </div>

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto pt-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block bg-gold/20 text-gold border border-gold/30 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              🌸 India's Most Trusted Matrimony Platform
            </span>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-white leading-tight mb-6">
              Find Your Perfect
              <br />
              <span className="text-gold">Life Partner</span>
            </h1>
            <p className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              Join millions of Indians who found their soulmate on Shaadi. Create your profile,
              discover compatible matches, and start your beautiful journey together.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-gold text-lg px-8 py-4 w-full sm:w-auto flex items-center justify-center gap-2">
                Create Free Profile
                <ChevronRight className="w-5 h-5" />
              </Link>
              <Link to="/login" className="border-2 border-white/40 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/10 transition-all w-full sm:w-auto text-center">
                Sign In
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex items-center justify-center gap-8 md:gap-16 mt-16"
          >
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{value}</div>
                <div className="text-white/60 text-sm">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" className="w-full fill-white">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" />
          </svg>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mb-4">
            Why Choose Shaadi?
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            We combine traditional values with modern technology to help you find the perfect partner.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <motion.div
              key={title}
              whileHover={{ y: -4 }}
              className="card text-center group hover:border-maroon/30 transition-all"
            >
              <div className="w-12 h-12 bg-maroon/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-maroon/20 transition-colors">
                <Icon className="w-6 h-6 text-maroon" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 bg-cream-dark">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4">
            Your Story Begins Here
          </h2>
          <p className="text-gray-500 mb-8">
            Register for free and start connecting with compatible matches today.
          </p>
          <Link to="/register" className="btn-primary text-lg px-10 py-4">
            Start Your Journey
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Heart className="w-4 h-4 text-maroon fill-maroon" />
          <span className="font-serif font-bold text-white">Shaadi</span>
        </div>
        <p className="text-sm">© 2026 Shaadi. All rights reserved. Made with ❤️ in India.</p>
      </footer>
    </div>
  )
}
