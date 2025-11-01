import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useWeb3 } from '../context/Web3Context'
import { 
  HeartIcon, 
  UserIcon, 
  WalletIcon,
  ArrowRightOnRectangleIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline'

const Navbar = () => {
  const { account, isConnected, connectWallet, disconnectWallet, userType, isLoading, switchToLocalhost, switchToSepolia } = useWeb3()
  const navigate = useNavigate()

  const handleDashboard = () => {
    if (userType === 'patient') {
      navigate('/patient')
    } else if (userType === 'doctor') {
      navigate('/doctor')
    } else if (userType === 'admin') {
      navigate('/admin')
    } else {
      navigate('/register')
    }
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex items-center justify-center w-8 h-8 bg-primary-600 rounded-lg">
              <HeartIcon className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">BlockHealth</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
            >
              Home
            </Link>
            <Link 
              to="/register" 
              className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
            >
              Register
            </Link>
            {isConnected && userType && (
              <button
                onClick={handleDashboard}
                className="text-gray-600 hover:text-primary-600 font-medium transition-colors flex items-center space-x-1"
              >
                <Cog6ToothIcon className="h-4 w-4" />
                <span>Dashboard</span>
              </button>
            )}
          </div>

          {/* Wallet Connection */}
          <div className="flex items-center space-x-4">
            {isConnected ? (
              <div className="flex items-center space-x-3">
                {/* User Type Badge */}
                {userType && (
                  <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-800 rounded-full capitalize">
                    {userType}
                  </span>
                )}

                {/* Network Switching */}
                <div className="flex items-center space-x-1">
                  <button
                    onClick={switchToLocalhost}
                    className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200 transition-colors"
                    title="Switch to Localhost"
                  >
                    Local
                  </button>
                  <button
                    onClick={switchToSepolia}
                    className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded hover:bg-blue-200 transition-colors"
                    title="Switch to Sepolia Testnet"
                  >
                    Sepolia
                  </button>
                </div>
                
                {/* Account Address */}
                <div className="flex items-center space-x-2 bg-gray-100 rounded-lg px-3 py-2">
                  <UserIcon className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-mono text-gray-700">
                    {account.slice(0, 6)}...{account.slice(-4)}
                  </span>
                </div>

                {/* Disconnect Button */}
                <button
                  onClick={disconnectWallet}
                  className="flex items-center space-x-1 text-gray-600 hover:text-red-600 transition-colors"
                  title="Disconnect Wallet"
                >
                  <ArrowRightOnRectangleIcon className="h-4 w-4" />
                  <span className="hidden sm:inline text-sm">Disconnect</span>
                </button>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                disabled={isLoading}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50"
              >
                <WalletIcon className="h-4 w-4" />
                <span>{isLoading ? 'Connecting...' : 'Connect Wallet'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden bg-gray-50 border-t border-gray-200">
        <div className="px-4 py-3 space-y-2">
          <Link 
            to="/" 
            className="block text-gray-600 hover:text-primary-600 font-medium py-1"
          >
            Home
          </Link>
          <Link 
            to="/register" 
            className="block text-gray-600 hover:text-primary-600 font-medium py-1"
          >
            Register
          </Link>
          {isConnected && userType && (
            <button
              onClick={handleDashboard}
              className="block text-gray-600 hover:text-primary-600 font-medium py-1 text-left w-full"
            >
              Dashboard
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
