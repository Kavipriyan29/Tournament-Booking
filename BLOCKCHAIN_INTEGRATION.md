# 🔗 Blockchain Integration Guide

## 📋 Overview

This guide will help you integrate the deployed NFT smart contracts with your Tournament Management App backend and frontend.

## 🎯 Integration Steps

### 1. **Backend Integration**

#### Install Required Dependencies
```bash
cd backend
npm install ethers dotenv
```

#### Update Backend Environment
Add to your `backend/.env`:
```env
# Blockchain Configuration
NFT_CONTRACT_ADDRESS=0x_your_deployed_contract_address
POLYGON_RPC_URL=https://rpc-mumbai.maticvigil.com
PRIVATE_KEY=0x_your_private_key
CHAIN_ID=80001
```

#### Create Blockchain Service
Create `backend/services/blockchainService.js`:

```javascript
const { ethers } = require('ethers');
require('dotenv').config();

class BlockchainService {
  constructor() {
    this.provider = new ethers.providers.JsonRpcProvider(process.env.POLYGON_RPC_URL);
    this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
    this.contractAddress = process.env.NFT_CONTRACT_ADDRESS;
    
    // Contract ABI (you'll need to add this)
    this.contractABI = [
      // Add your contract ABI here
    ];
    
    this.contract = new ethers.Contract(
      this.contractAddress,
      this.contractABI,
      this.wallet
    );
  }

  async mintNFT(userAddress, tournamentId) {
    try {
      const tx = await this.contract.mintTicket(userAddress, tournamentId);
      await tx.wait();
      
      const tokenId = await this.contract.getTokenId(tournamentId, userAddress);
      
      return {
        success: true,
        tokenId: tokenId.toString(),
        transactionHash: tx.hash
      };
    } catch (error) {
      console.error('NFT minting failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getTokenInfo(tokenId) {
    try {
      const tokenURI = await this.contract.tokenURI(tokenId);
      const isUsed = await this.contract.isTicketUsed(tokenId);
      const isRefunded = await this.contract.isTicketRefunded(tokenId);
      
      return {
        tokenURI,
        isUsed,
        isRefunded
      };
    } catch (error) {
      console.error('Failed to get token info:', error);
      return null;
    }
  }

  async useTicket(tokenId) {
    try {
      const tx = await this.contract.useTicket(tokenId);
      await tx.wait();
      
      return {
        success: true,
        transactionHash: tx.hash
      };
    } catch (error) {
      console.error('Failed to use ticket:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async refundTicket(tokenId) {
    try {
      const tx = await this.contract.refundTicket(tokenId);
      await tx.wait();
      
      return {
        success: true,
        transactionHash: tx.hash
      };
    } catch (error) {
      console.error('Failed to refund ticket:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new BlockchainService();
```

#### Update Booking Route
Update `backend/routes/bookings.js`:

```javascript
const blockchainService = require('../services/blockchainService');

// In your POST /bookings route, after payment verification:
router.post('/', auth, async (req, res) => {
  try {
    // ... existing payment verification code ...

    // Mint NFT after successful payment
    const nftResult = await blockchainService.mintNFT(
      req.user._id.toString(), // or user's wallet address
      tournamentId
    );

    if (!nftResult.success) {
      return res.status(500).json({ 
        message: 'Payment successful but NFT minting failed',
        error: nftResult.error 
      });
    }

    // Create booking with NFT info
    const booking = new Booking({
      userId: req.user._id,
      tournamentId: tournamentId,
      nftTicketId: nftResult.tokenId,
      nftTokenId: nftResult.tokenId,
      nftContractAddress: process.env.NFT_CONTRACT_ADDRESS,
      paymentId: paymentId,
      amount: amount,
      paid: true,
      status: 'confirmed'
    });

    await booking.save();

    res.json({
      message: 'Booking successful and NFT minted!',
      booking: booking,
      nftInfo: {
        tokenId: nftResult.tokenId,
        transactionHash: nftResult.transactionHash
      }
    });

  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});
```

### 2. **Frontend Integration**

#### Install Required Dependencies
```bash
cd frontend
npm install ethers
```

#### Update Frontend Environment
Add to your `frontend/.env`:
```env
REACT_APP_NFT_CONTRACT_ADDRESS=0x_your_deployed_contract_address
REACT_APP_POLYGON_RPC_URL=https://rpc-mumbai.maticvigil.com
REACT_APP_CHAIN_ID=80001
REACT_APP_POLYGONSCAN_URL=https://mumbai.polygonscan.com
```

#### Create Blockchain Context
Create `frontend/src/contexts/BlockchainContext.js`:

```javascript
import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';

const BlockchainContext = createContext();

export const useBlockchain = () => {
  const context = useContext(BlockchainContext);
  if (!context) {
    throw new Error('useBlockchain must be used within a BlockchainProvider');
  }
  return context;
};

export const BlockchainProvider = ({ children }) => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  const connectWallet = async () => {
    try {
      if (window.ethereum) {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        const signer = provider.getSigner();
        const account = await signer.getAddress();

        setProvider(provider);
        setSigner(signer);
        setAccount(account);
        setIsConnected(true);

        // Initialize contract
        const contractABI = [
          // Add your contract ABI here
        ];
        
        const contract = new ethers.Contract(
          process.env.REACT_APP_NFT_CONTRACT_ADDRESS,
          contractABI,
          signer
        );
        
        setContract(contract);

        return { success: true, account };
      } else {
        return { success: false, error: 'MetaMask not installed' };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getTokenInfo = async (tokenId) => {
    if (!contract) return null;
    
    try {
      const tokenURI = await contract.tokenURI(tokenId);
      const isUsed = await contract.isTicketUsed(tokenId);
      const isRefunded = await contract.isTicketRefunded(tokenId);
      
      return { tokenURI, isUsed, isRefunded };
    } catch (error) {
      console.error('Failed to get token info:', error);
      return null;
    }
  };

  const value = {
    provider,
    signer,
    account,
    contract,
    isConnected,
    connectWallet,
    getTokenInfo
  };

  return (
    <BlockchainContext.Provider value={value}>
      {children}
    </BlockchainContext.Provider>
  );
};
```

#### Update App.js
```javascript
import { BlockchainProvider } from './contexts/BlockchainContext';

function App() {
  return (
    <BlockchainProvider>
      <AuthProvider>
        <Router>
          {/* Your existing routes */}
        </Router>
      </AuthProvider>
    </BlockchainProvider>
  );
}
```

#### Update BookingConfirmation Component
```javascript
import { useBlockchain } from '../contexts/BlockchainContext';

const BookingConfirmation = () => {
  const { getTokenInfo, isConnected } = useBlockchain();
  const [nftInfo, setNftInfo] = useState(null);

  useEffect(() => {
    if (booking?.nftTokenId && isConnected) {
      getTokenInfo(booking.nftTokenId).then(setNftInfo);
    }
  }, [booking, isConnected]);

  return (
    <div>
      {/* Your existing booking confirmation UI */}
      
      {nftInfo && (
        <div className="nft-ticket">
          <h3>🎫 Your NFT Ticket</h3>
          <p><strong>Token ID:</strong> {booking.nftTokenId}</p>
          <p><strong>Status:</strong> {nftInfo.isUsed ? 'Used' : 'Active'}</p>
          <p><strong>Refunded:</strong> {nftInfo.isRefunded ? 'Yes' : 'No'}</p>
          <a 
            href={`${process.env.REACT_APP_POLYGONSCAN_URL}/token/${process.env.REACT_APP_NFT_CONTRACT_ADDRESS}?a=${booking.nftTokenId}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on PolygonScan
          </a>
        </div>
      )}
    </div>
  );
};
```

## 🧪 Testing the Integration

### 1. **Test NFT Minting**
```bash
# Deploy and test locally
cd contracts
npm run deploy:local
npm run interact:local
```

### 2. **Test Backend Integration**
```bash
# Start backend
cd backend
npm run dev

# Test booking with NFT minting
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"tournamentId": "TOURNAMENT_ID", "amount": 100}'
```

### 3. **Test Frontend Integration**
```bash
# Start frontend
cd frontend
npm start

# Connect MetaMask and test booking flow
```

## 🎯 Next Steps

1. **Deploy to Mumbai Testnet**
2. **Test Real NFT Minting**
3. **Add Bracket Generator**
4. **Implement Winner Selection**
5. **Add Blockchain Transparency Features**

## 🆘 Troubleshooting

### Common Issues:

1. **"Contract not deployed"**
   - Check contract address in .env
   - Verify deployment was successful

2. **"Insufficient funds"**
   - Get more MATIC from faucet
   - Check gas price settings

3. **"MetaMask not connected"**
   - Install MetaMask extension
   - Connect to Mumbai testnet

4. **"Transaction failed"**
   - Check network congestion
   - Increase gas limit

---

**Ready to integrate? Let's make your app blockchain-powered! 🚀**
