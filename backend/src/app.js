const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const parkingLotRoutes = require('./routes/parkingLot');
const parkingSpaceRoutes = require('./routes/parkingSpace');
const reservationRoutes = require('./routes/reservation');
const userRoutes = require('./routes/user');

app.use('/api/parking-lots', parkingLotRoutes);
app.use('/api/parking-spaces', parkingSpaceRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/users', userRoutes);

app.get('/', (req, res) => {
  res.json({ message: '智能停车辅助系统后端服务运行中' });
});

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_parking';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB连接成功');
    app.listen(PORT, () => {
      console.log(`服务运行在端口 ${PORT}`);
    });
  })
  .catch(err => {
    console.error('MongoDB连接失败:', err);
    process.exit(1);
  });

module.exports = app;