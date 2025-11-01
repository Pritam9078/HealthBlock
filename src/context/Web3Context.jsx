import React, { createContext, useContext, useEffect, useState } from 'react'
import { ethers } from 'ethers'
import toast from 'react-hot-toast'

// Contract ABIs (simplified for demo - in production, import from artifacts)
const BLOCKHEALTH_ABI = [
  "function registerPatient(string memory _name, uint256 _age, string memory _contactInfo) external",
  "function applyAsDoctor(string memory _name, string memory _specialization, string memory _licenseNumber, string memory _contactInfo) external",
  "function verifyDoctor(address _doctor) external",
  "function addMedicalRecord(address _patient, string memory _ipfsHash, string memory _recordType, string memory _description) external",
  "function grantDoctorAccess(address _doctor) external",
  "function revokeDoctorAccess(address _doctor) external",
  "function getPatientRecords(address _patient) external view returns (tuple(uint256 recordId, address patient, address doctor, string ipfsHash, string recordType, string description, uint256 timestamp, bool isActive)[] memory)",
  "function getSystemStats() external view returns (uint256 totalPatients, uint256 totalDoctors, uint256 totalRecords)",
  "function isPatient(address _user) external view returns (bool)",
  "function isDoctor(address _user) external view returns (bool)",
  "function getPatientProfile(address _patient) external view returns (tuple(address patientAddress, string name, uint256 age, string contactInfo, uint256 registrationDate, bool isRegistered))",
  "function getDoctorProfile(address _doctor) external view returns (tuple(address doctorAddress, string name, string specialization, string licenseNumber, string contactInfo, uint8 status, uint256 applicationDate, uint256 verificationDate, uint256 totalPatientsTreated))",
  "event PatientRegistered(address indexed patient, string name)",
  "event DoctorApplied(address indexed doctor, string name, string specialization)",
  "event DoctorVerified(address indexed doctor, string name)",
  "event RecordAdded(address indexed patient, address indexed doctor, string ipfsHash)"
]

const Web3Context = createContext()

export const useWeb3 = () => {
  const context = useContext(Web3Context)
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider')
  }
  return context
}

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState('')
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [contract, setContract] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [userType, setUserType] = useState('') // 'patient', 'doctor', 'admin', or ''
  
  // Contract address (will be set after deployment)
  const CONTRACT_ADDRESS = import.meta.env.VITE_BLOCKHEALTH_CONTRACT

  useEffect(() => {
    checkConnection()
  }, [])

  const checkConnection = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' })
        if (accounts.length > 0) {
          await connectWallet()
        }
      } catch (error) {
        console.error('Error checking connection:', error)
      }
    }
  }

  const connectWallet = async () => {
    if (!window.ethereum) {
      toast.error('Please install MetaMask to use BlockHealth')
      return
    }

    setIsLoading(true)
    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      // Set up provider and signer
      const web3Provider = new ethers.BrowserProvider(window.ethereum)
      const web3Signer = await web3Provider.getSigner()

      setProvider(web3Provider)
      setSigner(web3Signer)
      setAccount(accounts[0])
      setIsConnected(true)

      // Initialize contract
      if (CONTRACT_ADDRESS && CONTRACT_ADDRESS.length === 42) {
        const blockHealthContract = new ethers.Contract(
          CONTRACT_ADDRESS,
          BLOCKHEALTH_ABI,
          web3Signer
        )
        setContract(blockHealthContract)

        // Determine user type
        await determineUserType(blockHealthContract, accounts[0])
      } else {
        console.warn('Contract address not configured. Please deploy contracts first.')
        toast.error('Contract not deployed. Please check deployment.')
      }

      toast.success('Wallet connected successfully!')
    } catch (error) {
      console.error('Error connecting wallet:', error)
      toast.error('Failed to connect wallet')
    } finally {
      setIsLoading(false)
    }
  }

  const determineUserType = async (blockHealthContract, address) => {
    try {
      // Check if admin (you can set admin address manually or check contract)
      const isPatientResult = await blockHealthContract.isPatient(address)
      const isDoctorResult = await blockHealthContract.isDoctor(address)

      if (isPatientResult) {
        setUserType('patient')
      } else if (isDoctorResult) {
        setUserType('doctor')
      } else {
        // Check if it's the admin address (you can hardcode this or get from contract)
        setUserType('') // Unknown user type
      }
    } catch (error) {
      console.error('Error determining user type:', error)
      setUserType('')
    }
  }

  const disconnectWallet = () => {
    setAccount('')
    setProvider(null)
    setSigner(null)
    setContract(null)
    setIsConnected(false)
    setUserType('')
    toast.success('Wallet disconnected')
  }

  const switchToLocalhost = async () => {
    if (!window.ethereum) return

    try {
      // Try to switch to localhost network
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x7a69' }], // Hardhat localhost chain ID (31337)
      })
    } catch (switchError) {
      // If network doesn't exist, add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0x7a69',
                chainName: 'Localhost 8545',
                nativeCurrency: {
                  name: 'Ethereum',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: ['http://127.0.0.1:8545'],
                blockExplorerUrls: null,
              },
            ],
          })
        } catch (addError) {
          console.error('Error adding localhost network:', addError)
          toast.error('Failed to add localhost network')
        }
      } else {
        console.error('Error switching network:', switchError)
        toast.error('Failed to switch to localhost network')
      }
    }
  }

  const switchToSepolia = async () => {
    if (!window.ethereum) return

    try {
      // Try to switch to Sepolia testnet
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }], // Sepolia chain ID
      })
    } catch (switchError) {
      // If network doesn't exist, add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0xaa36a7',
                chainName: 'Sepolia Test Network',
                nativeCurrency: {
                  name: 'SepoliaETH',
                  symbol: 'SEP',
                  decimals: 18,
                },
                rpcUrls: ['https://sepolia.infura.io/v3/'],
                blockExplorerUrls: ['https://sepolia.etherscan.io/'],
              },
            ],
          })
        } catch (addError) {
          console.error('Error adding network:', addError)
          toast.error('Failed to add Sepolia network')
        }
      } else {
        console.error('Error switching network:', switchError)
        toast.error('Failed to switch network')
      }
    }
  }

  // Contract interaction methods
  const registerAsPatient = async (name, age, contactInfo) => {
    if (!contract) {
      toast.error('Contract not initialized')
      return false
    }

    setIsLoading(true)
    try {
      const tx = await contract.registerPatient(name, age, contactInfo)
      await tx.wait()
      
      setUserType('patient')
      toast.success('Successfully registered as patient!')
      return true
    } catch (error) {
      console.error('Error registering patient:', error)
      toast.error('Failed to register as patient')
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const applyAsDoctor = async (name, specialization, licenseNumber, contactInfo) => {
    if (!contract) {
      toast.error('Contract not initialized')
      return false
    }

    setIsLoading(true)
    try {
      const tx = await contract.applyAsDoctor(name, specialization, licenseNumber, contactInfo)
      await tx.wait()
      
      toast.success('Doctor application submitted successfully!')
      return true
    } catch (error) {
      console.error('Error applying as doctor:', error)
      toast.error('Failed to submit doctor application')
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const verifyDoctor = async (doctorAddress) => {
    if (!contract) {
      toast.error('Contract not initialized')
      return false
    }

    setIsLoading(true)
    try {
      const tx = await contract.verifyDoctor(doctorAddress)
      await tx.wait()
      
      toast.success('Doctor verified successfully!')
      return true
    } catch (error) {
      console.error('Error verifying doctor:', error)
      toast.error('Failed to verify doctor')
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const addMedicalRecord = async (patientAddress, ipfsHash, recordType, description) => {
    if (!contract) {
      toast.error('Contract not initialized')
      return false
    }

    setIsLoading(true)
    try {
      const tx = await contract.addMedicalRecord(patientAddress, ipfsHash, recordType, description)
      await tx.wait()
      
      toast.success('Medical record added successfully!')
      return true
    } catch (error) {
      console.error('Error adding medical record:', error)
      toast.error('Failed to add medical record')
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const grantDoctorAccess = async (doctorAddress) => {
    if (!contract) {
      toast.error('Contract not initialized')
      return false
    }

    setIsLoading(true)
    try {
      const tx = await contract.grantDoctorAccess(doctorAddress)
      await tx.wait()
      
      toast.success('Access granted to doctor!')
      return true
    } catch (error) {
      console.error('Error granting access:', error)
      toast.error('Failed to grant access to doctor')
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const getPatientRecords = async (patientAddress) => {
    if (!contract) {
      toast.error('Contract not initialized')
      return []
    }

    try {
      const records = await contract.getPatientRecords(patientAddress)
      return records
    } catch (error) {
      console.error('Error fetching records:', error)
      toast.error('Failed to fetch medical records')
      return []
    }
  }

  const getSystemStats = async () => {
    if (!contract) {
      return { totalPatients: 0, totalDoctors: 0, totalRecords: 0 }
    }

    try {
      const [totalPatients, totalDoctors, totalRecords] = await contract.getSystemStats()
      return {
        totalPatients: Number(totalPatients),
        totalDoctors: Number(totalDoctors),
        totalRecords: Number(totalRecords)
      }
    } catch (error) {
      console.error('Error fetching system stats:', error)
      return { totalPatients: 0, totalDoctors: 0, totalRecords: 0 }
    }
  }

  const value = {
    account,
    provider,
    signer,
    contract,
    isConnected,
    isLoading,
    userType,
    connectWallet,
    disconnectWallet,
    switchToLocalhost,
    switchToSepolia,
    registerAsPatient,
    applyAsDoctor,
    verifyDoctor,
    addMedicalRecord,
    grantDoctorAccess,
    getPatientRecords,
    getSystemStats,
  }

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  )
}
