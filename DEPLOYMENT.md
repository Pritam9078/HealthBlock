# Deployment Guide for BlockHealth

## 🚀 Contract Deployment

### Prerequisites

1. **MetaMask Wallet** with Sepolia testnet ETH
2. **Infura/Alchemy Account** for RPC access
3. **Environment Variables** properly configured

### Step 1: Configure Environment

Update your `.env` file with:

```env
# Blockchain Configuration
SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
PRIVATE_KEY=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef

# Pinata IPFS Configuration (Already provided)
VITE_PINATA_API_KEY=5fcb97f81cbc2eec5726
VITE_PINATA_SECRET_KEY=4503e573db9048cf2b3d337d6d9db4a65f12ec7a6cbf1f6ae9db819c2a6fed87
VITE_PINATA_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Contract Addresses (will be filled after deployment)
VITE_BLOCKHEALTH_CONTRACT=
VITE_PATIENT_REGISTRY_CONTRACT=
VITE_DOCTOR_REGISTRY_CONTRACT=
```

### Step 2: Get Sepolia ETH

1. Visit [Sepolia Faucet](https://sepoliafaucet.com/)
2. Enter your wallet address
3. Receive test ETH for deployment

### Step 3: Deploy Contracts

#### Option A: Local Hardhat Network (Development)

```bash
# Terminal 1: Start local blockchain
npm run node

# Terminal 2: Deploy contracts
npm run deploy -- --network localhost
```

#### Option B: Sepolia Testnet (Production-like)

```bash
# Deploy to Sepolia
npm run deploy -- --network sepolia
```

### Step 4: Update Frontend Configuration

After deployment, update your `.env` file with the deployed contract addresses:

```env
VITE_BLOCKHEALTH_CONTRACT=0x1234...abcd
VITE_PATIENT_REGISTRY_CONTRACT=0x5678...efgh
VITE_DOCTOR_REGISTRY_CONTRACT=0x9abc...ijkl
```

### Step 5: Verify Deployment

```bash
# Run tests to verify deployment
npm test

# Start frontend
npm run dev
```

## 🏥 System Usage Workflow

### 1. Admin Setup (First Time)

The deployer automatically becomes the admin. The admin can:

- Verify doctor applications
- Monitor system statistics  
- Manage doctor permissions

### 2. Patient Registration

```solidity
// Patients call registerPatient()
await blockHealth.registerPatient("John Doe", 30, "john@email.com");
```

### 3. Doctor Application

```solidity
// Doctors apply via applyAsDoctor()
await blockHealth.applyAsDoctor(
  "Dr. Sarah Wilson", 
  "Cardiology", 
  "MD-12345", 
  "sarah@hospital.com"
);
```

### 4. Doctor Verification (Admin Only)

```solidity
// Admin verifies doctors
await blockHealth.verifyDoctor(doctorAddress);
```

### 5. Grant Patient Access

```solidity
// Patient grants access to doctor
await blockHealth.grantDoctorAccess(doctorAddress);
```

### 6. Add Medical Records

```solidity
// Doctor adds medical record
await blockHealth.addMedicalRecord(
  patientAddress,
  ipfsHash,
  "diagnosis",
  "Patient diagnosed with hypertension"
);
```

## 📋 Testing Guide

### Unit Tests

```bash
# Run all tests
npm test

# Run specific test file
npx hardhat test test/BlockHealth.test.js

# Run tests with coverage
npx hardhat coverage
```

### Integration Tests

1. **Deploy locally**
2. **Register test accounts**
3. **Test complete workflows**
4. **Verify IPFS integration**

### Manual Testing Steps

1. **Connect MetaMask** to localhost:8545
2. **Import test accounts** from Hardhat
3. **Test patient registration**
4. **Test doctor application/verification**
5. **Test medical record flow**

## 🔧 Troubleshooting

### Common Issues

#### 1. Contract Not Deployed
```
Error: Contract not deployed
```
**Solution**: Run deployment script first

#### 2. Insufficient Gas
```
Error: Transaction reverted: out of gas
```
**Solution**: Increase gas limit in MetaMask

#### 3. Wrong Network
```
Error: Network mismatch
```
**Solution**: Switch to correct network in MetaMask

#### 4. Invalid Private Key
```
Error: Invalid private key
```
**Solution**: Check .env file private key format

### Gas Optimization Tips

1. **Batch Operations**: Group multiple calls
2. **Efficient Storage**: Minimize storage writes  
3. **Event Logs**: Use events for off-chain data
4. **Proxy Patterns**: Use upgradeable contracts

## 🔐 Security Considerations

### Smart Contract Security

- ✅ Access control modifiers
- ✅ Input validation
- ✅ Reentrancy protection
- ✅ Integer overflow protection (Solidity 0.8+)

### Frontend Security

- ✅ Wallet signature verification
- ✅ Input sanitization
- ✅ XSS protection
- ✅ HTTPS in production

### IPFS Security

- ✅ File encryption before upload
- ✅ Access control via smart contracts
- ✅ Backup and redundancy
- ✅ Pin management

## 📊 Monitoring & Analytics

### Contract Events

Monitor these events for system analytics:

```solidity
event PatientRegistered(address indexed patient, string name);
event DoctorVerified(address indexed doctor, string name);
event RecordAdded(address indexed patient, address indexed doctor, string ipfsHash);
event AccessGranted(address indexed patient, address indexed doctor);
```

### System Metrics

Track important metrics:

- Patient registration rate
- Doctor verification time  
- Record upload frequency
- Gas usage per transaction

## 🚀 Production Deployment

### Mainnet Deployment Checklist

- [ ] Security audit completed
- [ ] Test coverage > 90%
- [ ] Gas optimization done
- [ ] Multi-sig wallet for admin
- [ ] Monitoring setup
- [ ] Backup strategies
- [ ] Documentation complete

### Environment-Specific Configurations

#### Development
```javascript
const config = {
  network: 'localhost',
  gasPrice: 'auto',
  confirmations: 1
}
```

#### Staging (Sepolia)
```javascript
const config = {
  network: 'sepolia',
  gasPrice: '20000000000',
  confirmations: 2
}
```

#### Production (Mainnet)
```javascript
const config = {
  network: 'mainnet',
  gasPrice: 'auto',
  confirmations: 6
}
```

## 📞 Support

For deployment issues:

1. Check the [troubleshooting section](#troubleshooting)
2. Review [Hardhat documentation](https://hardhat.org/docs)
3. Create an issue on GitHub
4. Contact the development team

---

**Happy Deploying! 🎉**
