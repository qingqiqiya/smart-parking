<template>
  <div class="parking-lots-container">
    <h2>附近停车场</h2>
    
    <div class="search-bar">
      <el-input 
        v-model="searchQuery" 
        placeholder="搜索停车场名称或地址"
        class="search-input"
      />
      <el-button type="primary" @click="searchParkingLots">搜索</el-button>
    </div>
    
    <div class="parking-grid">
      <div 
        v-for="lot in parkingLots" 
        :key="lot._id" 
        class="parking-card"
        @click="goToDetail(lot._id)"
      >
        <div class="parking-image">
          <div class="parking-icon">🏢</div>
        </div>
        <div class="parking-info">
          <h3>{{ lot.name }}</h3>
          <p class="address">{{ lot.address }}</p>
          <div class="stats">
            <span class="stat">
              <span class="stat-icon">🚗</span>
              {{ lot.availableSpaces }}/{{ lot.totalSpaces }} 空位
            </span>
            <span class="stat">
              <span class="stat-icon">💰</span>
              ¥{{ lot.hourlyRate }}/小时
            </span>
          </div>
          <div class="status" :class="lot.status">
            {{ getStatusText(lot.status) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../utils/api'

const router = useRouter()
const parkingLots = ref([])
const searchQuery = ref('')

const fetchParkingLots = async () => {
  try {
    const response = await api.parkingLots.getAll()
    parkingLots.value = response.data
  } catch (error) {
    console.error('获取停车场列表失败:', error)
  }
}

const searchParkingLots = () => {
  if (!searchQuery.value) {
    fetchParkingLots()
    return
  }
  
  parkingLots.value = parkingLots.value.filter(lot => 
    lot.name.includes(searchQuery.value) || 
    lot.address.includes(searchQuery.value)
  )
}

const goToDetail = (id) => {
  router.push(`/parking-lot/${id}`)
}

const getStatusText = (status) => {
  const statusMap = {
    active: '营业中',
    closed: '已关闭',
    maintenance: '维护中'
  }
  return statusMap[status] || status
}

onMounted(() => {
  fetchParkingLots()
})
</script>

<style scoped>
.parking-lots-container {
  max-width: 1200px;
  margin: 0 auto;
}

.parking-lots-container h2 {
  font-size: 1.8rem;
  margin-bottom: 1.5rem;
  color: #333;
}

.search-bar {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.search-input {
  flex: 1;
  max-width: 400px;
}

.parking-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
}

.parking-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s;
}

.parking-card:hover {
  transform: translateY(-5px);
}

.parking-image {
  height: 150px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.parking-icon {
  font-size: 3rem;
}

.parking-info {
  padding: 1.5rem;
}

.parking-info h3 {
  margin-bottom: 0.5rem;
  color: #333;
}

.address {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 1rem;
}

.stats {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.stat {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.85rem;
  color: #555;
}

.stat-icon {
  font-size: 1rem;
}

.status {
  display: inline-block;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
}

.status.active {
  background: #e8f5e9;
  color: #2e7d32;
}

.status.closed {
  background: #ffebee;
  color: #c62828;
}

.status.maintenance {
  background: #fff3e0;
  color: #ef6c00;
}
</style>