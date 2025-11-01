# BlockHealth - Decentralized Health Record System

![BlockHealth Banner](https://via.placeholder.com/800x200/2563eb/ffffff?text=BlockHealth+-+Decentralized+Health+Records)

## 🎯 Overview

BlockHealth is a revolutionary decentralized health record management system built on blockchain technology. It provides secure, transparent, and tamper-proof medical record storage while ensuring patient privacy and data ownership.

## ✨ Features

- **🔐 Secure Storage**: Medical records stored on IPFS with blockchain hash references
- **🏥 Patient Control**: Patients have full control over their medical data
- **👨‍⚕️ Doctor Verification**: Admin-verified doctor registration system
- **🔗 Access Management**: Granular permission system for record access
- **📊 Transparency**: All transactions logged on the blockchain
- **🌐 Decentralized**: No single point of failure

## 🏗️ Architecture

### Smart Contracts
- **BlockHealth.sol**: Main orchestration contract
- **PatientRegistry.sol**: Patient registration and profiles
- **DoctorRegistry.sol**: Doctor verification and management
- **HealthRecord.sol**: Medical record storage and access control

### Technology Stack
- **Frontend**: React.js, Vite, TailwindCSS
- **Blockchain**: Ethereum (Sepolia Testnet)
- **Storage**: IPFS (Pinata)
- **Web3**: Ethers.js
- **Smart Contracts**: Solidity 0.8.20

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MetaMask browser extension
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd BlockHealth
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   # Blockchain Configuration
   SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
   PRIVATE_KEY=your_private_key_here
   
   # Pinata IPFS Configuration (Already configured)
   VITE_PINATA_API_KEY=5fcb97f81cbc2eec5726
   VITE_PINATA_SECRET_KEY=4503e573db9048cf2b3d337d6d9db4a65f12ec7a6cbf1f6ae9db819c2a6fed87
   VITE_PINATA_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

4. **Compile Smart Contracts**
   ```bash
   npm run compile
   ```

5. **Deploy to Local Network**
   ```bash
   # Start local hardhat node
   npm run node
   
   # In another terminal, deploy contracts
   npm run deploy
   ```

6. **Start Development Server**
   ```bash
   npm run dev
   ```

7. **Access Application**
   Open [http://localhost:3000](http://localhost:3000) in your browser

## 📋 User Guides

### For Patients

1. **Connect Wallet**: Click "Connect Wallet" and connect MetaMask
2. **Register**: Go to Register page and fill out patient form
3. **Upload Records**: Use patient dashboard to upload medical files
4. **Grant Access**: Give doctors permission to view your records
5. **Manage Data**: View and control all your medical records

### For Doctors

1. **Apply**: Submit doctor application with license details
2. **Wait for Verification**: Admin will verify your credentials
3. **Access Records**: Search for patients and view authorized records
4. **Add Records**: Upload new medical records for patients
5. **Manage Patients**: Track all patients under your care

### For Admins

1. **Monitor System**: View system statistics and health
2. **Verify Doctors**: Review and approve doctor applications
3. **System Management**: Oversee network operations

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run compile` - Compile smart contracts
- `npm test` - Run contract tests
- `npm run deploy` - Deploy contracts to network
- `npm run node` - Start local Hardhat network

### Testing

Run the test suite:
```bash
npm test
```

### Contract Deployment

1. **Local Deployment**:
   ```bash
   npm run node  # Terminal 1
   npm run deploy  # Terminal 2
   ```

2. **Sepolia Deployment**:
   ```bash
   npm run deploy -- --network sepolia
   ```

## 🌐 Network Configuration

### Sepolia Testnet
- **Chain ID**: 11155111
- **RPC URL**: https://sepolia.infura.io/v3/YOUR_KEY
- **Block Explorer**: https://sepolia.etherscan.io/

### Getting Test ETH
1. Visit [Sepolia Faucet](https://sepoliafaucet.com/)
2. Enter your wallet address
3. Receive test ETH for transactions

## 📁 Project Structure

```
BlockHealth/
├── contracts/              # Smart contracts
│   ├── BlockHealth.sol
│   ├── PatientRegistry.sol
│   ├── DoctorRegistry.sol
│   └── HealthRecord.sol
├── src/                    # React frontend
│   ├── components/         # React components
│   ├── pages/              # Page components
│   ├── context/            # Web3 context
│   └── utils/              # Utility functions
├── test/                   # Contract tests
├── scripts/                # Deployment scripts
└── public/                 # Static assets
```

## 🔒 Security Features

- **Access Control**: Role-based permissions (Patient, Doctor, Admin)
- **Data Encryption**: Files encrypted before IPFS upload
- **Immutable Records**: Blockchain ensures record integrity
- **Permission Management**: Granular access control
- **Audit Trail**: Complete transaction history

## 🚧 Roadmap

- [ ] **Phase 1**: Core functionality (✅ Complete)
- [ ] **Phase 2**: Mobile application
- [ ] **Phase 3**: AI-powered health analytics
- [ ] **Phase 4**: Multi-chain support
- [ ] **Phase 5**: DAO governance
- [ ] **Phase 6**: Insurance integration

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [OpenZeppelin](https://openzeppelin.com/) for secure contract templates
- [Pinata](https://pinata.cloud/) for IPFS infrastructure
- [Hardhat](https://hardhat.org/) for development framework
- [React](https://reactjs.org/) for frontend framework

## 📞 Support

- **Documentation**: [Project Wiki](wiki-url)
- **Issues**: [GitHub Issues](issues-url)
- **Discord**: [Community Discord](discord-url)
- **Email**: support@blockhealth.com

## 🌟 Show Your Support

Give a ⭐️ if this project helped you!

---

**Built with ❤️ for decentralized healthcare**
