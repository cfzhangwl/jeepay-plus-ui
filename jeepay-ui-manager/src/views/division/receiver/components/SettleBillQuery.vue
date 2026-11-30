<template>
  <a-drawer v-model:visible="vdata.isShow" title="查询结算记录" width="80%" @close="vdata.isShow = false">
    <component :is="vdata.currentComponent" ref="configComponentRef" :recordId="vdata.recordId" :channelAccNo="vdata.channelAccNo" />
  </a-drawer>
</template>
<script setup lang="ts">
import { API_URL_DIVISION_RECEIVER, req } from '@/api/manage'
import { reactive, ref, nextTick } from 'vue'
import { checkSettleBillIfCode } from '@/components/JeepayUIComponents/util/divisionUtil.js'

const configComponentRef  = ref()
const vdata:any = reactive({
  isShow: false, // 是否显示弹层/抽屉
  recordId: null,
  channelAccNo: null,
})

function show(recordId) { // 弹层打开事件
  req.getById(API_URL_DIVISION_RECEIVER, recordId).then(res => {
    vdata.recordId = recordId
    vdata.channelAccNo = res.channelAccNo
    vdata.isShow = true

    // 根据支付接口名称  动态引入组件 
    import(`./settlebill/${checkSettleBillIfCode(res.ifCode, res.channelAccnoScene)}/List.vue`).then((module) => {
      vdata.currentComponent = null
      
      nextTick(() => {
        vdata.currentComponent = module.default
      })
    }).catch((e) => {
      vdata.currentComponent = null
    })
  })
}

defineExpose({show})
</script>
