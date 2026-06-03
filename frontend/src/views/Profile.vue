<template>
  <div class="profile-container">
    <div v-if="!userStore.isLoggedIn()" class="not-logged-in">
      <p>请先登录查看个人信息</p>
      <router-link to="/login" class="login-link">立即登录</router-link>
    </div>
    
    <div v-else>
      <div class="profile-card">
        <div class="profile-header">
          <div class="avatar">
            <span class="avatar-icon">👤</span>
          </div>
          <div class="user-info">
            <h2>{{ userStore.user.username }}</h2>
            <p>{{ userStore.user.email }}</p>
          </div>
        </div>
        
        <div class="profile-content">
          <h3>个人信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <label>用户名</label>
              <span>{{ userStore.user.username }}</span>
            </div>
            <div class="info-item">
              <label>邮箱</label>
              <span>{{ userStore.user.email }}</span>
            </div>
            <div class="info-item">
              <label>手机号</label>
              <span>{{ userStore.user.phone }}</span>
            </div>
            <div class="info-item">
              <label>角色</label>
              <span>{{ userStore.user.role === 'admin' ? '管理员' : '普通用户' }}</span>
            </div>
          </div>
        </div>
        
        <div class="profile-content">
          <h3>我的车辆</h3>
          <div v-if="userInfo?.plateNumbers?.length > 0" class="car-list">
            <div 
              v-for="(plate, index) in userInfo.plateNumbers" 
              :key="index"
              class="car-item"
            >
              <span class="car-icon">🚗</span>
              <span>{{ plate }}</span>
            </div>
          </div>
          <div v-else class="empty-cars">
            <p>暂无车辆信息</p>
          </div>
        </div>
        
        <div class="profile-actions">
          <el-button type="primary" @click="handleLogout">退出登录</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { api } from '../utils/api'

const router = useRouter()
const userStore = useUserStore()

const userInfo = ref(null)

const fetchUserInfo = async () => {
  if (!userStore.isLoggedIn()) return
  
  try {
    const response = await api.users.getById(userStore.user.id)
    userInfo.value = response.data
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}

onMounted(() => {
  fetchUserInfo()
})
</script>

<style scoped>
.profile-container {
  max-width: 600px;
  margin: 0 auto;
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

.profile-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.profile-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.avatar {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.avatar-icon {
  font-size: 2.5rem;
}

.user-info h2 {
  margin: 0 0 0.3rem 0;
}

.user-info p {
  opacity: 0.9;
  margin: 0;
}

.profile-content {
  padding: 1.5rem;
  border-bottom: 1px solid #f0f0f0;
}

.profile-content:last-of-type {
  border-bottom: none;
}

.profile-content h3 {
  margin: 0 0 1rem 0;
  color: #333;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.info-item {
  background: #f8f9fa;
  padding: 0.8rem;
  border-radius: 8px;
}

.info-item label {
  display: block;
  font-size: 0.85rem;
  color: #999;
  margin-bottom: 0.3rem;
}

.info-item span {
  color: #333;
}

.car-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
}

.car-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #e8f5e9;
  padding: 0.5rem 1rem;
  border-radius: 20px;
}

.car-icon {
  font-size: 1rem;
}

.empty-cars {
  text-align: center;
  padding: 2rem;
  color: #999;
}

.profile-actions {
  padding: 1.5rem;
  text-align: center;
}
</style>