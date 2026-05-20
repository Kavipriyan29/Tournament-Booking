// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title TournamentTicketNFT
 * @dev ERC721 NFT contract for tournament tickets
 * @author Tournament Management System
 */
contract TournamentTicketNFT is ERC721, Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    
    Counters.Counter private _tokenIdCounter;
    
    // Struct to store ticket information
    struct TicketInfo {
        uint256 tournamentId;
        address owner;
        uint256 purchasePrice;
        uint256 purchaseTime;
        bool isUsed;
        bool isRefunded;
        string metadataURI;
    }
    
    // Mapping from token ID to ticket information
    mapping(uint256 => TicketInfo) public tickets;
    
    // Mapping from tournament ID to ticket count
    mapping(uint256 => uint256) public tournamentTicketCount;
    
    // Base URI for metadata
    string private _baseTokenURI;
    
    // Events
    event TicketMinted(
        uint256 indexed tokenId,
        uint256 indexed tournamentId,
        address indexed owner,
        uint256 price
    );
    
    event TicketUsed(uint256 indexed tokenId, uint256 indexed tournamentId);
    event TicketRefunded(uint256 indexed tokenId, uint256 indexed tournamentId);
    
    constructor(string memory name, string memory symbol) ERC721(name, symbol) {}
    
    /**
     * @dev Mint a new tournament ticket NFT
     * @param to The address to mint the ticket to
     * @param tournamentId The ID of the tournament
     * @param price The price paid for the ticket
     * @param metadataURI The metadata URI for the ticket
     */
    function mintTicket(
        address to,
        uint256 tournamentId,
        uint256 price,
        string memory metadataURI
    ) external onlyOwner nonReentrant returns (uint256) {
        _tokenIdCounter.increment();
        uint256 tokenId = _tokenIdCounter.current();
        
        _safeMint(to, tokenId);
        
        tickets[tokenId] = TicketInfo({
            tournamentId: tournamentId,
            owner: to,
            purchasePrice: price,
            purchaseTime: block.timestamp,
            isUsed: false,
            isRefunded: false,
            metadataURI: metadataURI
        });
        
        tournamentTicketCount[tournamentId]++;
        
        emit TicketMinted(tokenId, tournamentId, to, price);
        
        return tokenId;
    }
    
    /**
     * @dev Mark a ticket as used
     * @param tokenId The token ID of the ticket
     */
    function useTicket(uint256 tokenId) external onlyOwner {
        require(_exists(tokenId), "Ticket does not exist");
        require(!tickets[tokenId].isUsed, "Ticket already used");
        require(!tickets[tokenId].isRefunded, "Ticket has been refunded");
        
        tickets[tokenId].isUsed = true;
        
        emit TicketUsed(tokenId, tickets[tokenId].tournamentId);
    }
    
    /**
     * @dev Mark a ticket as refunded
     * @param tokenId The token ID of the ticket
     */
    function refundTicket(uint256 tokenId) external onlyOwner {
        require(_exists(tokenId), "Ticket does not exist");
        require(!tickets[tokenId].isRefunded, "Ticket already refunded");
        
        tickets[tokenId].isRefunded = true;
        
        emit TicketRefunded(tokenId, tickets[tokenId].tournamentId);
    }
    
    /**
     * @dev Get ticket information
     * @param tokenId The token ID of the ticket
     */
    function getTicketInfo(uint256 tokenId) external view returns (TicketInfo memory) {
        require(_exists(tokenId), "Ticket does not exist");
        return tickets[tokenId];
    }
    
    /**
     * @dev Get total number of tickets minted
     */
    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter.current();
    }
    
    /**
     * @dev Get number of tickets for a specific tournament
     * @param tournamentId The tournament ID
     */
    function getTournamentTicketCount(uint256 tournamentId) external view returns (uint256) {
        return tournamentTicketCount[tournamentId];
    }
    
    /**
     * @dev Set base URI for metadata
     * @param baseURI The base URI
     */
    function setBaseURI(string memory baseURI) external onlyOwner {
        _baseTokenURI = baseURI;
    }
    
    /**
     * @dev Get base URI
     */
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }
    
    /**
     * @dev Override tokenURI to return custom metadata
     * @param tokenId The token ID
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_exists(tokenId), "URI query for nonexistent token");
        
        string memory baseURI = _baseURI();
        if (bytes(baseURI).length > 0) {
            return string(abi.encodePacked(baseURI, tickets[tokenId].metadataURI));
        }
        
        return tickets[tokenId].metadataURI;
    }
    
    /**
     * @dev Check if a ticket exists
     * @param tokenId The token ID
     */
    function _exists(uint256 tokenId) internal view override returns (bool) {
        return _ownerOf(tokenId) != address(0);
    }
    
    /**
     * @dev Override transfer functions to prevent transfers of used/refunded tickets
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
        
        if (from != address(0) && to != address(0)) {
            require(!tickets[tokenId].isUsed, "Cannot transfer used ticket");
            require(!tickets[tokenId].isRefunded, "Cannot transfer refunded ticket");
        }
    }
}
