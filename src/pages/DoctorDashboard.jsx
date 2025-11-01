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
  MagnifyingGlassIcon,
  ClipboardDocumentListIcon,
  HeartIcon
} from '@heroicons/react/24/outline'

const DoctorDashboard = () => {
  const { account, contract, userType, addMedicalRecord, getPatientRecords, isLoading } = useWeb3()
  const [activeTab, setActiveTab] = useState('patients')
  const [patients, setPatients] = useState([])
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientRecords, setPatientRecords] = useState([])
  const [showAddRecordModal, setShowAddRecordModal] = useState(false)
  const [showPatientSearch, setShowPatientSearch] = useState(false)
  const [addingRecord, setAddingRecord] = useState(false)
  
  const [searchForm, setSearchForm] = useState({
    patientAddress: ''
  })
  
  const [recordForm, setRecordForm] = useState({
    patientAddress: '',
    recordType: 'diagnosis',
    description: '',
    file: null
  })

  useEffect(() => {
    // In a real app, you'd fetch the list of patients that have granted access to this doctor
    // For demo purposes, we'll show placeholder data
    setPatients([])
  }, [contract, account])

  const searchPatient = async () => {
    if (!searchForm.patientAddress) {
      toast.error('Please enter patient address')
      return
    }

    if (!searchForm.patientAddress.startsWith('0x') || searchForm.patientAddress.length !== 42) {
      toast.error('Please enter a valid Ethereum address')
      return
    }

    try {
      const records = await getPatientRecords(searchForm.patientAddress)
      setSelectedPatient(searchForm.patientAddress)
      setPatientRecords(records)
      setShowPatientSearch(false)
      toast.success('Patient records loaded successfully')
    } catch (error) {
      console.error('Error fetching patient records:', error)
      toast.error('Failed to fetch patient records. Check access permissions.')
    }
  }

  const handleAddRecord = async (e) => {
    e.preventDefault()
    
    if (!recordForm.patientAddress || !recordForm.description) {
      toast.error('Please fill in all required fields')
      return
    }

    if (!recordForm.patientAddress.startsWith('0x') || recordForm.patientAddress.length !== 42) {
      toast.error('Please enter a valid patient address')
      return
    }

    setAddingRecord(true)
    try {
      let ipfsHash = ''
      
      if (recordForm.file) {
        // Upload file to IPFS
        const fileResult = await uploadToIPFS(recordForm.file, {
          name: `${recordForm.recordType}-${Date.now()}`,
          type: 'medical-record',
          patient: recordForm.patientAddress,
          doctor: account,
          recordType: recordForm.recordType,
          description: recordForm.description
        })

        if (!fileResult.success) {
          throw new Error(fileResult.error)
        }
        
        ipfsHash = fileResult.ipfsHash
      } else {
        // Upload record data as JSON to IPFS
        const recordData = {
          recordType: recordForm.recordType,
          description: recordForm.description,
          doctor: account,
          patient: recordForm.patientAddress,
          timestamp: Date.now(),
          metadata: {
            addedBy: 'doctor',
            version: '1.0'
          }
        }
        
        const jsonResult = await uploadJSONToIPFS(recordData, {
          name: `record-${recordForm.recordType}-${Date.now()}.json`,
          type: 'medical-record-json',
          patient: recordForm.patientAddress,
          doctor: account,
          recordType: recordForm.recordType
        })

        if (!jsonResult.success) {
          throw new Error(jsonResult.error)
        }
        
        ipfsHash = jsonResult.ipfsHash
      }

      // Add record to blockchain
      const success = await addMedicalRecord(
        recordForm.patientAddress,
        ipfsHash,
        recordForm.recordType,
        recordForm.description
      )

      if (success) {
        // Refresh patient records if viewing the same patient
        if (selectedPatient === recordForm.patientAddress) {
          const updatedRecords = await getPatientRecords(recordForm.patientAddress)
          setPatientRecords(updatedRecords)
        }
        
        // Reset form and close modal
        setRecordForm({
          patientAddress: '',
          recordType: 'diagnosis',
          description: '',
          file: null
        })
        setShowAddRecordModal(false)
      }
    } catch (error) {
      console.error('Error adding record:', error)
      toast.error('Failed to add medical record')
    } finally {
      setAddingRecord(false)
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

  if (userType !== 'doctor') {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center px-4">
        <div className="card max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">
            You need to be a verified doctor to access this dashboard.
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
              <h1 className="text-3xl font-bold text-gray-900">Doctor Dashboard</h1>
              <p className="text-gray-600 mt-2">
                Manage patient records and medical data
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowPatientSearch(true)}
                className="btn-secondary flex items-center space-x-2"
              >
                <MagnifyingGlassIcon className="h-4 w-4" />
                <span>Find Patient</span>
              </button>
              <button
                onClick={() => setShowAddRecordModal(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <DocumentPlusIcon className="h-4 w-4" />
                <span>Add Record</span>
              </button>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="card mb-8">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-full">
              <HeartIcon className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Your Account</h3>
              <p className="text-gray-600 font-mono text-sm">{account}</p>
              <span className="inline-block px-2 py-1 bg-health-100 text-health-800 text-xs rounded-full mt-1">
                Verified Doctor
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-8">
          <button
            onClick={() => setActiveTab('patients')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'patients'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <UserGroupIcon className="h-4 w-4" />
              <span>Patients</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('records')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'records'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <ClipboardDocumentListIcon className="h-4 w-4" />
              <span>Patient Records</span>
            </div>
          </button>
        </div>

        {/* Content */}
        {activeTab === 'patients' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">My Patients</h2>
              <button
                onClick={() => setShowPatientSearch(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <MagnifyingGlassIcon className="h-4 w-4" />
                <span>Search Patient</span>
              </button>
            </div>
            
            <div className="card text-center py-12">
              <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Find Your Patients</h3>
              <p className="text-gray-600 mb-4">
                Search for patients by their wallet address to view their medical records.
              </p>
              <button
                onClick={() => setShowPatientSearch(true)}
                className="btn-primary"
              >
                Search for Patient
              </button>
            </div>
          </div>
        )}

        {activeTab === 'records' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Patient Records
                {selectedPatient && (
                  <span className="text-sm text-gray-600 ml-2 font-mono">
                    ({selectedPatient.slice(0, 8)}...{selectedPatient.slice(-4)})
                  </span>
                )}
              </h2>
              {selectedPatient && (
                <button
                  onClick={() => {
                    setRecordForm({...recordForm, patientAddress: selectedPatient})
                    setShowAddRecordModal(true)
                  }}
                  className="btn-primary flex items-center space-x-2"
                >
                  <PlusIcon className="h-4 w-4" />
                  <span>Add Record</span>
                </button>
              )}
            </div>
            
            {!selectedPatient ? (
              <div className="card text-center py-12">
                <ClipboardDocumentListIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Patient Selected</h3>
                <p className="text-gray-600 mb-4">
                  Search for a patient to view and manage their medical records.
                </p>
                <button
                  onClick={() => setShowPatientSearch(true)}
                  className="btn-primary"
                >
                  Find Patient
                </button>
              </div>
            ) : patientRecords.length === 0 ? (
              <div className="card text-center py-12">
                <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Records Found</h3>
                <p className="text-gray-600 mb-4">
                  This patient doesn't have any medical records yet.
                </p>
                <button
                  onClick={() => {
                    setRecordForm({...recordForm, patientAddress: selectedPatient})
                    setShowAddRecordModal(true)
                  }}
                  className="btn-primary"
                >
                  Add First Record
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {patientRecords.map((record, index) => (
                  <div key={index} className="card hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 capitalize">
                          {record.recordType}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Added by: {record.doctor === account ? 'You' : `${record.doctor.slice(0, 8)}...`}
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
      </div>

      {/* Patient Search Modal */}
      {showPatientSearch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Find Patient</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Patient's Wallet Address
                </label>
                <input
                  type="text"
                  value={searchForm.patientAddress}
                  onChange={(e) => setSearchForm({...searchForm, patientAddress: e.target.value})}
                  className="input-field font-mono"
                  placeholder="0x..."
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter the patient's Ethereum address
                </p>
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={searchPatient}
                  className="btn-primary flex-1"
                >
                  Search
                </button>
                <button
                  onClick={() => setShowPatientSearch(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Record Modal */}
      {showAddRecordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Medical Record</h3>
            
            <form onSubmit={handleAddRecord} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Patient Address *
                </label>
                <input
                  type="text"
                  value={recordForm.patientAddress}
                  onChange={(e) => setRecordForm({...recordForm, patientAddress: e.target.value})}
                  className="input-field font-mono"
                  placeholder="0x..."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Record Type *
                </label>
                <select
                  value={recordForm.recordType}
                  onChange={(e) => setRecordForm({...recordForm, recordType: e.target.value})}
                  className="input-field"
                >
                  <option value="diagnosis">Diagnosis</option>
                  <option value="prescription">Prescription</option>
                  <option value="lab-result">Lab Result</option>
                  <option value="imaging">Imaging</option>
                  <option value="surgery">Surgery</option>
                  <option value="consultation">Consultation</option>
                  <option value="follow-up">Follow-up</option>
                  <option value="general">General</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={recordForm.description}
                  onChange={(e) => setRecordForm({...recordForm, description: e.target.value})}
                  className="input-field resize-none"
                  rows="4"
                  placeholder="Detailed description of the medical record..."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  File (Optional)
                </label>
                <input
                  type="file"
                  onChange={(e) => setRecordForm({...recordForm, file: e.target.files[0]})}
                  className="input-field"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: PDF, JPG, PNG, DOC, DOCX
                </p>
              </div>
              
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={addingRecord}
                  className="btn-primary flex-1 disabled:opacity-50"
                >
                  {addingRecord ? 'Adding...' : 'Add Record'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddRecordModal(false)}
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

export default DoctorDashboard
