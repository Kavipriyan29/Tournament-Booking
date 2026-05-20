const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  captain: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  tournamentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tournament',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'disqualified'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  teamCode: {
    type: String,
    unique: true,
    required: true
  },
  paymentId: {
    type: String,
    default: ''
  },
  amount: {
    type: Number,
    default: 0
  },
  nftTicketId: {
    type: String,
    default: ''
  },
  nftTokenId: {
    type: String,
    default: ''
  },
  nftContractAddress: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Generate unique team code
teamSchema.statics.generateTeamCode = function() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Check if team is complete
teamSchema.methods.isComplete = function() {
  const tournament = this.tournamentId;
  return this.members.length === tournament.teamSize;
};

// Check if user is in team
teamSchema.methods.hasMember = function(userId) {
  return this.members.some(member => member._id.toString() === userId.toString());
};

// Check if user is captain
teamSchema.methods.isCaptain = function(userId) {
  return this.captain._id.toString() === userId.toString();
};

module.exports = mongoose.model('Team', teamSchema);
