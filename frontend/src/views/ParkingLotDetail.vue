<template>
  <div class="parking-detail-container">
    <div class="parking-header">
      <h2>{{ parkingLot.name }}</h2>
      <p class="address">{{ parkingLot.address }}</p>
      <div class="header-info">
        <span class="info-item">💰 ¥{{ parkingLot.hourlyRate }}/小时</span>
        <span class="info-item">🚗 {{ parkingLot.availableSpaces }}/{{ parkingLot.totalSpaces }} 空位</span>
        <span class="status-badge" :class="parkingLot.status">
          {{ getStatusText(parkingLot.status) }}
        </span>
      </div>
    </div>
    
    <div class="content-section">
      <div class="left-panel">
        <h3>车位分布图</h3>
        <div class="parking-map">
          <div class="map-grid">
            <div 
              v-for="space in parkingSpaces" 
              :key="space._id"
              class="space-item"
              :class="space.status"
              @click="selectSpace(space)"
            >
              {{ space.spaceNumber }}
            </div>
          </div>
          <div class="legend">
            <div class="legend-item">
              <span class="legend-color available"></span>
              <span>可预约</span>
            </div>
            <div class="legend-item">
              <span class="legend-color occupied"></span>
              <span>已占用</span>
            </div>
            <div class="legend-item">
              <span class="legend-color reserved"></span>
              <span>已预约</span>
            </div>
            <div class="legend-item">
              <span class="legend-color selected"></span>
              <span>已选择</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="right-panel">
        <h3>预约信息</h3>
        <div v-if="selectedSpace" class="reservation-form">
          <div class="selected-info">
            <p>已选择车位: <strong>{{ selectedSpace.spaceNumber }}</strong></p>
            <p>车位类型: {{ getTypeText(selectedSpace.type) }}</p>
          </div>
          
          <el-form-item label="车牌号">
            <el-input v-model="reservationForm.plateNumber" placeholder="请输入车牌号" />
          </el-form-item>
          <el-form-item label="开始时间">
            <el-date-picker 
              v-model="reservationForm.startTime" 
              type="datetime" 
              placeholder="选择开始时间"
            />
          </el-form-item>
          <el-form-item label="结束时间">
            <el-date-picker 
              v-model="reservationForm.endTime" 
              type="datetime" 
              placeholder="选择结束时间"
            />
          </el-form-item>
          
          <div v-if="reservationForm.startTime && reservationForm.endTime" class="price-info">
            <p>预计费用: ¥{{ calculatePrice() }}</p>
          </div>
          
          <el-button 
            type="primary" 
            class="reserve-btn"
            @click="createReservation"
            :disabled="!canReserve"
          >
            确认预约
          </el-button>
        </div>
        <div v-else class="no-selection">
          <p>请从左侧选择一个可预约的车位</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'
import { api } from '../utils/api'
import { ElMessage } from 'element-plus'

const route = useRoute()
const userStore = useUserStore()

const parkingLot = ref({})
const parkingSpaces = ref([])
const selectedSpace = ref(null)

const reservationForm = ref({
  plateNumber: '',
  startTime: null,
  endTime: null
})

const canReserve = computed(() => {
  return selectedSpace.value?.status === 'available' &&
         reservationForm.value.plateNumber &&
         reservationForm.value.startTime &&
         reservationForm.value.endTime
})

const fetchParkingLot = async () => {
  try {
    const response = await api.parkingLots.getById(route.params.id)
    parkingLot.value = response.data
  } catch (error) {
    console.error('获取停车场信息失败:', error)
  }
}

const fetchParkingSpaces = async () => {
  try {
    const response = await api.parkingLots.getSpaces(route.params.id)
    parkingSpaces.value = response.data
  } catch (error) {
    console.error('获取车位信息失败:', error)
  }
}

const selectSpace = (space) => {
  if (space.status === 'available') {
    selectedSpace.value = space
  }
}

const getStatusText = (status) => {
  const statusMap = {
    active: '营业中',
    closed: '已关闭',
    maintenance: '维护中'
  }
  return statusMap[status] || status
}

const getTypeText = (type) => {
  const typeMap = {
    normal: '普通车位',
    disabled: '无障碍车位',
    electric: '充电桩车位',
    vip: 'VIP车位'
  }
  return typeMap[type] || type
}

const calculatePrice = () => {
  if (!reservationForm.value.startTime || !reservationForm.value.endTime) return 0
  const start = new Date(reservationForm.value.startTime)
  const end = new Date(reservationForm.value.endTime)
  const hours = (end - start) / (1000 * 60 * 60)
  return (hours * parkingLot.value.hourlyRate).toFixed(2)
}

const createReservation = async () => {
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录')
    return
  }
  
  try {
    await api.reservations.create({
      userId: userStore.user.id,
      parkingLotId: route.params.id,
      parkingSpaceId: selectedSpace.value._id,
      plateNumber: reservationForm.value.plateNumber,
      startTime: reservationForm.value.startTime,
      endTime: reservationForm.value.endTime
    })
    ElMessage.success('预约成功')
    selectedSpace.value = null
    reservationForm.value = {
      plateNumber: '',
      startTime: null,
      endTime: null
    }
    fetchParkingSpaces()
  } catch (error) {
    ElMessage.error(error.response.data.message || '预约失败')
  }
}

onMounted(() => {
  fetchParkingLot()
  fetchParkingSpaces()
})
</script>

<style scoped>
.parking-detail-container {
  max-width: 1200px;
  margin: 0 auto;
}

.parking-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
}

.parking-header h2 {
  margin-bottom: 0.5rem;
}

.address {
  opacity: 0.9;
  margin-bottom: 1rem;
}

.header-info {
  display: flex;
  gap: 1.5rem;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.status-badge {
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: bold;
}

.status-badge.active {
  background: rgba(255, 255, 255, 0.2);
}

.status-badge.closed {
  background: #c62828;
}

.status-badge.maintenance {
  background: #ef6c00;
}

.content-section {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
}

.left-panel, .right-panel {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.left-panel h3, .right-panel h3 {
  margin-bottom: 1rem;
  color: #333;
}

.map-grid {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 5px;
  margin-bottom: 1rem;
}

.space-item {
  aspect-ratio: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 0.7rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.space-item.available {
  background: #c8e6c9;
  border: 1px solid #81c784;
}

.space-item.available:hover {
  background: #a5d6a7;
}

.space-item.occupied {
  background: #ffcdd2;
  border: 1px solid #ef9a9a;
  cursor: not-allowed;
}

.space-item.reserved {
  background: #fff3e0;
  border: 1px solid #ffcc80;
  cursor: not-allowed;
}

.space-item.selected {
  background: #90caf9;
  border: 2px solid #42a5f5;
  transform: scale(1.05);
}

.legend {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.legend-color.available {
  background: #c8e6c9;
}

.legend-color.occupied {
  background: #ffcdd2;
}

.legend-color.reserved {
  background: #fff3e0;
}

.legend-color.selected {
  background: #90caf9;
}

.selected-info {
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f5f5f5;
  border-radius: 8px;
}

.reservation-form {
  margin-top: 1rem;
}

.price-info {
  margin: 1rem 0;
  padding: 1rem;
  background: #e8f5e9;
  border-radius: 8px;
  text-align: center;
  font-size: 1.1rem;
  color: #2e7d32;
}

.reserve-btn {
  width: 100%;
  margin-top: 1rem;
}

.no-selection {
  text-align: center;
  padding: 3rem;
  color: #999;
}
</style>