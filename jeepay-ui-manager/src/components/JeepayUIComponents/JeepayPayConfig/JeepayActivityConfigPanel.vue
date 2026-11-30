<!--
  运营平台使用： 活动配置页面  ( 服务商：服务商渠道配置，商户：渠道配置中的一个插槽 )

  @author yr
  @site https://www.jeequan.com
  @date 2023/03/16 14:14
-->

<template>
  <!-- 引入具体的接口组件  -->
  <component :is="vdata.currentComponent" ref="activityConfigPageRef" />
  <div v-if="!vdata.isSupportApplyment">
    <a-result title="当前接口无需渠道配置">
      <template #icon>
        <smile-twoTone />
      </template>
    </a-result>
  </div>
</template>

<script lang="ts" setup>
import {ref, reactive, onMounted, nextTick, provide } from 'vue'
import { getOriginIfCode } from '../util/jeepayComponentUtil.js'
import { $getInterfaceSavedConfigs } from '@/api/manage'

const activityConfigPageRef = ref()

// 定义父组件的传值
const props: any = defineProps({
  infoId: { type: String, default: '' }, // appId
  ifCode: { type: String, default: '' }, // 选择的接口
  configMode: { type: String, default: '' }, // 配置模式 
})

// 向下组件注入配置模式。 
provide('configMode', props.configMode)

// 向下组件注入 ( 渠道配置的商户应用ID 或商户编号 )
provide('appConfigModeByMchAppId', props.infoId)

// 向下组件注入 ( 渠道配置的 当前渠道 )
provide('appConfigModeBySelectedIfCode', props.ifCode)

const vdata : any = reactive({
  currentComponent: null,  // 动态组件
  isSupportApplyment: 0, // 当前打开的通道是否支持进件
})

onMounted(() => {
    // 获取当前服务商的配置信息
    $getInterfaceSavedConfigs(props.infoId, props.ifCode, props.configMode ).then(res => {
      vdata.isSupportApplyment = res.isSupportApplyment
      if (vdata.isSupportApplyment) {
          const ifCodeView = getOriginIfCode(props.ifCode) // 页面渲染使用
          // 根据支付接口名称  动态引入组件
          import(`../JeepayMchApplyment/diy/${ifCodeView}/ActivityConfig.vue`).then((module) => {
            vdata.currentComponent = null
            nextTick(() => vdata.currentComponent = module.default)
          }).catch(() => {
            vdata.isSupportApplyment = 0
            console.log('当前渠道不支持服务商渠道配置！')
          })
      }
    })
})
</script>

