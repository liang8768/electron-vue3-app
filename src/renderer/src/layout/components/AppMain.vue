<template>
  <div
    id="app_main_container"
  >
    <router-view v-slot="{ Component, route }">
      <transition name="slide-fade" mode="out-in">
        <component :is="Component" :key="route.path" ref="routerViewComp" />
      </transition>
    </router-view>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const routerViewComp: any = ref()
function navQuery(queryStr: string) {
  routerViewComp.value.navQuery(queryStr)
}

defineExpose({
  navQuery,
})
</script>

<style scoped>
/* 进入动画 */
.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.slide-fade-enter-to,
.slide-fade-leave-from {
  opacity: 1;
  transform: translateX(0);
}

/* 动画时长调整 */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

#app_main_container {
  font-size: medium;
  height: 100%;
  position: relative;
}
</style>

<style>
</style>
