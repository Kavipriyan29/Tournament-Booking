const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🧪 Testing Tournament NFT Contract...\n");

  // Try to load deployment info
  const network = await hre.ethers.provider.getNetwork();
  const networkName = network.name === "unknown" ? "localhost" : network.name;
  const chainId = network.chainId.toString();
  
  const deploymentFile = path.join(__dirname, "../deployments", `${networkName}-${chainId}.json`);
  
  let contractAddress;
  
  if (fs.existsSync(deploymentFile)) {
    const deploymentInfo = JSON.parse(fs.readFileSync(deploymentFile, 'utf8'));
    contractAddress = deploymentInfo.contractAddress;
    console.log("📋 Using deployment info from:", deploymentFile);
  } else {
    // Fallback to manual address
    contractAddress = process.env.CONTRACT_ADDRESS || "0x1234567890123456789012345678901234567890";
    console.log("⚠️  No deployment file found. Using address:", contractAddress);
    console.log("   Set CONTRACT_ADDRESS environment variable or deploy first.");
  }
  
  const [deployer, user1, user2] = await hre.ethers.getSigners();
  
  console.log("🌐 Network:", networkName);
  console.log("🔗 Chain ID:", chainId);
  console.log("📦 Contract Address:", contractAddress);
  console.log("👤 Deployer:", deployer.address);
  console.log("👤 User1:", user1.address);
  console.log("👤 User2:", user2.address);

  // Get contract instance
  const TournamentTicketNFT = await hre.ethers.getContractFactory("TournamentTicketNFT");
  const nft = TournamentTicketNFT.attach(contractAddress);

  try {
    // Test contract info
    console.log("\n📊 Contract Information:");
    const name = await nft.name();
    const symbol = await nft.symbol();
    const owner = await nft.owner();
    console.log("Name:", name);
    console.log("Symbol:", symbol);
    console.log("Owner:", owner);

    // Test minting
    console.log("\n🎫 Testing NFT minting...");
    
    const tournamentId = 1;
    const userAddress = user1.address;
    
    const mintTx = await nft.mintTicket(userAddress, tournamentId);
    console.log("⏳ Minting transaction sent:", mintTx.hash);
    await mintTx.wait();
    
    console.log("✅ NFT minted successfully!");
    
    // Get token ID
    const tokenId = await nft.getTokenId(tournamentId, userAddress);
    console.log("🎫 Token ID:", tokenId.toString());
    
    // Check token URI
    const tokenURI = await nft.tokenURI(tokenId);
    console.log("🔗 Token URI:", tokenURI);
    
    // Check if ticket is used
    const isUsed = await nft.isTicketUsed(tokenId);
    console.log("🎯 Ticket used:", isUsed);
    
    // Test using ticket
    console.log("\n🎯 Testing ticket usage...");
    const useTx = await nft.useTicket(tokenId);
    console.log("⏳ Usage transaction sent:", useTx.hash);
    await useTx.wait();
    
    const isUsedAfter = await nft.isTicketUsed(tokenId);
    console.log("✅ Ticket used after:", isUsedAfter);
    
    // Test refund
    console.log("\n💰 Testing refund...");
    const refundTx = await nft.refundTicket(tokenId);
    console.log("⏳ Refund transaction sent:", refundTx.hash);
    await refundTx.wait();
    
    const isRefunded = await nft.isTicketRefunded(tokenId);
    console.log("✅ Ticket refunded:", isRefunded);

    // Test multiple minting
    console.log("\n🎫 Testing multiple minting...");
    const tournamentId2 = 2;
    const mintTx2 = await nft.mintTicket(user2.address, tournamentId2);
    await mintTx2.wait();
    
    const tokenId2 = await nft.getTokenId(tournamentId2, user2.address);
    console.log("✅ Second NFT minted with Token ID:", tokenId2.toString());

    // Get total supply
    const totalSupply = await nft.totalSupply();
    console.log("📊 Total NFTs minted:", totalSupply.toString());

    console.log("\n🎉 All tests completed successfully!");
    
  } catch (error) {
    console.error("❌ Test failed:", error.message);
    
    if (error.message.includes("insufficient funds")) {
      console.log("💡 Tip: Make sure you have enough MATIC for gas fees");
    } else if (error.message.includes("nonce")) {
      console.log("💡 Tip: Try again in a few seconds");
    } else if (error.message.includes("revert")) {
      console.log("💡 Tip: Check if the contract is deployed correctly");
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });