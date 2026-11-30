<template>
  <!-- 星驿付渠道使用专门的组件 -->
  <SettleAccountQueryTerpay
    v-if="$getOriginIfCode(vdata.ifCode) === 'terpay'"
    ref="terpayQueryRef"
  />

  <!-- 其他渠道使用通用组件（预留扩展） -->
  <a-drawer
    v-else
    v-model:visible="vdata.isShow"
    title="查询结算账户"
    :width="$mobile() ? '80%' : '60%'"
    :maskClosable="false"
    @close="vdata.isShow = false"
  >
    <a-alert message="该渠道暂不支持查询结算账户功能" type="warning" />

    <div class="drawer-btn-center">
      <a-button @click="vdata.isShow = false">
        <template #icon><CloseOutlined /></template>
        关闭
      </a-button>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
import { reactive, getCurrentInstance, ref, nextTick } from 'vue'
import { CloseOutlined } from '@ant-design/icons-vue'
import SettleAccountQueryTerpay from './SettleAccountQueryTerpay.vue'

const { $getOriginIfCode, $mobile } = getCurrentInstance()!.appContext.config.globalProperties

const terpayQueryRef = ref()

const vdata: any = reactive({
  isShow: false,
  ifCode: '',
})

function show(record) {
  // 提取关键字段
  const recordId = record.receiverId
  const ifCode = record.ifCode
  const mchNo = record.mchNo

  vdata.ifCode = ifCode

  // 星驿付渠道调用专门的组件
  if ($getOriginIfCode(ifCode) === 'terpay') {
    // 使用 nextTick 确保 DOM 更新后再调用子组件方法
    nextTick(() => {
      if (terpayQueryRef.value) {
        terpayQueryRef.value.show(recordId)
      }
    })
    return
  }

  // 其他渠道暂时显示提示信息
  vdata.isShow = true
}

defineExpose({ show })
</script>

<style scoped>
.drawer-btn-center {
  text-align: center;
  padding: 16px;
  border-top: 1px solid #e8e8e8;
  margin-top: 16px;
}
</style>
