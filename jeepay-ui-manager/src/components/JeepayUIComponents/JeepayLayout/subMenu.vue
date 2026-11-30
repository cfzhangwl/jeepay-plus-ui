<template>
  <a-sub-menu v-if="!props.menuInfo.meta.hideInMenu" :key="props.menuInfo.path">
    <template #icon>
      <component :is="props.menuInfo.meta.icon" style="font-size: 16px;" />
    </template>
    <template #title>{{ props.menuInfo.meta.title }}</template>

    <template v-if="props.menuInfo.children.filter(item => !item.meta.hideInMenu).length">
      <template v-for="item in props.menuInfo.children" :key="item.key">
        <template v-if="(!item.children || item.children.filter(v=>!v.meta.hideInMenu).length === 0) && !item.meta.hideInMenu">
          <a-menu-item :key="item.path" @click="menuHandle(item.path)">
            <template #icon>
              <component :is="item.meta.icon" style="font-size: 16px;" />
            </template>
            <div class="subMenu-title">
              {{ item.meta.title }}
              <div v-if="showPrompt(item.meta)" class="prompt" />
            </div>
          </a-menu-item>
        </template>
        <template v-else>
          <sub-menu :key="item.key" :menu-info="item" />
        </template>
      </template>
    </template>
  </a-sub-menu>
</template>

<script lang="ts" setup>

import { useRouter } from 'vue-router'
import {  getCurrentInstance, inject } from 'vue'
import { useUserStore } from '@/store/modules/user'

const { $access } = getCurrentInstance()!.appContext.config.globalProperties
const userStore = useUserStore()

const router = useRouter()

const props = defineProps({
  menuInfo: {type: Object, default: () => ({}) },
})

// 路由跳转
const menuHandle = (path: string) => router.push({ path })

// 红点展示条件
let showPrompt:any = inject('redPrompt', (falg) => false)

</script>

<style lang="less" scoped>
.subMenu-title {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .prompt {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: #E61717;
    margin-right: 3px;
  }
}

</style>