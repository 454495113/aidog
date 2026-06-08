<template>
  <div class="main-container">
    <!-- 主容器 -->
    <div class="container">
      <!-- 取名区域 -->
      <div class="name-section">
        <div class="dog-name-display">
          <span class="name-label">狗狗名字：</span>
          <span class="name-value">{{ dogName }}</span>
        </div>
        <div class="name-input-container">
          <input 
            v-model="nameInput" 
            type="text" 
            class="name-input" 
            placeholder="输入狗狗名字"
            maxlength="20"
          />
          <button class="btn name-btn" @click="setName" :disabled="loading || !nameInput.trim()">
            ✏️ 取名
          </button>
        </div>
      </div>

      <h1>狗狗养成</h1>
    
    <!-- 狗狗展示区 -->
    <div class="dog-container">
      <div class="dog">
        <div class="dog-body">
          <div class="dog-head">
            <div class="dog-ear left"></div>
            <div class="dog-ear right"></div>
            <div class="dog-face">
              <div class="dog-eye left" :class="{ blink: isBlinking }"></div>
              <div class="dog-eye right" :class="{ blink: isBlinking }"></div>
              <div class="dog-nose"></div>
              <div class="dog-mouth"></div>
            </div>
          </div>
          <div class="dog-torso"></div>
          <div class="dog-tail"></div>
          <div class="dog-leg left-front"></div>
          <div class="dog-leg right-front"></div>
          <div class="dog-leg left-back"></div>
          <div class="dog-leg right-back"></div>
        </div>
        
        <!-- 气泡对话框 -->
        <transition name="bubble">
          <div v-if="showBubble" class="speech-bubble">
            {{ bubbleText }}
          </div>
        </transition>
      </div>
      
      <!-- 心情留言区 -->
      <div class="mood-message">
        <div class="message-bubble">
          <span class="message-icon">💬</span>
          <span class="message-text">{{ moodMessage }}</span>
        </div>
      </div>
    </div>

    <!-- 状态显示区 -->
    <div class="stats-container">
      <div class="stat-item">
        <div class="stat-label">饱食度</div>
        <div class="stat-bar">
          <div class="stat-fill hunger" :style="{ width: stats.hunger + '%' }"></div>
        </div>
        <div class="stat-value">{{ stats.hunger }}/100</div>
      </div>
      
      <div class="stat-item">
        <div class="stat-label">愉悦度</div>
        <div class="stat-bar">
          <div class="stat-fill happiness" :style="{ width: stats.happiness + '%' }"></div>
        </div>
        <div class="stat-value">{{ stats.happiness }}/100</div>
      </div>
      
      <div class="stat-item">
        <div class="stat-label">亲密度</div>
        <div class="stat-bar">
          <div class="stat-fill intimacy" :style="{ width: stats.intimacy + '%' }"></div>
        </div>
        <div class="stat-value">{{ stats.intimacy }}/100</div>
      </div>
    </div>

    <!-- 操作按钮区 -->
    <div class="actions">
      <button class="btn feed-btn" @click="feed" :disabled="loading">
        🍖 喂食
      </button>
      <button class="btn pet-btn" @click="pet" :disabled="loading">
        🖐️ 抚摸
      </button>
      <button class="btn walk-btn" @click="walk" :disabled="loading">
        🚶 带狗狗散步
      </button>
    </div>
    </div>
    
    <!-- 统计面板 -->
    <div class="stats-panel">
      <h2 class="panel-title">狗狗周报</h2>
      <div class="chart-container">
        <v-chart class="chart" :option="chartOption" autoresize />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import VChart from 'vue-echarts'

use([
  CanvasRenderer,
  LineChart,
  GridComponent,
  TooltipComponent,
  LegendComponent
])

const stats = ref({
  hunger: 100,
  happiness: 100,
  intimacy: 0
})
const dogName = ref('小狗狗')
const nameInput = ref('')
const loading = ref(false)
const isBlinking = ref(false)
const showBubble = ref(false)
const bubbleText = ref('')
const isWalking = ref(false)
const historyData = ref([])
const moodMessage = ref('')

const API_BASE = 'http://localhost:3001/api'

// 图表配置
const chartOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    show: false
  },
  legend: {
    data: ['饱食度', '愉悦度', '亲密度'],
    textStyle: {
      color: '#4a5568',
      fontSize: 10
    },
    bottom: 0,
    left: 'center',
    itemWidth: 12,
    itemHeight: 8,
    itemGap: 10
  },
  grid: {
    left: '5%',
    right: '5%',
    bottom: '15%',
    top: '5%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: historyData.value.map(item => {
      const date = new Date(item.date)
      return `${date.getMonth() + 1}/${date.getDate()}`
    }),
    axisLabel: {
      color: '#718096'
    }
  },
  yAxis: {
    type: 'value',
    min: 0,
    max: 100,
    axisLabel: {
      color: '#718096'
    }
  },
  series: [
    {
      name: '饱食度',
      type: 'line',
      data: historyData.value.map(item => Math.round(item.hunger)),
      smooth: true,
      itemStyle: {
        color: '#ed8936'
      },
      lineStyle: {
        width: 2
      }
    },
    {
      name: '愉悦度',
      type: 'line',
      data: historyData.value.map(item => Math.round(item.happiness)),
      smooth: true,
      itemStyle: {
        color: '#48bb78'
      },
      lineStyle: {
        width: 2
      }
    },
    {
      name: '亲密度',
      type: 'line',
      data: historyData.value.map(item => Math.round(item.intimacy)),
      smooth: true,
      itemStyle: {
        color: '#f56565'
      },
      lineStyle: {
        width: 2
      }
    }
  ]
}))

// 获取宠物状态
const fetchStats = async () => {
  try {
    const res = await axios.get(`${API_BASE}/pet/stats`)
    stats.value = {
      hunger: res.data.hunger,
      happiness: res.data.happiness,
      intimacy: res.data.intimacy
    }
    // 获取狗狗名字
    if (res.data.name) {
      dogName.value = res.data.name
    }
  } catch (error) {
    console.error('Failed to fetch stats:', error)
  }
}

// 获取历史数据
const fetchHistory = async () => {
  try {
    const res = await axios.get(`${API_BASE}/pet/history`)
    historyData.value = res.data
  } catch (error) {
    console.error('Failed to fetch history:', error)
  }
}

// 生成心情留言
const generateMoodMessage = () => {
  const { hunger, happiness } = stats.value
  
  // 根据状态选择不同的留言
  let messages = []
  
  if (hunger >= 80 && happiness >= 80) {
    // 饱食度和愉悦度都很高
    messages = [
      '吃得好饱，开心！',
      '今天真是美好的一天！',
      '主人对我真好～'
    ]
  } else if (hunger >= 80) {
    // 饱食度很高
    messages = [
      '吃得好饱，开心！',
      '肚子圆滚滚的真舒服',
      '食物太美味了！'
    ]
  } else if (happiness >= 80) {
    // 愉悦度很高
    messages = [
      '今天好开心呀！',
      '和主人在一起真快乐',
      '我是世界上最幸福的狗狗！'
    ]
  } else if (hunger >= 50 && happiness >= 50) {
    // 数值都一般
    messages = [
      '主人，我想出去散步',
      '天气不错呢～',
      '陪我玩一会儿吧'
    ]
  } else if (hunger < 30 && happiness < 30) {
    // 数值都很低
    messages = [
      '有点饿，也有点无聊',
      '主人，我需要关爱...',
      '好想吃东西呀...'
    ]
  } else if (hunger < 30) {
    // 饱食度低
    messages = [
      '肚子饿了...',
      '想吃东西啦',
      '有没有零食呀？'
    ]
  } else if (happiness < 30) {
    // 愉悦度低
    messages = [
      '有点无聊...',
      '陪我玩吧',
      '好孤单呀'
    ]
  } else {
    // 其他情况
    messages = [
      '主人，我想出去散步',
      '今天心情一般般',
      '好想出去玩'
    ]
  }
  
  // 随机选择一条
  const randomIndex = Math.floor(Math.random() * messages.length)
  moodMessage.value = messages[randomIndex]
}

// 触发眨眼动画
const triggerBlink = () => {
  isBlinking.value = true
  setTimeout(() => {
    isBlinking.value = false
  }, 300)
}

// 显示气泡
const showSpeechBubble = (text) => {
  bubbleText.value = text
  showBubble.value = true
  setTimeout(() => {
    showBubble.value = false
  }, 3000)
}

// 喂食
const feed = async () => {
  if (loading.value) return
  
  loading.value = true
  
  // 触发眨眼动画
  triggerBlink()
  
  // 显示气泡
  showSpeechBubble('汪汪！谢谢主人！')
  
  try {
    const res = await axios.post(`${API_BASE}/pet/feed`)
    stats.value.hunger = res.data.hunger
  } catch (error) {
    console.error('Failed to feed:', error)
  }
  
  loading.value = false
}

// 抚摸
const pet = async () => {
  loading.value = true
  try {
    const res = await axios.post(`${API_BASE}/pet/pet`)
    stats.value.happiness = res.data.happiness
    stats.value.intimacy = res.data.intimacy
  } catch (error) {
    console.error('Failed to pet:', error)
  }
  loading.value = false
}

// 遛狗
const walk = async () => {
  if (loading.value || isWalking.value) return
  
  loading.value = true
  isWalking.value = true
  
  // 显示散步中提示
  showSpeechBubble('散步中……')
  
  // 等待3秒
  await new Promise(resolve => setTimeout(resolve, 3000))
  
  // 随机触发彩蛋事件
  const random = Math.random()
  let eventResult = ''
  
  if (random < 0.33) {
    // 找到骨头，愉悦度+1
    eventResult = '找到一块骨头！愉悦度+1'
    stats.value.happiness = Math.min(100, stats.value.happiness + 1)
  } else if (random < 0.66) {
    // 交到新朋友，亲密度+10
    eventResult = '交到一只新朋友！亲密度+10'
    stats.value.intimacy = Math.min(100, stats.value.intimacy + 10)
  } else {
    // 什么也没发生
    eventResult = '今天很安静'
  }
  
  // 显示彩蛋结果
  showSpeechBubble(eventResult)
  
  // 更新数据库
  try {
    const res = await axios.get(`${API_BASE}/pet/stats`)
    await axios.post(`${API_BASE}/pet/pet`, {
      happiness: stats.value.happiness,
      intimacy: stats.value.intimacy
    })
  } catch (error) {
    console.error('Failed to update stats:', error)
  }
  
  loading.value = false
  isWalking.value = false
}

// 给狗狗取名
const setName = async () => {
  if (loading.value || !nameInput.value.trim()) return
  
  loading.value = true
  
  try {
    const res = await axios.post(`${API_BASE}/pet/name`, {
      name: nameInput.value.trim()
    })
    
    if (res.data.success) {
      dogName.value = res.data.name
      nameInput.value = ''
      showSpeechBubble(`汪汪！我叫${dogName.value}！`)
    }
  } catch (error) {
    console.error('Failed to set name:', error)
  }
  
  loading.value = false
}

onMounted(() => {
  fetchStats().then(() => {
    generateMoodMessage()
  })
  fetchHistory()
})
</script>

<style scoped>
.main-container {
  display: flex;
  gap: 15px;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

/* 统计面板样式 */
.stats-panel {
  width: 240px;
  background: white;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  flex-shrink: 0;
}

.panel-title {
  font-size: 14px;
  color: #4a5568;
  margin-bottom: 12px;
  text-align: center;
  font-weight: 500;
}

.chart-container {
  width: 100%;
  height: 180px;
}

.chart {
  width: 100%;
  height: 100%;
}

.container {
  flex: 1;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  min-width: 0;
}

h1 {
  text-align: center;
  color: #4a5568;
  margin-bottom: 20px;
}

/* 取名区域样式 */
.name-section {
  margin-bottom: 20px;
  padding: 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
}

.dog-name-display {
  text-align: center;
  margin-bottom: 12px;
}

.name-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.name-value {
  color: white;
  font-size: 20px;
  font-weight: bold;
  margin-left: 5px;
}

.name-input-container {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.name-input {
  padding: 8px 15px;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  width: 150px;
  outline: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.name-btn {
  background: white;
  color: #667eea;
  border: none;
  padding: 8px 20px;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.name-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.name-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 心情留言区样式 */
.mood-message {
  text-align: center;
  margin-top: 15px;
}

.message-bubble {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #fef9c3 0%, #fde047 100%);
  padding: 12px 24px;
  border-radius: 25px;
  box-shadow: 0 4px 15px rgba(251, 202, 47, 0.3);
  max-width: 300px;
}

.message-icon {
  font-size: 18px;
}

.message-text {
  font-size: 14px;
  color: #854d0e;
  font-weight: 500;
}

/* 狗狗样式 */
.dog-container {
  display: flex;
  justify-content: center;
  margin: 30px 0;
}

.dog {
  position: relative;
  width: 250px;
  height: 150px;
}

.dog-body {
  position: absolute;
  width: 150px;
  height: 120px;
  left: 0;
  bottom: 0;
}

.dog-head {
  position: absolute;
  width: 80px;
  height: 70px;
  background: #d4a574;
  border-radius: 50% 50% 45% 45%;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
}

.dog-ear {
  position: absolute;
  width: 30px;
  height: 40px;
  background: #8b6914;
  border-radius: 50% 50% 20% 20%;
  top: -10px;
}

.dog-ear.left { left: -5px; transform: rotate(-20deg); }
.dog-ear.right { right: -5px; transform: rotate(20deg); }

.dog-face {
  position: absolute;
  width: 100%;
  height: 100%;
}

.dog-eye {
  position: absolute;
  width: 12px;
  height: 12px;
  background: #333;
  border-radius: 50%;
  top: 25px;
}

.dog-eye.left { left: 18px; }
.dog-eye.right { right: 18px; }

.dog-eye.blink {
  animation: blink 0.3s ease-in-out;
}

@keyframes blink {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(0.1); }
}

.dog-nose {
  position: absolute;
  width: 16px;
  height: 12px;
  background: #333;
  border-radius: 50%;
  bottom: 15px;
  left: 50%;
  transform: translateX(-50%);
}

.dog-mouth {
  position: absolute;
  width: 20px;
  height: 10px;
  border: 3px solid #333;
  border-top: none;
  border-radius: 0 0 50% 50%;
  bottom: 5px;
  left: 50%;
  transform: translateX(-50%);
}

.dog-torso {
  position: absolute;
  width: 100px;
  height: 60px;
  background: #d4a574;
  border-radius: 50px;
  top: 50px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1;
}

.dog-tail {
  position: absolute;
  width: 15px;
  height: 50px;
  background: #c49a6c;
  border-radius: 10px;
  bottom: 30px;
  right: 5px;
  transform: rotate(30deg);
  transform-origin: bottom center;
  animation: wag 0.5s ease-in-out infinite;
}

@keyframes wag {
  0%, 100% { transform: rotate(30deg); }
  50% { transform: rotate(45deg); }
}

.dog-leg {
  position: absolute;
  width: 20px;
  height: 35px;
  background: #d4a574;
  border-radius: 10px;
  bottom: 0;
}

.dog-leg.left-front { left: 35px; }
.dog-leg.right-front { left: 65px; }
.dog-leg.left-back { left: 30px; }
.dog-leg.right-back { left: 70px; }

/* 气泡对话框样式 */
.speech-bubble {
  position: absolute;
  top: -60px;
  right: -120px;
  background: white;
  padding: 10px 20px;
  border-radius: 20px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
  font-size: 14px;
  color: #4a5568;
  white-space: nowrap;
}

.speech-bubble::before {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 20px;
  width: 0;
  height: 0;
  border-left: 10px solid transparent;
  border-right: 10px solid transparent;
  border-top: 10px solid white;
}

/* 气泡过渡动画 */
.bubble-enter-active,
.bubble-leave-active {
  transition: all 0.3s ease;
}

.bubble-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.8);
}

.bubble-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.9);
}

/* 状态条样式 */
.stats-container {
  margin: 30px 0;
}

.stat-item {
  margin-bottom: 20px;
}

.stat-label {
  font-size: 14px;
  color: #4a5568;
  margin-bottom: 5px;
}

.stat-bar {
  height: 20px;
  background: #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}

.stat-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.3s ease;
}

.stat-fill.hunger { background: linear-gradient(90deg, #f6ad55, #ed8936); }
.stat-fill.happiness { background: linear-gradient(90deg, #68d391, #48bb78); }
.stat-fill.intimacy { background: linear-gradient(90deg, #fc8181, #f56565); }

.stat-value {
  font-size: 12px;
  color: #718096;
  text-align: right;
  margin-top: 3px;
}

/* 按钮样式 */
.actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.btn {
  padding: 10px 24px;
  font-size: 14px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.feed-btn {
  background: linear-gradient(135deg, #f6ad55, #ed8936);
  color: white;
}

.feed-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(237, 137, 54, 0.4);
}

.pet-btn {
  background: linear-gradient(135deg, #68d391, #48bb78);
  color: white;
}

.pet-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(72, 187, 120, 0.4);
}

.walk-btn {
  background: linear-gradient(135deg, #63b3ed, #4299e1);
  color: white;
}

.walk-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(66, 153, 225, 0.4);
}
</style>
