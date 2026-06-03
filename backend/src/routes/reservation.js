const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { Reservation, ParkingSpace, ParkingLot, User } = require('../models/MongoModels');

router.get('/', async (req, res) => {
  try {
    const { userId, status } = req.query;
    const filter = {};
    
    if (userId && userId !== 'undefined' && userId !== 'null') {
      filter.userId = new mongoose.Types.ObjectId(userId);
    }
    if (status) {
      filter.status = status;
    }

    const reservations = await Reservation.find(filter)
      .populate('userId', 'username phone')
      .populate('parkingLotId', 'name address')
      .populate('parkingSpaceId', 'spaceNumber');

    res.json(reservations);
  } catch (error) {
    console.error('获取预约列表失败:', error);
    res.status(500).json({ message: '获取预约列表失败' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('userId', 'username phone')
      .populate('parkingLotId', 'name address')
      .populate('parkingSpaceId', 'spaceNumber');

    if (!reservation) {
      return res.status(404).json({ message: '预约不存在' });
    }
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: '获取预约信息失败' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { parkingSpaceId, userId, plateNumber, startTime, endTime } = req.body;

    const space = await ParkingSpace.findById(parkingSpaceId);
    if (!space) {
      return res.status(404).json({ message: '车位不存在' });
    }

    if (space.status !== 'available') {
      return res.status(400).json({ message: '车位不可用' });
    }

    const parkingLot = await ParkingLot.findById(space.parkingLotId);
    const duration = (new Date(endTime) - new Date(startTime)) / (1000 * 60 * 60);
    const totalAmount = Math.round(duration * parkingLot.hourlyRate * 100) / 100;

    const reservation = new Reservation({
      userId,
      parkingLotId: space.parkingLotId,
      parkingSpaceId,
      plateNumber,
      startTime,
      endTime,
      totalAmount,
      status: 'confirmed'
    });

    await reservation.save();

    space.status = 'reserved';
    await space.save();

    await ParkingLot.findByIdAndUpdate(space.parkingLotId, { $inc: { availableSpaces: -1 } });

    res.status(201).json(reservation);
  } catch (error) {
    console.error('创建预约失败:', error);
    res.status(500).json({ message: '创建预约失败' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: '预约不存在' });
    }

    const oldStatus = reservation.status;
    const newStatus = req.body.status;

    Object.assign(reservation, req.body);
    await reservation.save();

    if (oldStatus === 'confirmed' && (newStatus === 'cancelled' || newStatus === 'completed')) {
      await ParkingSpace.findByIdAndUpdate(reservation.parkingSpaceId, { status: 'available' });
      await ParkingLot.findByIdAndUpdate(reservation.parkingLotId, { $inc: { availableSpaces: 1 } });
    }

    const updatedReservation = await Reservation.findById(req.params.id)
      .populate('userId', 'username phone')
      .populate('parkingLotId', 'name address')
      .populate('parkingSpaceId', 'spaceNumber');

    res.json(updatedReservation);
  } catch (error) {
    res.status(500).json({ message: '更新预约失败' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: '预约不存在' });
    }

    if (reservation.status === 'confirmed') {
      await ParkingSpace.findByIdAndUpdate(reservation.parkingSpaceId, { status: 'available' });
      await ParkingLot.findByIdAndUpdate(reservation.parkingLotId, { $inc: { availableSpaces: 1 } });
    }

    await Reservation.findByIdAndDelete(req.params.id);
    res.json({ message: '预约已取消' });
  } catch (error) {
    res.status(500).json({ message: '取消预约失败' });
  }
});

module.exports = router;