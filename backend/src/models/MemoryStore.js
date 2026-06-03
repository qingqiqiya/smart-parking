let parkingLots = [
  {
    _id: '1',
    name: '中央商务区停车场',
    address: '北京市朝阳区建国门外大街1号',
    totalSpaces: 200,
    availableSpaces: 45,
    hourlyRate: 15,
    dailyRate: 120,
    coordinates: { latitude: 39.9042, longitude: 116.4074 },
    status: 'active',
    features: ['室内', '24小时', '充电桩'],
    createdAt: new Date()
  },
  {
    _id: '2',
    name: '购物中心地下停车场',
    address: '北京市海淀区中关村大街15号',
    totalSpaces: 300,
    availableSpaces: 89,
    hourlyRate: 12,
    dailyRate: 100,
    coordinates: { latitude: 39.9842, longitude: 116.3074 },
    status: 'active',
    features: ['地下', '商场优惠', '洗车服务'],
    createdAt: new Date()
  },
  {
    _id: '3',
    name: '科技园停车场',
    address: '北京市海淀区上地十街10号',
    totalSpaces: 150,
    availableSpaces: 23,
    hourlyRate: 10,
    dailyRate: 80,
    coordinates: { latitude: 40.0042, longitude: 116.2874 },
    status: 'active',
    features: ['露天', '新能源车位', '免费2小时'],
    createdAt: new Date()
  }
];

let parkingSpaces = [];
let reservations = [];
let users = [];

parkingLots.forEach(lot => {
  for (let i = 1; i <= Math.min(lot.totalSpaces, 20); i++) {
    parkingSpaces.push({
      _id: `${lot._id}-${i}`,
      parkingLotId: lot._id,
      spaceNumber: `P${String(i).padStart(3, '0')}`,
      floor: Math.ceil(i / 10),
      type: i <= 2 ? 'disabled' : (i <= 5 ? 'electric' : 'normal'),
      status: Math.random() > 0.3 ? 'available' : 'occupied',
      coordinates: { x: (i - 1) % 10, y: Math.floor((i - 1) / 10) },
      createdAt: new Date()
    });
  }
  lot.availableSpaces = parkingSpaces.filter(s => s.parkingLotId === lot._id && s.status === 'available').length;
});

const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

module.exports = {
  parkingLots,
  parkingSpaces,
  reservations,
  users,
  generateId
};