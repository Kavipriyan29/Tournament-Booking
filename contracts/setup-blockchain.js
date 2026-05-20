#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupBlockchain() {
  console.log('🚀 Tournament Management App - Blockchain Setup');
  console.log('================================================\n');

  // Check if .env already exists
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const overwrite = await question('⚠️  .env file already exists. Overwrite? (y/N): ');
    if (overwrite.toLowerCase() !== 'y') {
      console.log('❌ Setup cancelled.');
      rl.close();
      return;
    }
  }

  console.log('📋 Please provide the following information:\n');

  // Get private key
  console.log('🔑 Private Key Setup:');
  console.log('1. Open MetaMask');
  console.log('2. Click account name → Account Details');
  console.log('3. Click "Export Private Key"');
  console.log('4. Enter your password and copy the key\n');
  
  const privateKey = await question('Enter your private key (starts with 0x): ');
  
  if (!privateKey.startsWith('0x') || privateKey.length !== 66) {
    console.log('❌ Invalid private key format. Please try again.');
    rl.close();
    return;
  }

  // Get PolygonScan API key (optional)
  console.log('\n🔍 PolygonScan API Key (Optional):');
  console.log('1. Go to https://polygonscan.com/apis');
  console.log('2. Create account and get API key');
  console.log('3. This is used for contract verification\n');
  
  const polygonscanKey = await question('Enter PolygonScan API key (or press Enter to skip): ');

  // Create .env content
  const envContent = `# Tournament Management App - Blockchain Configuration
# Generated on ${new Date().toISOString()}

# Private key of the account that will deploy the contracts
PRIVATE_KEY=${privateKey}

# PolygonScan API key for contract verification
POLYGONSCAN_API_KEY=${polygonscanKey || 'your_polygonscan_api_key_here'}

# Network RPC URLs
POLYGON_MUMBAI_RPC=https://rpc-mumbai.maticvigil.com
POLYGON_MAINNET_RPC=https://polygon-rpc.com
`;

  // Write .env file
  try {
    fs.writeFileSync(envPath, envContent);
    console.log('\n✅ .env file created successfully!');
  } catch (error) {
    console.log('❌ Error creating .env file:', error.message);
    rl.close();
    return;
  }

  // Create deployments directory
  const deploymentsDir = path.join(__dirname, 'deployments');
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
    console.log('📁 Created deployments directory');
  }

  console.log('\n🎯 Next Steps:');
  console.log('1. Get testnet MATIC from: https://faucet.polygon.technology/');
  console.log('2. Add Mumbai testnet to MetaMask:');
  console.log('   - Network Name: Polygon Mumbai');
  console.log('   - RPC URL: https://rpc-mumbai.maticvigil.com');
  console.log('   - Chain ID: 80001');
  console.log('   - Currency: MATIC');
  console.log('   - Explorer: https://mumbai.polygonscan.com');
  console.log('3. Deploy contracts: npx hardhat run scripts/deploy.js --network polygonMumbai');
  console.log('4. Follow the integration steps in BLOCKCHAIN_SETUP.md');

  console.log('\n🎉 Blockchain setup completed!');
  rl.close();
}

// Handle Ctrl+C
rl.on('SIGINT', () => {
  console.log('\n❌ Setup cancelled.');
  rl.close();
});

setupBlockchain().catch(console.error);
