<template>
  <div class="admin-container">
    <h2>后台管理</h2>
    
    <el-tabs v-model="activeTab" class="admin-tabs">
      <el-tab-pane label="停车场管理" name="parking">
        <div class="add-section">
          <h3>添加新停车场</h3>
          <el-form :model="form" label-width="100px">
            <el-form-item label="名称">
              <el-input v-model="form.name" placeholder="请输入停车场名称" />
            </el-form-item>
            <el-form-item label="地址">
              <el-input v-model="form.address" placeholder="请输入地址" />
            </el-form-item>
            <el-form-item label="总车位数">
              <el-input-number v-model="form.totalSpaces" :min="1" :max="1000" />
            </el-form-item>
            <el-form-item label="每小时费用">
              <el-input-number v-model="form.hourlyRate" :min="0" :precision="2" />
            </el-form-item>
            <el-form-item label="每日费用">
              <el-input-number v-model="form.dailyRate" :min="0" :precision="2" />
            </el-form-item>
            <el-form-item label="纬度">
              <el-input-number v-model="form.coordinates.latitude" :precision="4" />
            </el-form-item>
            <el-form-item label="经度">
              <el-input-number v-model="form.coordinates.longitude" :precision="4" />
            </el-form-item>
            <el-form-item label="特色服务">
              <el-checkbox-group v-model="form.features">
                <el-checkbox label="室内" />
                <el-checkbox label="露天" />
                <el-checkbox label="地下" />
                <el-checkbox label="24小时" />
                <el-checkbox label="充电桩" />
                <el-checkbox label="洗车服务" />
                <el-checkbox label="新能源车位" />
              </el-checkbox-group>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="addParkingLot">添加停车场</el-button>
              <el-button @click="resetForm">重置</el-button>
            </el-form-item>
          </el-form>
        </div>
        
        <div class="list-section">
          <h3>现有停车场 ({{ parkingLots.length }})</h3>
          <el-table :data="parkingLots" style="width: 100%">
            <el-table-column prop="name" label="名称" width="180" />
            <el-table-column prop="address" label="地址" />
            <el-table-column prop="availableSpaces" label="空位" width="80" />
            <el-table-column prop="totalSpaces" label="总车位" width="80" />
            <el-table-column prop="hourlyRate" label="时价" width="80">
              <template #default="scope">
                ¥{{ scope.row.hourlyRate }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
                  {{ scope.row.status === 'active' ? '营业中' : '已关闭' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button size="small" type="danger" @click="deleteParkingLot(scope.row._id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="预约管理" name="reservations">
        <div class="list-section">
          <h3>所有预约 ({{ reservations.length }})</h3>
          <el-table :data="reservations" style="width: 100%">
            <el-table-column prop="userId.username" label="用户名" width="120" />
            <el-table-column prop="userId.phone" label="手机号" width="130" />
            <el-table-column prop="plateNumber" label="车牌号" width="120" />
            <el-table-column prop="parkingLotId.name" label="停车场" width="180" />
            <el-table-column prop="parkingSpaceId.spaceNumber" label="车位" width="80" />
            <el-table-column label="开始时间" width="160">
              <template #default="scope">
                {{ formatTime(scope.row.startTime) }}
              </template>
            </el-table-column>
            <el-table-column label="结束时间" width="160">
              <template #default="scope">
                {{ formatTime(scope.row.endTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="totalAmount" label="费用" width="100">
              <template #default="scope">
                ¥{{ scope.row.totalAmount }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button 
                  v-if="scope.row.status === 'pending'" 
                  size="small" 
                  type="primary"
                  @click="updateReservationStatus(scope.row._id, 'confirmed')"
                >
                  确认
                </el-button>
                <el-button 
                  v-if="scope.row.status === 'confirmed'" 
                  size="small" 
                  type="success"
                  @click="updateReservationStatus(scope.row._id, 'completed')"
                >
                  完成
                </el-button>
                <el-button 
                  size="small" 
                  type="danger"
                  @click="updateReservationStatus(scope.row._id, 'cancelled')"
                >
                  取消
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const activeTab = ref('parking')
const parkingLots = ref([])
const reservations = ref([])

const form = ref({
  name: '',
  address: '',
  totalSpaces: 50,
  hourlyRate: 10,
  dailyRate: 80,
  coordinates: {
    latitude: 39.9,
    longitude: 116.4
  },
  features: []
})

const fetchParkingLots = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/parking-lots')
    parkingLots.value = await response.json()
  } catch (error) {
    ElMessage.error('获取停车场列表失败')
  }
}

const fetchReservations = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/reservations')
    const data = await response.json()
    reservations.value = data
  } catch (error) {
    ElMessage.error('获取预约列表失败')
  }
}

const addParkingLot = async () => {
  if (!form.value.name || !form.value.address) {
    ElMessage.warning('请填写停车场名称和地址')
    return
  }
  
  try {
    const response = await fetch('http://localhost:5000/api/parking-lots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value)
    })
    
    if (response.ok) {
      ElMessage.success('停车场添加成功')
      resetForm()
      fetchParkingLots()
    } else {
      ElMessage.error('添加失败')
    }
  } catch (error) {
    ElMessage.error('添加失败')
  }
}

const deleteParkingLot = async (id) => {
  try {
    const response = await fetch(`http://localhost:5000/api/parking-lots/${id}`, {
      method: 'DELETE'
    })
    
    if (response.ok) {
      ElMessage.success('停车场已删除')
      fetchParkingLots()
    }
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

const updateReservationStatus = async (id, status) => {
  try {
    const response = await fetch(`http://localhost:5000/api/reservations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
    
    if (response.ok) {
      ElMessage.success('状态更新成功')
      fetchReservations()
    }
  } catch (error) {
    ElMessage.error('更新失败')
  }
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

const getStatusText = (status) => {
  const statusMap = {
    pending: '待确认',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

const getStatusType = (status) => {
  const typeMap = {
    pending: 'warning',
    confirmed: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || 'info'
}

const resetForm = () => {
  form.value = {
    name: '',
    address: '',
    totalSpaces: 50,
    hourlyRate: 10,
    dailyRate: 80,
    coordinates: {
      latitude: 39.9,
      longitude: 116.4
    },
    features: []
  }
}

onMounted(() => {
  fetchParkingLots()
  fetchReservations()
})
</script>

<style scoped>
.admin-container {
  max-width: 1200px;
  margin: 0 auto;
}

.admin-container h2 {
  font-size: 1.8rem;
  margin-bottom: 1.5rem;
  color: #333;
}

.admin-tabs {
  margin-bottom: 1rem;
}

.add-section, .list-section {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  margin-bottom: 1.5rem;
}

.add-section h3, .list-section h3 {
  margin-bottom: 1rem;
  color: #333;
}
</style>