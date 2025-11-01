import React, { useState, useEffect } from 'react'
import { useWeb3 } from '../context/Web3Context'
import { uploadToIPFS, uploadJSONToIPFS } from '../utils/ipfs'
import toast from 'react-hot-toast'
import { 
  DocumentPlusIcon,
  UserGroupIcon,
  EyeIcon,
  DocumentTextIcon,
  CalendarIcon,
  UserIcon,
  PlusIcon,
  ShareIcon,
  ClockIcon
} from '@heroicons/react/24/outline'

const PatientDashboard = () => {
  const { account, contract, userType, getPatientRecords, grantDoctorAccess, isLoading } = useWeb3()
  const [activeTab, setActiveTab] = useState('records')
  const [records, setRecords] = useState([])
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showGrantAccessModal, setShowGrantAccessModal] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [grantingAccess, setGrantingAccess] = useState(false)
  
  const [uploadForm, setUploadForm] = useState({
    recordType: 'general',
    description: '',
    file: null
  })
  
  const [accessForm, setAccessForm] = useState({
    doctorAddress: ''
  })

  useEffect(() => {
    if (contract && account) {
      fetchRecords()
    }
  }, [contract, account])

  const fetchRecords = async () => {
    try {
      const patientRecords = await getPatientRecords(account)
      setRecords(patientRecords)
    } catch (error) {
      console.error('Error fetching records:', error)
    }
  }

  const handleFileUpload = async (e) => {
    e.preventDefault()
    
    if (!uploadForm.file || !uploadForm.description) {
      toast.error('Please fill in all fields and select a file')
      return
    }

    setUploading(true)
    try {
      // Upload file to IPFS
      const result = await uploadToIPFS(uploadForm.file, {
        name: `${uploadForm.recordType}-${Date.now()}`,
        type: 'medical-record',
        patient: account,
        recordType: uploadForm.recordType,
        description: uploadForm.description
      })

      if (!result.success) {
        throw new Error(result.error)
      }

      // For demo purposes, we'll create a simple record since we need a doctor to add records
      // In a real scenario, this would be done by a doctor
      toast.success('File uploaded to IPFS successfully!')
      toast.info('Ask your doctor to add this record to the blockchain')
      
      // Reset form and close modal
      setUploadForm({
        recordType: 'general',
        description: '',
        file: null
      })
      setShowUploadModal(false)
      
    } catch (error) {
      console.error('Error uploading file:', error)
      toast.error('Failed to upload file')
    } finally {
      setUploading(false)
    }
  }

  const handleGrantAccess = async (e) => {
    e.preventDefault()
    
    if (!accessForm.doctorAddress) {
      toast.error('Please enter doctor address')
      return
    }

    if (!accessForm.doctorAddress.startsWith('0x') || accessForm.doctorAddress.length !== 42) {
      toast.error('Please enter a valid Ethereum address')
      return
    }

    setGrantingAccess(true)
    try {
      const success = await grantDoctorAccess(accessForm.doctorAddress)
      
      if (success) {
        setAccessForm({ doctorAddress: '' })
        setShowGrantAccessModal(false)
      }
    } catch (error) {
      console.error('Error granting access:', error)
    } finally {
      setGrantingAccess(false)
    }
  }

  const formatDate = (timestamp) => {
    return new Date(Number(timestamp) * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (userType !== 'patient') {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center px-4">
        <div className="card max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">
            You need to be a registered patient to access this dashboard.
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
              <h1 className="text-3xl font-bold text-gray-900">Patient Dashboard</h1>
              <p className="text-gray-600 mt-2">
                Manage your medical records and doctor access
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowUploadModal(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <DocumentPlusIcon className="h-4 w-4" />
                <span>Upload Record</span>
              </button>
              <button
                onClick={() => setShowGrantAccessModal(true)}
                className="btn-secondary flex items-center space-x-2"
              >
                <ShareIcon className="h-4 w-4" />
                <span>Grant Access</span>
              </button>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="card mb-8">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-full">
              <UserIcon className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Your Account</h3>
              <p className="text-gray-600 font-mono text-sm">{account}</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-8">
          <button
            onClick={() => setActiveTab('records')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'records'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <DocumentTextIcon className="h-4 w-4" />
              <span>My Records</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('access')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'access'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <UserGroupIcon className="h-4 w-4" />
              <span>Doctor Access</span>
            </div>
          </button>
        </div>

        {/* Content */}
        {activeTab === 'records' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Medical Records</h2>
              <span className="text-sm text-gray-600">{records.length} records</span>
            </div>
            
            {records.length === 0 ? (
              <div className="card text-center py-12">
                <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Records Yet</h3>
                <p className="text-gray-600 mb-4">
                  You don't have any medical records yet. Upload your first record to get started.
                </p>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="btn-primary"
                >
                  Upload First Record
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {records.map((record, index) => (
                  <div key={index} className="card hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 capitalize">
                          {record.recordType}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Added by: {record.doctor.slice(0, 8)}...{record.doctor.slice(-4)}
                        </p>
                      </div>
                      <span className="px-2 py-1 bg-health-100 text-health-800 text-xs rounded-full">
                        Active
                      </span>
                    </div>
                    
                    <p className="text-gray-700 mb-4">{record.description}</p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <CalendarIcon className="h-4 w-4" />
                        <span>{formatDate(record.timestamp)}</span>
                      </div>
                      <button
                        onClick={() => window.open(`https://gateway.pinata.cloud/ipfs/${record.ipfsHash}`, '_blank')}
                        className="flex items-center space-x-1 text-primary-600 hover:text-primary-800"
                      >
                        <EyeIcon className="h-4 w-4" />
                        <span>View</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'access' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Doctor Access Management</h2>
              <button
                onClick={() => setShowGrantAccessModal(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <PlusIcon className="h-4 w-4" />
                <span>Grant Access</span>
              </button>
            </div>
            
            <div className="card">
              <div className="text-center py-12">
                <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Manage Access</h3>
                <p className="text-gray-600">
                  Grant or revoke access to your medical records for specific doctors.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Medical Record</h3>
            
            <form onSubmit={handleFileUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Record Type
                </label>
                <select
                  value={uploadForm.recordType}
                  onChange={(e) => setUploadForm({...uploadForm, recordType: e.target.value})}
                  className="input-field"
                >
                  <option value="general">General</option>
                  <option value="diagnosis">Diagnosis</option>
                  <option value="prescription">Prescription</option>
                  <option value="lab-result">Lab Result</option>
                  <option value="imaging">Imaging</option>
                  <option value="surgery">Surgery</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({...uploadForm, description: e.target.value})}
                  className="input-field resize-none"
                  rows="3"
                  placeholder="Brief description of the medical record..."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  File
                </label>
                <input
                  type="file"
                  onChange={(e) => setUploadForm({...uploadForm, file: e.target.files[0]})}
                  className="input-field"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: PDF, JPG, PNG, DOC, DOCX
                </p>
              </div>
              
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={uploading}
                  className="btn-primary flex-1 disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grant Access Modal */}
      {showGrantAccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Grant Doctor Access</h3>
            
            <form onSubmit={handleGrantAccess} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Doctor's Wallet Address
                </label>
                <input
                  type="text"
                  value={accessForm.doctorAddress}
                  onChange={(e) => setAccessForm({...accessForm, doctorAddress: e.target.value})}
                  className="input-field font-mono"
                  placeholder="0x..."
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter the verified doctor's Ethereum address
                </p>
              </div>
              
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={grantingAccess}
                  className="btn-primary flex-1 disabled:opacity-50"
                >
                  {grantingAccess ? 'Granting...' : 'Grant Access'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGrantAccessModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PatientDashboard
