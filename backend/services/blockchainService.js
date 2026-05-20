const { ethers } = require('ethers');
require('dotenv').config();

class BlockchainService {
  constructor() {
    this.provider = null;
    this.wallet = null;
    this.contractAddress = process.env.NFT_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';
    this.contract = null;
    
    // Only initialize if we have valid configuration
    if (this.isConfigured()) {
      this.provider = new ethers.JsonRpcProvider(process.env.POLYGON_RPC_URL || 'https://rpc-mumbai.maticvigil.com');
      this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
    
      // Contract ABI for TournamentTicketNFT
      this.contractABI = [
        "function mintTicket(address to, uint256 tournamentId, uint256 price, string memory metadataURI) external returns (uint256)",
        "function getTicketInfo(uint256 tokenId) external view returns (tuple(uint256 tournamentId, address owner, uint256 purchasePrice, uint256 purchaseTime, bool isUsed, bool isRefunded, string metadataURI))",
        "function tokenURI(uint256 tokenId) external view returns (string)",
        "function useTicket(uint256 tokenId) external",
        "function refundTicket(uint256 tokenId) external",
        "function totalSupply() external view returns (uint256)",
        "function getTournamentTicketCount(uint256 tournamentId) external view returns (uint256)",
        "function owner() external view returns (address)",
        "event TicketMinted(uint256 indexed tokenId, uint256 indexed tournamentId, address indexed owner, uint256 price)",
        "event TicketUsed(uint256 indexed tokenId, uint256 indexed tournamentId)",
        "event TicketRefunded(uint256 indexed tokenId, uint256 indexed tournamentId)"
      ];
      
      this.contract = new ethers.Contract(
        this.contractAddress,
        this.contractABI,
        this.wallet
      );
    }
  }

  async mintTeamTicket(teamId, tournamentId, teamName, teamCode, captainAddress, entryFee) {
    try {
      if (!this.isConfigured()) {
        return {
          success: false,
          error: 'Blockchain service not configured'
        };
      }

      // Create metadata URI for the team ticket
      const metadataURI = this.generateTeamMetadataURI(teamId, tournamentId, teamName, teamCode);
      
      const tx = await this.contract.mintTicket(
        captainAddress, // Mint to team captain
        tournamentId,
        entryFee,
        metadataURI
      );
      
      await tx.wait();
      
      // Get the token ID from the event
      const receipt = await this.provider.getTransactionReceipt(tx.hash);
      const event = this.contract.interface.parseLog(receipt.logs[0]);
      const tokenId = event.args.tokenId.toString();
      
      return {
        success: true,
        tokenId: tokenId,
        transactionHash: tx.hash,
        metadataURI: metadataURI
      };
    } catch (error) {
      console.error('Team NFT minting failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async mintIndividualTicket(userAddress, tournamentId, entryFee) {
    try {
      if (!this.isConfigured()) {
        return {
          success: false,
          error: 'Blockchain service not configured'
        };
      }

      // Create metadata URI for individual ticket
      const metadataURI = this.generateIndividualMetadataURI(userAddress, tournamentId);
      
      const tx = await this.contract.mintTicket(
        userAddress,
        tournamentId,
        entryFee,
        metadataURI
      );
      
      await tx.wait();
      
      // Get the token ID from the event
      const receipt = await this.provider.getTransactionReceipt(tx.hash);
      const event = this.contract.interface.parseLog(receipt.logs[0]);
      const tokenId = event.args.tokenId.toString();
      
      return {
        success: true,
        tokenId: tokenId,
        transactionHash: tx.hash,
        metadataURI: metadataURI
      };
    } catch (error) {
      console.error('Individual NFT minting failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getTokenInfo(tokenId) {
    try {
      if (!this.isConfigured()) {
        return null;
      }

      const ticketInfo = await this.contract.getTicketInfo(tokenId);
      const tokenURI = await this.contract.tokenURI(tokenId);
      
      return {
        tournamentId: ticketInfo.tournamentId.toString(),
        owner: ticketInfo.owner,
        purchasePrice: ticketInfo.purchasePrice.toString(),
        purchaseTime: new Date(parseInt(ticketInfo.purchaseTime) * 1000).toISOString(),
        isUsed: ticketInfo.isUsed,
        isRefunded: ticketInfo.isRefunded,
        metadataURI: ticketInfo.metadataURI,
        tokenURI: tokenURI
      };
    } catch (error) {
      console.error('Failed to get token info:', error);
      return null;
    }
  }

  async useTicket(tokenId) {
    try {
      if (!this.isConfigured()) {
        return {
          success: false,
          error: 'Blockchain service not configured'
        };
      }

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
      if (!this.isConfigured()) {
        return {
          success: false,
          error: 'Blockchain service not configured'
        };
      }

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

  generateTeamMetadataURI(teamId, tournamentId, teamName, teamCode) {
    const metadata = {
      name: `Team Ticket - ${teamName}`,
      description: `NFT ticket for team ${teamName} (${teamCode}) participating in tournament ${tournamentId}`,
      image: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(JSON.stringify({
        type: 'team_ticket',
        teamId: teamId,
        teamCode: teamCode,
        tournamentId: tournamentId,
        timestamp: new Date().toISOString()
      }))}`,
      attributes: [
        {
          trait_type: "Ticket Type",
          value: "Team Ticket"
        },
        {
          trait_type: "Team Name",
          value: teamName
        },
        {
          trait_type: "Team Code",
          value: teamCode
        },
        {
          trait_type: "Tournament ID",
          value: tournamentId.toString()
        },
        {
          trait_type: "Mint Date",
          value: new Date().toISOString()
        }
      ]
    };

    // In a real implementation, you would upload this to IPFS
    // For now, we'll return a data URI
    return `data:application/json;base64,${Buffer.from(JSON.stringify(metadata)).toString('base64')}`;
  }

  generateIndividualMetadataURI(userAddress, tournamentId) {
    const metadata = {
      name: `Individual Tournament Ticket`,
      description: `NFT ticket for individual participation in tournament ${tournamentId}`,
      image: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(JSON.stringify({
        type: 'individual_ticket',
        userAddress: userAddress,
        tournamentId: tournamentId,
        timestamp: new Date().toISOString()
      }))}`,
      attributes: [
        {
          trait_type: "Ticket Type",
          value: "Individual Ticket"
        },
        {
          trait_type: "User Address",
          value: userAddress
        },
        {
          trait_type: "Tournament ID",
          value: tournamentId.toString()
        },
        {
          trait_type: "Mint Date",
          value: new Date().toISOString()
        }
      ]
    };

    return `data:application/json;base64,${Buffer.from(JSON.stringify(metadata)).toString('base64')}`;
  }

  async getTotalSupply() {
    try {
      if (!this.isConfigured()) {
        return '0';
      }

      const supply = await this.contract.totalSupply();
      return supply.toString();
    } catch (error) {
      console.error('Failed to get total supply:', error);
      return '0';
    }
  }

  async getTournamentTicketCount(tournamentId) {
    try {
      if (!this.isConfigured()) {
        return '0';
      }

      const count = await this.contract.getTournamentTicketCount(tournamentId);
      return count.toString();
    } catch (error) {
      console.error('Failed to get tournament ticket count:', error);
      return '0';
    }
  }

  // Check if blockchain service is properly configured
  isConfigured() {
    return this.contractAddress !== '0x0000000000000000000000000000000000000000' && 
           process.env.PRIVATE_KEY && 
           process.env.PRIVATE_KEY !== '0x0000000000000000000000000000000000000000000000000000000000000000' &&
           process.env.PRIVATE_KEY.length === 66; // Valid private key length
  }
}

module.exports = new BlockchainService();
