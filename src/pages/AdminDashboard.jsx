import React, { useState, useEffect } from 'react'
import { useWeb3 } from '../context/Web3Context'
import toast from 'react-hot-toast'
import { 
  UserGroupIcon,
  ShieldCheckIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  CalendarIcon,
  UserIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline'

const AdminDashboard = () => {
  const { account, contract, verifyDoctor, getSystemStats, isLoading } = useWeb3()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalRecords: 0
  })
  const [pendingDoctors, setPendingDoctors] = useState([])
  const [verifiedDoctors, setVerifiedDoctors] = useState([])
  const [verifying, setVerifying] = useState({})

  // For demo purposes, we'll use mock data since we can't easily get pending applications without additional contract methods
  const mockPendingDoctors = [
    {
      address: '0x1234567890123456789012345678901234567890',
      name: 'Dr. Sarah Johnson',
      specialization: 'Cardiology',
      licenseNumber: 'MD-12345',
      applicationDate: Date.now() - 86400000 * 2, // 2 days ago
    },
    {
      address: '0x0987654321098765432109876543210987654321',
      name: 'Dr. Michael Chen',
      specialization: 'Neurology',
      licenseNumber: 'MD-67890',
      applicationDate: Date.now() - 86400000 * 1, // 1 day ago
    }
  ]

  useEffect(() => {
    fetchStats()
    // In a real app, you'd fetch pending doctor applications from the contract
    setPendingDoctors(mockPendingDoctors)
  }, [contract])

  const fetchStats = async () => {
    try {
      const systemStats = await getSystemStats()
      setStats(systemStats)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const handleVerifyDoctor = async (doctorAddress) => {
    setVerifying({...verifying, [doctorAddress]: true})
    
    try {
      const success = await verifyDoctor(doctorAddress)
      
      if (success) {
        // Remove from pending and add to verified
        setPendingDoctors(prev => prev.filter(doctor => doctor.address !== doctorAddress))
        
        // Update stats
        await fetchStats()
      }
    } catch (error) {
      console.error('Error verifying doctor:', error)
    } finally {
      setVerifying({...verifying, [doctorAddress]: false})
    }
  }

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Check if current user is admin (for demo, we'll assume any connected wallet can be admin)
  // In production, you'd check against a specific admin address
  if (!account) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center px-4">
        <div className="card max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">
            Please connect your wallet to access the admin dashboard.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen gradient-bg py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-2">
                Manage the BlockHealth network and verify doctors
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Admin Account</p>
                <p className="text-sm font-mono text-gray-900">{account.slice(0, 8)}...{account.slice(-4)}</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 bg-red-100 rounded-full">
                <ShieldCheckIcon className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="flex items-center justify-center w-12 h-12 bg-health-100 rounded-lg">
                <UserGroupIcon className="h-6 w-6 text-health-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-2xl font-bold text-gray-900">{stats.totalPatients}</h3>
                <p className="text-gray-600">Total Patients</p>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center">
              <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg">
                <ShieldCheckIcon className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-2xl font-bold text-gray-900">{stats.totalDoctors}</h3>
                <p className="text-gray-600">Verified Doctors</p>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center">
              <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg">
                <DocumentTextIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-2xl font-bold text-gray-900">{stats.totalRecords}</h3>
                <p className="text-gray-600">Medical Records</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'overview'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <ChartBarIcon className="h-4 w-4" />
              <span>Overview</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('doctors')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'doctors'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <UserIcon className="h-4 w-4" />
              <span>Doctor Applications</span>
              {pendingDoctors.length > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 ml-1">
                  {pendingDoctors.length}
                </span>
              )}
            </div>
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'system'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <ClipboardDocumentListIcon className="h-4 w-4" />
              <span>System Health</span>
            </div>
          </button>
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">System Overview</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-health-500 rounded-full"></div>
                    <div>
                      <p className="text-sm text-gray-900">New patient registered</p>
                      <p className="text-xs text-gray-500">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                    <div>
                      <p className="text-sm text-gray-900">Doctor application submitted</p>
                      <p className="text-xs text-gray-500">5 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <div>
                      <p className="text-sm text-gray-900">Medical record added</p>
                      <p className="text-xs text-gray-500">1 day ago</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pending Actions */}
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Actions</h3>
                <div className="space-y-3">
                  {pendingDoctors.length > 0 ? (
                    <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-yellow-800">
                          {pendingDoctors.length} doctor application{pendingDoctors.length > 1 ? 's' : ''} pending
                        </p>
                        <p className="text-xs text-yellow-600">Review and verify new doctors</p>
                      </div>
                      <button
                        onClick={() => setActiveTab('doctors')}
                        className="text-yellow-800 hover:text-yellow-900 text-sm font-medium"
                      >
                        Review →
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <CheckCircleIcon className="h-8 w-8 mx-auto mb-2 text-health-500" />
                      <p className="text-sm">All caught up!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'doctors' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Doctor Applications</h2>
              <span className="text-sm text-gray-600">
                {pendingDoctors.length} pending application{pendingDoctors.length !== 1 ? 's' : ''}
              </span>
            </div>
            
            {pendingDoctors.length === 0 ? (
              <div className="card text-center py-12">
                <CheckCircleIcon className="h-12 w-12 text-health-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Pending Applications</h3>
                <p className="text-gray-600">
                  All doctor applications have been processed.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingDoctors.map((doctor, index) => (
                  <div key={index} className="card">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-full">
                            <UserIcon className="h-5 w-5 text-primary-600" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{doctor.name}</h3>
                            <p className="text-sm text-gray-600">{doctor.specialization}</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className="text-sm font-medium text-gray-700">License Number</p>
                            <p className="text-sm text-gray-600">{doctor.licenseNumber}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">Application Date</p>
                            <p className="text-sm text-gray-600">{formatDate(doctor.applicationDate)}</p>
                          </div>
                          <div className="md:col-span-2">
                            <p className="text-sm font-medium text-gray-700">Wallet Address</p>
                            <p className="text-xs text-gray-600 font-mono break-all">{doctor.address}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2 ml-4">
                        <button
                          onClick={() => handleVerifyDoctor(doctor.address)}
                          disabled={verifying[doctor.address]}
                          className="btn-primary px-4 py-2 text-sm disabled:opacity-50"
                        >
                          {verifying[doctor.address] ? (
                            <div className="flex items-center space-x-1">
                              <div className="loading-spinner"></div>
                              <span>Verifying...</span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-1">
                              <CheckCircleIcon className="h-4 w-4" />
                              <span>Verify</span>
                            </div>
                          )}
                        </button>
                        <button className="btn-secondary px-4 py-2 text-sm flex items-center space-x-1">
                          <XCircleIcon className="h-4 w-4" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'system' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">System Health</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Network Status */}
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Network Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Blockchain Network</span>
                    <span className="flex items-center text-sm text-health-600">
                      <div className="w-2 h-2 bg-health-500 rounded-full mr-2"></div>
                      Connected
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">IPFS Gateway</span>
                    <span className="flex items-center text-sm text-health-600">
                      <div className="w-2 h-2 bg-health-500 rounded-full mr-2"></div>
                      Operational
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Smart Contracts</span>
                    <span className="flex items-center text-sm text-health-600">
                      <div className="w-2 h-2 bg-health-500 rounded-full mr-2"></div>
                      Active
                    </span>
                  </div>
                </div>
              </div>

              {/* Contract Info */}
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contract Information</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Contract Address</p>
                    <p className="text-xs text-gray-600 font-mono break-all">
                      {contract?.target || 'Not deployed'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Network</p>
                    <p className="text-sm text-gray-600">Ethereum Sepolia Testnet</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Version</p>
                    <p className="text-sm text-gray-600">v1.0.0</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard
