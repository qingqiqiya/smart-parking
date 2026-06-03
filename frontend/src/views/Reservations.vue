<template>
  <div class="reservations-container">
    <h2>我的预约</h2>
    
    <div v-if="!userStore.isLoggedIn()" class="not-logged-in">
      <p>请先登录查看预约记录</p>
      <router-link to="/login" class="login-link">立即登录</router-link>
    </div>
    
    <div v-else>
      <div class="tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab.value"
          class="tab-btn"
          :class="{ active: activeTab === tab.value }"
          @click="activeTab = tab.value"
        >
          {{ tab.label }}
        </button>
      </div>
      
      <div class="reservations-list">
        <div 
          v-for="reservation in filteredReservations" 
          :key="reservation._id"
          class="reservation-card"
        >
          <div class="reservation-info">
            <div class="reservation-header">
              <h3>{{ reservation.parkingLotId?.name }}</h3>
              <span class="status-tag" :class="reservation.status">
                {{ getStatusText(reservation.status) }}
              </span>
            </div>
            <p class="address">{{ reservation.parkingLotId?.address }}</p>
            <div class="details">
              <p><span class="label">车位:</span> {{ reservation.parkingSpaceId?.spaceNumber }}</p>
              <p><span class="label">车牌:</span> {{ reservation.plateNumber }}</p>
              <p><span class="label">时间:</span> {{ formatTime(reservation.startTime) }} - {{ formatTime(reservation.endTime) }}</p>
              <p><span class="label">费用:</span> ¥{{ reservation.totalAmount }}</p>
            </div>
          </div>
          <div class="reservation-actions">
            <el-button 
              v-if="reservation.status === 'confirmed'" 
              type="danger" 
              size="small"
              @click="cancelReservation(reservation._id)"
            >
              取消预约
            </el-button>
            <el-button 
              v-if="reservation.status === 'pending'" 
              type="primary" 
              size="small"
              @click="confirmReservation(reservation._id)"
            >
              确认预约
            </el-button>
          </div>
        </div>
        
        <div v-if="filteredReservations.length === 0" class="empty-state">
          <p>暂无{{ tabs.find(t => t.value === activeTab)?.label }}记录</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../stores/user'
import { api } from '../utils/api'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()

const reservations = ref([])
const activeTab = ref('all')

const tabs = [
  { label: '全部', value: 'all' },
  { label: '待确认', value: 'pending' },
  { label: '已确认', value: 'confirmed' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const filteredReservations = computed(() => {
  if (activeTab.value === 'all') return reservations.value
  return reservations.value.filter(r => r.status === activeTab.value)
})

const fetchReservations = async () => {
  if (!userStore.isLoggedIn()) return
  
  try {
    const response = await api.reservations.getAll({ userId: userStore.user.id })
    reservations.value = response.data
  } catch (error) {
    console.error('获取预约记录失败:', error)
  }
}

const getStatusText = (status) => {
  const statusMap = {
    pending: '待确认',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const cancelReservation = async (id) => {
  try {
    await api.reservations.update(id, { status: 'cancelled' })
    ElMessage.success('预约已取消')
    fetchReservations()
  } catch (error) {
    ElMessage.error('取消失败')
  }
}

const confirmReservation = async (id) => {
  try {
    await api.reservations.update(id, { status: 'confirmed' })
    ElMessage.success('预约已确认')
    fetchReservations()
  } catch (error) {
    ElMessage.error('确认失败')
  }
}

onMounted(() => {
  fetchReservations()
})
</script>

<style scoped>
.reservations-container {
  max-width: 800px;
  margin: 0 auto;
}

.reservations-container h2 {
  font-size: 1.8rem;
  margin-bottom: 1.5rem;
  color: #333;
}

.not-logged-in {
  text-align: center;
  padding: 4rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.login-link {
  display: inline-block;
  margin-top: 1rem;
  padding: 0.5rem 1.5rem;
  background: #667eea;
  color: white;
  border-radius: 4px;
  text-decoration: none;
}

.tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.tab-btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  background: #f0f0f0;
  cursor: pointer;
  transition: all 0.3s;
}

.tab-btn.active {
  background: #667eea;
  color: white;
}

.reservation-card {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  margin-bottom: 1rem;
}

.reservation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.reservation-header h3 {
  margin: 0;
  color: #333;
}

.status-tag {
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: bold;
}

.status-tag.pending {
  background: #fff3e0;
  color: #ef6c00;
}

.status-tag.confirmed {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-tag.completed {
  background: #e3f2fd;
  color: #1565c0;
}

.status-tag.cancelled {
  background: #fce4ec;
  color: #c2185b;
}

.address {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.8rem;
}

.details {
  font-size: 0.9rem;
}

.details p {
  margin: 0.3rem 0;
}

.label {
  color: #999;
  margin-right: 0.5rem;
}

.reservation-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  background: white;
  border-radius: 12px;
  color: #999;
}
</style>