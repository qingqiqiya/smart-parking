const express = require('express');
const router = express.Router();
const { ParkingLot, ParkingSpace } = require('../models/MongoModels');

router.get('/', async (req, res) => {
  try {
    const parkingLots = await ParkingLot.find();
    res.json(parkingLots);
  } catch (error) {
    res.status(500).json({ message: '获取停车场列表失败' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findById(req.params.id);
    if (!parkingLot) {
      return res.status(404).json({ message: '停车场不存在' });
    }
    res.json(parkingLot);
  } catch (error) {
    res.status(500).json({ message: '获取停车场信息失败' });
  }
});

router.post('/', async (req, res) => {
  try {
    const parkingLot = new ParkingLot({
      ...req.body,
      availableSpaces: req.body.totalSpaces,
      status: 'active'
    });

    await parkingLot.save();

    const totalSpaces = req.body.totalSpaces || 50;
    const spaces = [];
    for (let i = 1; i <= Math.min(totalSpaces, 20); i++) {
      spaces.push({
        parkingLotId: parkingLot._id,
        spaceNumber: `P${String(i).padStart(3, '0')}`,
        floor: Math.ceil(i / 10),
        type: i <= 2 ? 'disabled' : (i <= 5 ? 'electric' : 'normal'),
        status: Math.random() > 0.3 ? 'available' : 'occupied',
        coordinates: { x: (i - 1) % 10, y: Math.floor((i - 1) / 10) }
      });
    }

    if (spaces.length > 0) {
      await ParkingSpace.insertMany(spaces);
    }

    res.status(201).json(parkingLot);
  } catch (error) {
    res.status(500).json({ message: '添加停车场失败' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!parkingLot) {
      return res.status(404).json({ message: '停车场不存在' });
    }

    res.json(parkingLot);
  } catch (error) {
    res.status(500).json({ message: '更新停车场失败' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findByIdAndDelete(req.params.id);
    if (!parkingLot) {
      return res.status(404).json({ message: '停车场不存在' });
    }

    await ParkingSpace.deleteMany({ parkingLotId: req.params.id });

    res.json({ message: '停车场已删除' });
  } catch (error) {
    res.status(500).json({ message: '删除停车场失败' });
  }
});

router.get('/:id/spaces', async (req, res) => {
  try {
    const spaces = await ParkingSpace.find({ parkingLotId: req.params.id });
    res.json(spaces);
  } catch (error) {
    res.status(500).json({ message: '获取车位列表失败' });
  }
});

module.exports = router;