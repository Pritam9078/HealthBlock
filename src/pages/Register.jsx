import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWeb3 } from '../context/Web3Context'
import toast from 'react-hot-toast'
import { 
  UserIcon, 
  UserPlusIcon,
  HeartIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline'

const Register = () => {
  const { isConnected, connectWallet, registerAsPatient, applyAsDoctor, userType, isLoading } = useWeb3()
  const [activeTab, setActiveTab] = useState('patient')
  const [patientForm, setPatientForm] = useState({
    name: '',
    age: '',
    contactInfo: ''
  })
  const [doctorForm, setDoctorForm] = useState({
    name: '',
    specialization: '',
    licenseNumber: '',
    contactInfo: ''
  })
  const navigate = useNavigate()

  const handlePatientSubmit = async (e) => {
    e.preventDefault()
    
    if (!patientForm.name || !patientForm.age || !patientForm.contactInfo) {
      toast.error('Please fill in all fields')
      return
    }

    if (patientForm.age < 1 || patientForm.age > 150) {
      toast.error('Please enter a valid age')
      return
    }

    const success = await registerAsPatient(
      patientForm.name,
      parseInt(patientForm.age),
      patientForm.contactInfo
    )

    if (success) {
      navigate('/patient')
    }
  }

  const handleDoctorSubmit = async (e) => {
    e.preventDefault()
    
    if (!doctorForm.name || !doctorForm.specialization || !doctorForm.licenseNumber || !doctorForm.contactInfo) {
      toast.error('Please fill in all fields')
      return
    }

    const success = await applyAsDoctor(
      doctorForm.name,
      doctorForm.specialization,
      doctorForm.licenseNumber,
      doctorForm.contactInfo
    )

    if (success) {
      toast.success('Application submitted! Please wait for admin verification.')
      navigate('/')
    }
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center px-4">
        <div className="card max-w-md w-full text-center">
          <div className="flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mx-auto mb-6">
            <HeartIcon className="h-8 w-8 text-primary-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Connect Your Wallet</h2>
          <p className="text-gray-600 mb-6">
            Please connect your MetaMask wallet to register for BlockHealth
          </p>
          <button
            onClick={connectWallet}
            className="btn-primary w-full"
          >
            Connect Wallet
          </button>
        </div>
      </div>
    )
  }

  if (userType) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center px-4">
        <div className="card max-w-md w-full text-center">
          <div className="flex items-center justify-center w-16 h-16 bg-health-100 rounded-full mx-auto mb-6">
            <UserIcon className="h-8 w-8 text-health-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Already Registered</h2>
          <p className="text-gray-600 mb-6">
            You are already registered as a {userType}. Go to your dashboard to manage your profile.
          </p>
          <button
            onClick={() => navigate(`/${userType}`)}
            className="btn-primary w-full"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen gradient-bg py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Development Notice */}
        <div className="card mb-6 bg-yellow-50 border-yellow-200">
          <div className="flex items-start space-x-3">
            <div className="flex items-center justify-center w-6 h-6 bg-yellow-100 rounded-full">
              <HeartIcon className="h-4 w-4 text-yellow-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-yellow-800 mb-1">Development Mode</h3>
              <p className="text-sm text-yellow-700">
                For local development, make sure to switch to "Local" network in the top right corner. 
                The contracts are deployed on localhost:8545.
              </p>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Join BlockHealth Network
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Register as a patient to securely store your medical records, or apply as a doctor to provide healthcare services on the blockchain.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="card mb-8">
          <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
            <button
              onClick={() => setActiveTab('patient')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'patient'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <UserIcon className="h-4 w-4" />
                <span>Patient</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('doctor')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'doctor'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <UserPlusIcon className="h-4 w-4" />
                <span>Doctor</span>
              </div>
            </button>
          </div>

          {/* Patient Registration Form */}
          {activeTab === 'patient' && (
            <div className="fade-in">
              <div className="flex items-center space-x-2 mb-4">
                <UserIcon className="h-5 w-5 text-primary-600" />
                <h2 className="text-xl font-semibold text-gray-900">Patient Registration</h2>
              </div>
              <p className="text-gray-600 mb-6">
                Register to securely store and manage your medical records on the blockchain
              </p>
              
              <form onSubmit={handlePatientSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={patientForm.name}
                    onChange={(e) => setPatientForm({...patientForm, name: e.target.value})}
                    className="input-field"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Age *
                  </label>
                  <input
                    type="number"
                    value={patientForm.age}
                    onChange={(e) => setPatientForm({...patientForm, age: e.target.value})}
                    className="input-field"
                    placeholder="Enter your age"
                    min="1"
                    max="150"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Information *
                  </label>
                  <textarea
                    value={patientForm.contactInfo}
                    onChange={(e) => setPatientForm({...patientForm, contactInfo: e.target.value})}
                    className="input-field resize-none"
                    rows="3"
                    placeholder="Phone number, email, address..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full py-3 disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="loading-spinner"></div>
                      <span>Registering...</span>
                    </div>
                  ) : (
                    'Register as Patient'
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Doctor Application Form */}
          {activeTab === 'doctor' && (
            <div className="fade-in">
              <div className="flex items-center space-x-2 mb-4">
                <UserPlusIcon className="h-5 w-5 text-primary-600" />
                <h2 className="text-xl font-semibold text-gray-900">Doctor Application</h2>
              </div>
              <p className="text-gray-600 mb-6">
                Apply to become a verified doctor and access patient medical records
              </p>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
                <div className="flex">
                  <DocumentTextIcon className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">
                      Application Review Process
                    </h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      Your application will be reviewed by the admin. Please ensure all information is accurate.
                    </p>
                  </div>
                </div>
              </div>
              
              <form onSubmit={handleDoctorSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={doctorForm.name}
                    onChange={(e) => setDoctorForm({...doctorForm, name: e.target.value})}
                    className="input-field"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Specialization *
                  </label>
                  <input
                    type="text"
                    value={doctorForm.specialization}
                    onChange={(e) => setDoctorForm({...doctorForm, specialization: e.target.value})}
                    className="input-field"
                    placeholder="e.g., Cardiology, General Medicine, Surgery..."
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    License Number *
                  </label>
                  <input
                    type="text"
                    value={doctorForm.licenseNumber}
                    onChange={(e) => setDoctorForm({...doctorForm, licenseNumber: e.target.value})}
                    className="input-field"
                    placeholder="Your medical license number"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Information *
                  </label>
                  <textarea
                    value={doctorForm.contactInfo}
                    onChange={(e) => setDoctorForm({...doctorForm, contactInfo: e.target.value})}
                    className="input-field resize-none"
                    rows="3"
                    placeholder="Phone number, email, hospital/clinic address..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full py-3 disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="loading-spinner"></div>
                      <span>Submitting...</span>
                    </div>
                  ) : (
                    'Submit Application'
                  )}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">For Patients</h3>
            <ul className="space-y-2 text-gray-600">
              <li>• Secure storage of medical records</li>
              <li>• Full control over data access</li>
              <li>• Immutable record history</li>
              <li>• Easy sharing with doctors</li>
            </ul>
          </div>
          
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">For Doctors</h3>
            <ul className="space-y-2 text-gray-600">
              <li>• Access authorized patient records</li>
              <li>• Add new medical records</li>
              <li>• Transparent verification process</li>
              <li>• Secure data management</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
