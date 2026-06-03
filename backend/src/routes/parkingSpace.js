const express = require('express');
const router = express.Router();
const { ParkingSpace, ParkingLot } = require('../models/MongoModels');

router.get('/', async (req, res) => {
  try {
    const { parkingLotId } = req.query;
    const filter = parkingLotId ? { parkingLotId } : {};
    const spaces = await ParkingSpace.find(filter).populate('parkingLotId');
    res.json(spaces);
  } catch (error) {
    res.status(500).json({ message: '获取车位列表失败' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const space = await ParkingSpace.findById(req.params.id).populate('parkingLotId');
    if (!space) {
      return res.status(404).json({ message: '车位不存在' });
    }
    res.json(space);
  } catch (error) {
    res.status(500).json({ message: '获取车位信息失败' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const space = await ParkingSpace.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!space) {
      return res.status(404).json({ message: '车位不存在' });
    }

    if (req.body.status === 'available') {
      await ParkingLot.findByIdAndUpdate(space.parkingLotId, { $inc: { availableSpaces: 1 } });
    } else if (req.body.status === 'occupied' || req.body.status === 'reserved') {
      await ParkingLot.findByIdAndUpdate(space.parkingLotId, { $inc: { availableSpaces: -1 } });
    }

    res.json(space);
  } catch (error) {
    res.status(500).json({ message: '更新车位失败' });
  }
});

module.exports = router;