const mongoose = require('mongoose');
require('dotenv').config();

const { ParkingLot, ParkingSpace } = require('./models/MongoModels');

const initialParkingLots = [
  {
    name: '中央商务区停车场',
    address: '北京市朝阳区建国门外大街1号',
    totalSpaces: 200,
    hourlyRate: 15,
    dailyRate: 120,
    coordinates: { latitude: 39.9042, longitude: 116.4074 },
    status: 'active',
    features: ['室内', '24小时', '充电桩']
  },
  {
    name: '购物中心地下停车场',
    address: '北京市海淀区中关村大街15号',
    totalSpaces: 300,
    hourlyRate: 12,
    dailyRate: 100,
    coordinates: { latitude: 39.9842, longitude: 116.3074 },
    status: 'active',
    features: ['地下', '商场优惠', '洗车服务']
  },
  {
    name: '科技园停车场',
    address: '北京市海淀区上地十街10号',
    totalSpaces: 150,
    hourlyRate: 10,
    dailyRate: 80,
    coordinates: { latitude: 40.0042, longitude: 116.2874 },
    status: 'active',
    features: ['露天', '新能源车位', '免费2小时']
  }
];

async function initDatabase() {
  try {
    const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_parking';

    console.log('正在连接 MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB 连接成功');

    console.log('正在清空现有数据...');
    await ParkingLot.deleteMany({});
    await ParkingSpace.deleteMany({});

    console.log('正在初始化停车场数据...');

    for (const lotData of initialParkingLots) {
      const parkingLot = new ParkingLot({
        ...lotData,
        availableSpaces: lotData.totalSpaces
      });

      await parkingLot.save();
      console.log(`停车场 "${lotData.name}" 已创建`);

      const spaces = [];
      for (let i = 1; i <= Math.min(lotData.totalSpaces, 20); i++) {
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
        console.log(`  - 已创建 ${spaces.length} 个车位`);
      }
    }

    console.log('\n数据库初始化完成！');
    console.log(`共创建 ${initialParkingLots.length} 个停车场`);

    process.exit(0);
  } catch (error) {
    console.error('初始化失败:', error);
    process.exit(1);
  }
}

initDatabase();