const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    required: true
  },
  entryFee: {
    type: Number,
    required: true,
    min: 0
  },
  maxParticipants: {
    type: Number,
    required: true,
    min: 1
  },
  currentParticipants: {
    type: Number,
    default: 0
  },
  teamSize: {
    type: Number,
    default: 1,
    min: 1
  },
  maxTeams: {
    type: Number,
    default: 0
  },
  currentTeams: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'pending'
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },
  rejectionReason: {
    type: String
  },
  prizePool: {
    type: Number,
    default: 0
  },
  manualPrizePool: {
    type: Number,
    default: 0
  },
  useManualPrizePool: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  teams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  winner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  winningTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  }
}, {
  timestamps: true
});

// Calculate prize pool before saving
tournamentSchema.pre('save', function(next) {
  if (this.useManualPrizePool) {
    // Use manual prize pool if set
    this.prizePool = this.manualPrizePool;
  } else {
    // Calculate prize pool based on entry fees and participants
    if (this.teamSize > 1) {
      // For team tournaments, calculate based on teams
      this.prizePool = this.entryFee * this.currentTeams;
    } else {
      // For individual tournaments, calculate based on participants
      this.prizePool = this.entryFee * this.currentParticipants;
    }
  }
  next();
});

// Check if tournament is team-based
tournamentSchema.methods.isTeamTournament = function() {
  return this.teamSize > 1;
};

// Get available slots
tournamentSchema.methods.getAvailableSlots = function() {
  if (this.isTeamTournament()) {
    return this.maxTeams - this.currentTeams;
  } else {
    return this.maxParticipants - this.currentParticipants;
  }
};

// Check if tournament is full
tournamentSchema.methods.isFull = function() {
  return this.getAvailableSlots() <= 0;
};

module.exports = mongoose.model('Tournament', tournamentSchema);
