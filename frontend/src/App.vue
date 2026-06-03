<template>
  <div class="app-container">
    <nav class="navbar">
      <div class="navbar-brand">
        <span class="logo">🚗</span>
        <span>智能停车辅助系统</span>
      </div>
      <div class="navbar-menu">
        <router-link to="/" class="nav-link">首页</router-link>
        <router-link to="/parking-lots" class="nav-link">停车场</router-link>
        <router-link to="/reservations" class="nav-link">我的预约</router-link>
        <router-link to="/admin" class="nav-link">管理</router-link>
        <router-link to="/profile" class="nav-link">个人中心</router-link>
        <div v-if="userStore.isLoggedIn()" class="nav-user">
          <span>{{ userStore.user?.username }}</span>
          <button @click="handleLogout" class="logout-btn">退出</button>
        </div>
        <router-link v-else to="/login" class="nav-link login-btn">登录</router-link>
      </div>
    </nav>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useUserStore } from './stores/user'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const router = useRouter()

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.navbar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.25rem;
  font-weight: bold;
}

.logo {
  font-size: 1.5rem;
}

.navbar-menu {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.nav-link {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background 0.3s;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.2);
}

.nav-user {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logout-btn, .login-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid white;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.logout-btn:hover, .login-btn:hover {
  background: white;
  color: #667eea;
}

.main-content {
  flex: 1;
  padding: 2rem;
}
</style>