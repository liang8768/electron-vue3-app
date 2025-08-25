<template>
  <div class="root-container">
    <Navbar />
    <div class="main-container">
      <div class="app-contariner">
        <AppMain ref="appMainComp" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppMain from './components/AppMain.vue'
import Navbar from './components/Navbar.vue'

</script>

<style scoped>
.main-container {
  padding-top: 10px;
  padding-left: 10px;
  padding-right: 10px;
  padding-bottom: 20px;
  background-color: #f2f2f2;
  height: calc(100vh - 90px);

  overflow: scroll;
  /* 允许滚动 */
}

::-webkit-scrollbar {
  display: none;
  /* 隐藏滚动条 */
}

.app-contariner {
  height: calc(100vh - 90px);
  /* border-radius: 1px;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.2); */
  overflow-y: scroll;
}
</style>
