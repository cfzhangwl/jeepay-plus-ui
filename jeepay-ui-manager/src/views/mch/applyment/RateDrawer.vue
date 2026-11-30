<template>
  <a-drawer
    v-model:visible="vdata.visible"
    title="费率修改"
    :body-style="{ paddingBottom: '80px' }"
    width="70%"
    @close="onClose"
  >
    <a-alert message="当前页费率修改操作仅修改进件资料中的费率配置，不会同步修改三方渠道下该商户的费率！" banner />
    <JeepayPaywayRatePanel
      v-if="vdata.isShowRate"
      ref="jeepayPaywayRatePanelRef"
      :infoId=" (vdata.detailData.applyId || '') + '_' + vdata.detailData.mchNo" 
      :selectIfCode="vdata.detailData.ifCode"
      :configMode="vdata.rateConfigMode"
      :showSaveBtn="false"
    />

    <div style="display: flex;justify-content: center;">
      <a-button class="jeepay-m-btn" data-type="block" type="primary" @click="rateUpdateOnSubmit"><send-outlined />修改费率数据</a-button>
    </div>
  </a-drawer>
</template>

<script lang="ts" setup>
import { API_URL_MCH_APPLYMENT_LIST, req, $updateInfoRate } from '@/api/manage'
import {defineProps,reactive, getCurrentInstance, ref, nextTick } from 'vue'

const { $infoBox } = getCurrentInstance()!.appContext.config.globalProperties

const jeepayPaywayRatePanelRef = ref()

  const props = defineProps({
    callbackFunc: { type: Function,default:null }
  })

  const vdata:any = reactive({
      btnLoading: false,
      detailData: {}, // 数据对象
      recordId: null, // 更新对象ID
      visible: false, // 是否显示弹层/抽屉
      isShowRate: false,  // 是否显示费率组件
      rateConfigMode: 'mgrApplyment', // 组件显示模式
  })

  function show (recordId) { // 弹层打开事件

    vdata.isShowRate = false

    vdata.detailData = { } // 数据清空
    
    vdata.recordId = recordId
    req.getById(API_URL_MCH_APPLYMENT_LIST, recordId).then(res => {
      vdata.detailData = res
      nextTick(() => vdata.isShowRate = true)
    })
    vdata.visible = true
  }


  // 更新费率按钮
  function rateUpdateOnSubmit(){

     // 放置费率配置项
     let paywayFeeList = jeepayPaywayRatePanelRef.value.getReqMchRatePaywayFeeList()
      if(typeof(paywayFeeList) != 'object'){
        return null
      }

      console.log('修改后的数据：', paywayFeeList)

      vdata.btnLoading = true
      $updateInfoRate(vdata.recordId, JSON.stringify(paywayFeeList)).then( res => {
        $infoBox.message.success('修改成功')
        vdata.isShowRate = false
        vdata.visible = false

      }).finally( () => {
        vdata.btnLoading = true
      })


  }

  function onClose () {
    vdata.visible = false
  }
defineExpose({
  show //抛出show函数给父组件
})
</script>
