<!-- 模板 -->
<template>
  <a-drawer
    v-model:visible="vdata.visible"
    :closable="true"
    :maskClosable="false"
    width="80%"
    title="进件参数"
  >
    <a-spin :spinning="vdata.spinning">
      <!-- 易宝专用参数 applyType：0分账  1进件 -->
      <component :is="vdata.currentComponent" v-if="vdata.visible" ref="ifCodeComponentRef" applyType="0" />
    </a-spin>
  </a-drawer>
</template>

<script setup lang='ts'>
import { reactive, ref, nextTick, provide, computed, getCurrentInstance } from 'vue'
import { getOriginIfCode } from '@/components/link/JeepayUIComponents/util/jeepayComponentUtil.js'

const { $infoBox } = getCurrentInstance()!.appContext.config.globalProperties

const ifCodeComponentRef = ref()

const vdata = reactive({
  visible: false,
  spinning: false,

  mchNo: '',

  mchApplymentData: {},

  selectedMchAndIfcodeInfo: {},

  currentComponent: ''
})

// 详情参数
provide('applymentDetailInfo', computed(()=> vdata.selectedMchAndIfcodeInfo))
provide('selectedMchAndIfcodeInfo', computed(()=> vdata.selectedMchAndIfcodeInfo))

// 预览
provide('isView', computed(() => true))

// 设置为分账模式
provide('configMode', computed(() => 'divsionMode'))

// 没啥用 给个空的
provide('mchApplymentData', computed(() => ({}) ))

const show = (record, mchNo) => {

  vdata.spinning = true

  vdata.mchNo = mchNo
  vdata.visible = true
  vdata.selectedMchAndIfcodeInfo = JSON.parse(record.channelExtInfo)

  // 判断是否为克隆渠道（克隆渠道已_1结尾）， 与原始渠道共用一个页面
  const ifCodeView = getOriginIfCode(record.ifCode)

   /**
   * “嘉联” 支付渠道含有额外的进件页面
  */

  let componentPage:any = null

  if (['jlpay', 'yeepay', 'terpay'].includes(ifCodeView)) {
    componentPage = import(`../../../components/link/JeepayUIComponents/JeepayDivisionReceiver/diy/${ifCodeView}/DivisionChannelAccount.vue`)
  } else if (['dgpay'].includes(ifCodeView)) {
    componentPage = import(`../../../components/link/JeepayUIComponents/JeepayDivisionReceiver/diy/${ifCodeView}/ReceiverInfo.vue`)
  } else {
    componentPage = import(`../../../components/link/JeepayUIComponents/JeepayMchApplyment/diy/${ifCodeView}/Applyment.vue`)
  }

  nextTick(() => {
    // 根据支付接口名称  动态引入组件 
    componentPage.then((module) => {
      vdata.currentComponent = module.default
    }).catch(() => {
      vdata.currentComponent = ''
      return $infoBox.message.error('查找进件参数失败')
    }).finally(() => {
      vdata.spinning = false
    })
  })
}

defineExpose({ show })

</script>
<style scoped lang='less'>
</style>