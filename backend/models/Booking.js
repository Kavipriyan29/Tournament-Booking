const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tournamentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tournament',
    required: true
  },
  nftTicketId: {
    type: String,
    default: ''
  },
  nftTokenId: {
    type: Number,
    default: null
  },
  nftContractAddress: {
    type: String,
    default: ''
  },
  paymentId: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'cancelled'],
    default: 'pending'
  },
  refundAmount: {
    type: Number,
    default: 0
  },
  refundId: {
    type: String,
    default: ''
  },
  qrCode: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for efficient queries
bookingSchema.index({ userId: 1, tournamentId: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);
