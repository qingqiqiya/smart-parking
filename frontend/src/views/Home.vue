<template>
  <div class="home-container">
    <div class="hero-section">
      <h1>智能停车辅助系统</h1>
      <p>轻松找到您的专属车位</p>
      <button @click="goToParkingLots" class="cta-btn">开始使用</button>
    </div>
    
    <div class="features-section">
      <h2>核心功能</h2>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">🗺️</div>
          <h3>实时车位导航</h3>
          <p>实时查看停车场空位信息，智能导航至目标车位</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📅</div>
          <h3>预约停车</h3>
          <p>提前预约车位，无需到场排队等候</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">💳</div>
          <h3>无感支付</h3>
          <p>自动识别车牌，离场自动扣费</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔒</div>
          <h3>安全保障</h3>
          <p>全程视频监控，24小时安保服务</p>
        </div>
      </div>
    </div>
    
    <div class="stats-section">
      <div class="stat-item">
        <div class="stat-value">500+</div>
        <div class="stat-label">合作停车场</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">50万+</div>
        <div class="stat-label">服务用户</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">99.8%</div>
        <div class="stat-label">满意度</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goToParkingLots = () => {
  router.push('/parking-lots')
}
</script>

<style scoped>
.home-container {
  max-width: 1200px;
  margin: 0 auto;
}

.hero-section {
  text-align: center;
  padding: 4rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 16px;
  margin-bottom: 2rem;
}

.hero-section h1 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.hero-section p {
  font-size: 1.2rem;
  opacity: 0.9;
  margin-bottom: 2rem;
}

.cta-btn {
  background: white;
  color: #667eea;
  border: none;
  padding: 1rem 2rem;
  font-size: 1.1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.3s;
}

.cta-btn:hover {
  transform: scale(1.05);
}

.features-section {
  margin-bottom: 2rem;
}

.features-section h2 {
  text-align: center;
  font-size: 1.8rem;
  margin-bottom: 2rem;
  color: #333;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.feature-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  text-align: center;
  transition: transform 0.3s;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.feature-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.feature-card h3 {
  color: #333;
  margin-bottom: 0.5rem;
}

.feature-card p {
  color: #666;
  font-size: 0.9rem;
}

.stats-section {
  display: flex;
  justify-content: center;
  gap: 4rem;
  padding: 2rem;
  background: #f8f9fa;
  border-radius: 12px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
  color: #667eea;
}

.stat-label {
  color: #666;
  margin-top: 0.5rem;
}
</style>