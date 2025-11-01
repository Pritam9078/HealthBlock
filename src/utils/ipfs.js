import axios from 'axios'

const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY
const PINATA_JWT = import.meta.env.VITE_PINATA_JWT

const pinataAxios = axios.create({
  baseURL: 'https://api.pinata.cloud',
  headers: {
    'Authorization': `Bearer ${PINATA_JWT}`,
    'Content-Type': 'application/json'
  }
})

export const uploadToIPFS = async (file, metadata = {}) => {
  try {
    const formData = new FormData()
    formData.append('file', file)

    const pinataOptions = JSON.stringify({
      cidVersion: 0,
      customPinPolicy: {
        regions: [
          {
            id: 'FRA1',
            desiredReplicationCount: 1
          },
          {
            id: 'NYC1', 
            desiredReplicationCount: 1
          }
        ]
      }
    })

    const pinataMetadata = JSON.stringify({
      name: metadata.name || file.name,
      keyvalues: {
        type: metadata.type || 'medical-record',
        patient: metadata.patient || '',
        doctor: metadata.doctor || '',
        recordType: metadata.recordType || 'general',
        uploadDate: new Date().toISOString(),
        ...metadata
      }
    })

    formData.append('pinataOptions', pinataOptions)
    formData.append('pinataMetadata', pinataMetadata)

    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        headers: {
          'Authorization': `Bearer ${PINATA_JWT}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    )

    return {
      success: true,
      ipfsHash: response.data.IpfsHash,
      pinSize: response.data.PinSize,
      timestamp: response.data.Timestamp
    }
  } catch (error) {
    console.error('Error uploading to IPFS:', error)
    return {
      success: false,
      error: error.response?.data?.error || error.message
    }
  }
}

export const uploadJSONToIPFS = async (jsonObject, metadata = {}) => {
  try {
    const pinataOptions = {
      cidVersion: 0,
      customPinPolicy: {
        regions: [
          {
            id: 'FRA1',
            desiredReplicationCount: 1
          },
          {
            id: 'NYC1',
            desiredReplicationCount: 1
          }
        ]
      }
    }

    const pinataMetadata = {
      name: metadata.name || 'medical-record.json',
      keyvalues: {
        type: metadata.type || 'medical-record-json',
        patient: metadata.patient || '',
        doctor: metadata.doctor || '',
        recordType: metadata.recordType || 'general',
        uploadDate: new Date().toISOString(),
        ...metadata
      }
    }

    const response = await pinataAxios.post('/pinning/pinJSONToIPFS', {
      pinataOptions,
      pinataMetadata,
      pinataContent: jsonObject
    })

    return {
      success: true,
      ipfsHash: response.data.IpfsHash,
      pinSize: response.data.PinSize,
      timestamp: response.data.Timestamp
    }
  } catch (error) {
    console.error('Error uploading JSON to IPFS:', error)
    return {
      success: false,
      error: error.response?.data?.error || error.message
    }
  }
}

export const getFromIPFS = async (ipfsHash) => {
  try {
    const response = await axios.get(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`)
    return {
      success: true,
      data: response.data
    }
  } catch (error) {
    console.error('Error fetching from IPFS:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

export const getPinnedFiles = async () => {
  try {
    const response = await pinataAxios.get('/data/pinList?status=pinned')
    return {
      success: true,
      files: response.data.rows
    }
  } catch (error) {
    console.error('Error fetching pinned files:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

export const unpinFile = async (ipfsHash) => {
  try {
    await pinataAxios.delete(`/pinning/unpin/${ipfsHash}`)
    return {
      success: true
    }
  } catch (error) {
    console.error('Error unpinning file:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

export const testIPFSConnection = async () => {
  try {
    const testData = {
      test: true,
      timestamp: new Date().toISOString(),
      message: 'BlockHealth IPFS connection test'
    }
    
    const result = await uploadJSONToIPFS(testData, {
      name: 'connection-test.json',
      type: 'test'
    })
    
    if (result.success) {
      // Try to retrieve the data
      const retrieveResult = await getFromIPFS(result.ipfsHash)
      if (retrieveResult.success) {
        // Clean up test file
        await unpinFile(result.ipfsHash)
        return {
          success: true,
          message: 'IPFS connection successful'
        }
      }
    }
    
    return {
      success: false,
      error: 'Failed to retrieve test data from IPFS'
    }
  } catch (error) {
    return {
      success: false,
      error: error.message
    }
  }
}
