const mongoose = require('mongoose');

const parkingLotSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  totalSpaces: { type: Number, required: true },
  availableSpaces: { type: Number, default: 0 },
  hourlyRate: { type: Number, required: true },
  dailyRate: { type: Number, required: true },
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  features: [String],
  createdAt: { type: Date, default: Date.now }
});

const parkingSpaceSchema = new mongoose.Schema({
  parkingLotId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingLot', required: true },
  spaceNumber: { type: String, required: true },
  floor: { type: Number, default: 1 },
  type: { type: String, enum: ['normal', 'electric', 'disabled'], default: 'normal' },
  status: { type: String, enum: ['available', 'occupied', 'reserved'], default: 'available' },
  coordinates: { x: Number, y: Number },
  createdAt: { type: Date, default: Date.now }
});

const reservationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parkingLotId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingLot', required: true },
  parkingSpaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSpace', required: true },
  plateNumber: { type: String, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  totalAmount: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, unique: true },
  password: { type: String, required: true },
  phone: { type: String, unique: true },
  plateNumbers: [String],
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

const ParkingLot = mongoose.model('ParkingLot', parkingLotSchema);
const ParkingSpace = mongoose.model('ParkingSpace', parkingSpaceSchema);
const Reservation = mongoose.model('Reservation', reservationSchema);
const User = mongoose.model('User', userSchema);

module.exports = {
  ParkingLot,
  ParkingSpace,
  Reservation,
  User
};