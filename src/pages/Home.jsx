import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useWeb3 } from '../context/Web3Context'
import { 
  ShieldCheckIcon, 
  DocumentTextIcon, 
  UserGroupIcon,
  ChartBarIcon,
  ArrowRightIcon,
  CubeTransparentIcon,
  LockClosedIcon,
  GlobeAltIcon,
  HeartIcon
} from '@heroicons/react/24/outline'

const Home = () => {
  const { isConnected, connectWallet, getSystemStats } = useWeb3()
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalRecords: 0
  })

  useEffect(() => {
    if (isConnected) {
      fetchStats()
    }
  }, [isConnected])

  const fetchStats = async () => {
    try {
      const systemStats = await getSystemStats()
      setStats(systemStats)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const features = [
    {
      icon: LockClosedIcon,
      title: 'Secure & Private',
      description: 'Your medical data is encrypted and stored on IPFS, with only hash references on the blockchain.'
    },
    {
      icon: CubeTransparentIcon,
      title: 'Transparent',
      description: 'All medical record transactions are recorded on the blockchain for complete transparency.'
    },
    {
      icon: UserGroupIcon,
      title: 'Controlled Access',
      description: 'Patients have complete control over who can access their medical records.'
    },
    {
      icon: GlobeAltIcon,
      title: 'Decentralized',
      description: 'No single point of failure. Your data is distributed across the decentralized network.'
    }
  ]

  const steps = [
    {
      number: '01',
      title: 'Connect Wallet',
      description: 'Connect your MetaMask wallet to get started with BlockHealth.'
    },
    {
      number: '02',
      title: 'Register',
      description: 'Register as a patient or apply as a doctor to join the network.'
    },
    {
      number: '03',
      title: 'Manage Records',
      description: 'Upload, share, and manage your medical records securely.'
    },
    {
      number: '04',
      title: 'Grant Access',
      description: 'Give authorized doctors access to your medical history.'
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Decentralized <span className="text-primary-600">Health Records</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Secure, transparent, and tamper-proof medical records powered by blockchain technology. 
              Take control of your health data with BlockHealth.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isConnected ? (
                <button
                  onClick={connectWallet}
                  className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
                >
                  <span>Get Started</span>
                  <ArrowRightIcon className="h-5 w-5" />
                </button>
              ) : (
                <Link
                  to="/register"
                  className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
                >
                  <span>Register Now</span>
                  <ArrowRightIcon className="h-5 w-5" />
                </Link>
              )}
              
              <Link
                to="#features"
                className="btn-secondary text-lg px-8 py-3"
              >
                Learn More
              </Link>
            </div>
          </div>

          {/* Stats */}
          {isConnected && (
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="card text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-health-100 rounded-lg mx-auto mb-4">
                  <UserGroupIcon className="h-6 w-6 text-health-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-2">{stats.totalPatients}</h3>
                <p className="text-gray-600">Registered Patients</p>
              </div>
              
              <div className="card text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg mx-auto mb-4">
                  <ShieldCheckIcon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-2">{stats.totalDoctors}</h3>
                <p className="text-gray-600">Verified Doctors</p>
              </div>
              
              <div className="card text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-4">
                  <DocumentTextIcon className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-2">{stats.totalRecords}</h3>
                <p className="text-gray-600">Medical Records</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose BlockHealth?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Experience the future of healthcare with our secure, decentralized platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mx-auto mb-6">
                  <feature.icon className="h-8 w-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 gradient-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Get started with BlockHealth in four simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="card text-center h-full">
                  <div className="text-4xl font-bold text-primary-600 mb-4">{step.number}</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
                
                {/* Arrow for desktop */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRightIcon className="h-6 w-6 text-primary-400" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Secure Your Health Data?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of patients and doctors who trust BlockHealth for secure, 
            decentralized medical record management.
          </p>
          
          {!isConnected ? (
            <button
              onClick={connectWallet}
              className="bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg text-lg transition-colors duration-200 flex items-center space-x-2 mx-auto"
            >
              <span>Connect Wallet & Start</span>
              <ArrowRightIcon className="h-5 w-5" />
            </button>
          ) : (
            <Link
              to="/register"
              className="bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg text-lg transition-colors duration-200 inline-flex items-center space-x-2"
            >
              <span>Register Now</span>
              <ArrowRightIcon className="h-5 w-5" />
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex items-center justify-center w-8 h-8 bg-primary-600 rounded-lg">
                  <HeartIcon className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold">BlockHealth</span>
              </div>
              <p className="text-gray-400 max-w-md">
                Revolutionizing healthcare with secure, decentralized medical record management 
                powered by blockchain technology.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Technology</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Ethereum Blockchain</li>
                <li>IPFS Storage</li>
                <li>Smart Contracts</li>
                <li>Web3 Integration</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p className="text-gray-400">
              © 2024 BlockHealth. Built with ❤️ for decentralized healthcare.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
