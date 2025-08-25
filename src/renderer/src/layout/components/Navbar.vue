<template>
  <el-affix target=".root-container">
    <div class="navbar">
      <el-row>
        <!-- 导航栏左部 -->
        <el-col :span="12">
          <div class="logo" v-if="appStore.navbar.leftShow === 'logo'">
            <div class="navbar-title truncate">软件</div>
          </div>
          <div class="back" v-if="appStore.navbar.leftShow === 'back'">
            <div class="back-icon">
              <el-icon :size="40" :color="'#fff'" class="back-icon" @click="backPage">
                <Back />
              </el-icon>
            </div>
            <div class="navbar-title">{{ appStore.navbar.title }}</div>
          </div>
        </el-col>
        <!-- 导航栏右部 -->
        <el-col :span="12">
          <div class="nav-btns" v-if="appStore.navbar.rightShow === 'home'">
            <div class="user-section">
              <span class="username">{{ appStore.user.name || '用户' }}</span>
              <el-button 
                type="danger" 
                size="small" 
                @click="handleLogout"
                class="logout-btn"
              >
                退出登录
              </el-button>
            </div>
          </div>
          <div class="nav-btns" v-if="appStore.navbar.rightShow === 'back'">
          
          </div>
        </el-col>
      </el-row>
    </div>
  </el-affix>

</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAppStore } from '@/store/index'
import { ElMessageBox, ElMessage } from 'element-plus'

const router = useRouter()
const appStore = useAppStore()

function backPage() {
  router.back()
}

// 处理用户登出
async function handleLogout() {
  try {
    await ElMessageBox.confirm(
      '确定要退出登录吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    // 显示加载状态
    const loadingMessage = ElMessage({
      message: '正在退出登录...',
      type: 'info',
      duration: 0 // 不自动关闭
    })
    
    try {
      // 执行登出
      await appStore.logout()
      loadingMessage.close()
      ElMessage.success('已退出登录')
      
      // 跳转到登录页
      router.push('/login')
    } catch (error) {
      loadingMessage.close()
      console.error('退出登录失败:', error)
      ElMessage.error('退出登录失败，请重试')
    }
  } catch {
    // 用户取消操作
  }
}

</script>

<style lang="scss" scoped>
.navbar {
  height: 60px;
  position: relative;
  background: #084498;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.logo {
  display: flex;
  height: 60px;
  justify-content: flex-start;
  vertical-align: middle;
  margin-left: 20px;
}

.logo img {
  width: 40px;
}

.back {
  display: flex;
  height: 60px;
  justify-content: flex-start;
  vertical-align: middle;
  margin-left: 20px;
}

.back .back-icon {
  height: 60px;
  vertical-align: middle;
  cursor: pointer;
}

.navbar-title {
  color: #fff;
  font-size: 26px;
  font-weight: bolder;
  line-height: 60px;
  margin-left: 10px;
  min-width: 200px;
}

.nav-btns {
  display: flex;
  height: 60px;
  justify-content: flex-end;
  align-items: center;
  margin-right: 20px;
  gap: 12px;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.username {
  color: #fff;
  font-size: 14px;
  font-weight: 500;
}

.logout-btn {
  border-radius: 16px;
  font-size: 12px;
  padding: 4px 12px;
  height: 28px;
}

.navbar-title {
  text-align: left;
}

.nav-btn {
  border-radius: 20px;
  color: #fff;
}

:deep(.el-input__wrapper) {
  border-radius: 20px;
}

/* 关于对话框样式 */
.about-content {
  padding: 20px 0;
}

.software-info {
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.software-info h3 {
  color: #303133;
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 10px 0;
}

.software-info p {
  color: #606266;
  font-size: 14px;
  margin: 0;
}

.license-section {
  margin-top: 20px;
}

.license-section h4 {
  color: #303133;
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 15px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.license-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 6px;
}

.license-label {
  font-weight: 600;
  color: #606266;
  min-width: 80px;
  margin-right: 12px;
}

.license-value {
  color: #303133;
  font-weight: 500;
}

.dialog-footer {
  text-align: center;
}
</style>
