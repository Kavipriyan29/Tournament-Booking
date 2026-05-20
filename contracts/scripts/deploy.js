const hre = require("hardhat");

async function main() {
  console.log("Deploying TournamentTicketNFT contract...");

  // Get the contract factory
  const TournamentTicketNFT = await hre.ethers.getContractFactory("TournamentTicketNFT");

  // Deploy the contract
  const tournamentNFT = await TournamentTicketNFT.deploy(
    "Tournament Tickets", // Name
    "TICKET" // Symbol
  );

  await tournamentNFT.waitForDeployment();

  const contractAddress = await tournamentNFT.getAddress();
  
  console.log("TournamentTicketNFT deployed to:", contractAddress);
  console.log("Network:", hre.network.name);
  
  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress: contractAddress,
    deployer: await tournamentNFT.owner(),
    timestamp: new Date().toISOString()
  };

  console.log("Deployment Info:", JSON.stringify(deploymentInfo, null, 2));
  
  // Verify contract on PolygonScan (if not localhost)
  if (hre.network.name !== "localhost" && hre.network.name !== "hardhat") {
    console.log("Waiting for block confirmations...");
    await tournamentNFT.deploymentTransaction().wait(6);
    
    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: ["Tournament Tickets", "TICKET"],
      });
      console.log("Contract verified on PolygonScan!");
    } catch (error) {
      console.log("Verification failed:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
