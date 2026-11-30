<template>
  <a-drawer
    v-model:visible="vdata.isShow"
    title="接收方绑定" 
    :width="$mobile() ? '80%' : '30%'"
    :maskClosable="false"
    @close="vdata.isShow = false"
  >
    <a-descriptions v-if="$getOriginIfCode(vdata.saveObject.ifCode) == 'jlpay'" :column="1">
      <a-descriptions-item label="绑定状态">
        <a-tag v-if="vdata.operateResult.bindingStatus == '0'" color="blue">待绑定</a-tag>
        <template v-else-if="vdata.operateResult.bindingStatus == '1'">
          <a-tag color="orange">审核中</a-tag>
          <a-button type="primary" size="small" @click="bindQueryFunc(true)">绑定结果查询</a-button>
        </template>
        <a-tag v-else-if="vdata.operateResult.bindingStatus == '2'" color="error">绑定失败</a-tag>
        <a-tag v-else-if="vdata.operateResult.bindingStatus == '3'" color="success">绑定成功</a-tag>
      </a-descriptions-item>

      <a-descriptions-item v-if="vdata.operateResult.bindingStatus == '0'" :label="'绑定到渠道商户号：' + vdata.operateResult.channelMchNo">
        <a-button type="primary" size="small" @click="bindFunc">点此绑定</a-button>
      </a-descriptions-item>

      <a-descriptions-item v-if="vdata.operateResult.bindingStatus == '3'" layout="vertical" label="输入原渠道商户号解绑" :labelStyle="{ alignItems: 'center' }">
        <a-input v-model:value="vdata.oldChannelMchNo" placeholder="请输入原渠道商户号" style="width: 200px;" />
      </a-descriptions-item>
      <a-descriptions-item v-if="vdata.operateResult.bindingStatus == '3'" layout="vertical" label="">
        <a-button type="primary" size="small" @click="unbindFunc">点此解绑</a-button>
      </a-descriptions-item>
    </a-descriptions>
    <a-result v-else title="无需绑定" />
  </a-drawer>
</template>

<script setup lang="ts">
import { API_URL_DIVISION_RECEIVER, req, $divisionReceiverOperate } from '@/api/manage'
import { reactive, getCurrentInstance } from 'vue'

const { $infoBox, $mobile, $getOriginIfCode } = getCurrentInstance()!.appContext.config.globalProperties

const vdata:any = reactive({
  confirmLoading: false, // 显示确定按钮loading图标
  isShow: false, // 是否显示弹层/抽屉
  saveObject: {} as any, // 数据对象
  channelAccNo: {} as any, // 数据对象
  recordId: null, // 更新对象ID
})
 
function show(recordId) { // 弹层打开事件
  vdata.saveObject = {} // 数据清空
  vdata.confirmLoading = false // 关闭loading
  vdata.recordId = recordId
  bindQueryFunc(false)
}
// 绑定查询
function bindQueryFunc(loading) {
  $divisionReceiverOperate('bindQuery', vdata.recordId, undefined).then(res => {
    if (loading) {
      if (res.operateResult.bindingStatus == vdata.operateResult.bindingStatus) {
        return $infoBox.message.success('状态无变化')
      }
    }

    vdata.saveObject = res

    if (res.operateResult) {
      vdata.operateResult = res.operateResult
      vdata.oldChannelMchNo = res.operateResult.channelMchNo
    }
    
    vdata.isShow = true
  })
}
// 绑定
function bindFunc() {
  $divisionReceiverOperate('bind', vdata.recordId, undefined).then(res => {
    $infoBox.message.success('操作成功')
    bindQueryFunc(false)
  })
}
// 绑定
function unbindFunc() {
  if (!vdata.oldChannelMchNo) {
    return $infoBox.message.error('请输入原渠道商户号')
  }
  $divisionReceiverOperate('unbind', vdata.recordId, { oldChannelMchNo: vdata.oldChannelMchNo }).then(res => {
    $infoBox.message.success('解绑成功')
    bindQueryFunc(false)
  })
}

defineExpose({show})
</script>
