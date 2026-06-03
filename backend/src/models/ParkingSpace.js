const mongoose = require('mongoose');

const parkingSpaceSchema = new mongoose.Schema({
  parkingLotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ParkingLot',
    required: true
  },
  spaceNumber: {
    type: String,
    required: true
  },
  floor: {
    type: Number,
    default: 1
  },
  type: {
    type: String,
    enum: ['normal', 'disabled', 'electric', 'vip'],
    default: 'normal'
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved', 'maintenance'],
    default: 'available'
  },
  coordinates: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ParkingSpace', parkingSpaceSchema);