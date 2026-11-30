<template>
  <JeepayH5MchApplymentOptionPage />
</template>
<script setup lang="ts">

import { provide } from 'vue'

// 向所有子组件注入参数： 配置模式： mgrApplyment / agentApplyment / mchApplyment
provide('configMode', 'mchApplyment')

</script>