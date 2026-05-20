# 🚀 Blockchain Setup Guide - Tournament Management App

## 📋 Prerequisites

### 1. **MetaMask Wallet Setup**
- Install MetaMask browser extension
- Create a new wallet or import existing one
- **Important**: Save your seed phrase securely!

### 2. **Get Testnet Tokens**
- **Polygon Mumbai Testnet**: Get free MATIC from [Polygon Faucet](https://faucet.polygon.technology/)
- **Alternative Faucets**: 
  - [Alchemy Faucet](https://mumbaifaucet.com/)
  - [QuickNode Faucet](https://faucet.quicknode.com/polygon/mumbai)

### 3. **Add Mumbai Testnet to MetaMask**
- Network Name: `Polygon Mumbai`
- RPC URL: `https://rpc-mumbai.maticvigil.com`
- Chain ID: `80001`
- Currency Symbol: `MATIC`
- Block Explorer: `https://mumbai.polygonscan.com`

## 🔧 Environment Setup

### 1. **Get Your Private Key**
1. Open MetaMask
2. Click on account name → Account Details
3. Click "Export Private Key"
4. Enter your password
5. Copy the private key (starts with 0x...)

### 2. **Create Environment File**
```bash
cd contracts
cp env.example .env
```

### 3. **Update .env File**
```env
PRIVATE_KEY=0x_your_private_key_here
POLYGONSCAN_API_KEY=your_polygonscan_api_key_here
```

### 4. **Get PolygonScan API Key (Optional)**
1. Go to [PolygonScan](https://polygonscan.com/apis)
2. Create account and get API key
3. Add to .env file

## 🚀 Deployment Steps

### 1. **Compile Contracts**
```bash
cd contracts
npx hardhat compile
```

### 2. **Deploy to Mumbai Testnet**
```bash
npx hardhat run scripts/deploy.js --network polygonMumbai
```

### 3. **Deploy to Local Network (Testing)**
```bash
# Terminal 1: Start local blockchain
npx hardhat node

# Terminal 2: Deploy to local network
npx hardhat run scripts/deploy.js --network localhost
```

## 📊 Deployment Output

After successful deployment, you'll see:
```
✅ TournamentTicketNFT deployed to: 0x1234...
🌐 Network: polygonMumbai
🔗 Chain ID: 80001
💾 Deployment info saved to: deployments/polygonMumbai-80001.json
```

## 🔗 Integration Steps

### 1. **Update Backend Environment**
Add to your `backend/.env`:
```env
NFT_CONTRACT_ADDRESS=0x_your_deployed_contract_address
POLYGON_RPC_URL=https://rpc-mumbai.maticvigil.com
PRIVATE_KEY=0x_your_private_key
```

### 2. **Update Frontend**
Add to your `frontend/.env`:
```env
REACT_APP_NFT_CONTRACT_ADDRESS=0x_your_deployed_contract_address
REACT_APP_POLYGON_RPC_URL=https://rpc-mumbai.maticvigil.com
REACT_APP_CHAIN_ID=80001
```

## 🧪 Testing the Deployment

### 1. **Verify on PolygonScan**
- Go to [Mumbai PolygonScan](https://mumbai.polygonscan.com/)
- Search for your contract address
- Verify it's deployed and verified

### 2. **Test NFT Minting**
```bash
npx hardhat run scripts/interact.js --network polygonMumbai
```

## 🎯 Next Steps

1. **Connect Frontend**: Update React app to use real contract
2. **Real NFT Minting**: Replace mock NFT with real blockchain minting
3. **Payment Integration**: Connect Razorpay with NFT minting
4. **Bracket Generator**: Add tournament bracket functionality
5. **Winner Selection**: Implement prize distribution

## 🆘 Troubleshooting

### Common Issues:

1. **"Insufficient funds"**
   - Get more MATIC from faucet
   - Check you're on Mumbai testnet

2. **"Private key not found"**
   - Check .env file exists
   - Verify private key format (starts with 0x)

3. **"Network not found"**
   - Check hardhat.config.js
   - Verify network name spelling

4. **"Contract verification failed"**
   - Wait a few minutes and try again
   - Check PolygonScan API key

## 📞 Support

If you encounter issues:
1. Check the console output for error messages
2. Verify your MetaMask is connected to Mumbai testnet
3. Ensure you have enough MATIC for gas fees
4. Check that your private key is correct

---

**Ready to deploy? Let's make your tournament app blockchain-powered! 🚀**
