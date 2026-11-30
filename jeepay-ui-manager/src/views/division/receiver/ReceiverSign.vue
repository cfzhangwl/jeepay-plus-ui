<template>
  <a-drawer
    v-model:visible="vdata.isShow"
    title="签约"
    :width="$mobile() ? '80%' : '30%'"
    :maskClosable="false"
    @close="vdata.isShow = false"
  >
    <a-descriptions v-if="$getOriginIfCode(vdata.saveObject.ifCode) == 'jlpay'" :column="1">
      <a-descriptions-item label="扫码签约">
        <QrcodeVue v-if="vdata.channelAccNo.signUrl" :value="vdata.channelAccNo.signUrl" :size="150" class="qrcode" />
      </a-descriptions-item>
      <a-descriptions-item label="签约链接">
        {{ vdata.channelAccNo.signUrl }}
      </a-descriptions-item>
      <a-descriptions-item label="签约状态">
        <a-tag v-if="vdata.channelAccNo.state == 'SIGN'" color="orange">待签约</a-tag>
        <a-tag v-else-if="vdata.channelAccNo.state == 'SIGN_FINISH'" color="green">签约成功</a-tag>
        <a-tag v-else-if="vdata.channelAccNo.state == 'SIGN_FAILED'" color="red">签约失败</a-tag>
        <a-tag v-else-if="vdata.channelAccNo.state == 'BIND_ING'" color="orange">绑定中</a-tag>
        <a-tag v-else-if="vdata.channelAccNo.state == 'BIND_SUCCESS'" color="green">绑定成功</a-tag>
        <a-tag v-else-if="vdata.channelAccNo.state == 'BIND_FAILED'" color="red">绑定失败</a-tag>
      </a-descriptions-item>
    </a-descriptions>
    <a-descriptions v-else-if="$getOriginIfCode(vdata.saveObject.ifCode) == 'yeepay'" :column="1">
      <a-descriptions-item label="签约状态">
        <a-tag v-if="vdata.channelAccNo.state == 'SIGN'" color="orange">待签约</a-tag>
        <a-tag v-else-if="vdata.channelAccNo.state == 'SIGN_FINISH'" color="green">签约成功</a-tag>
        <a-tag v-else-if="vdata.channelAccNo.state == 'SIGN_FAILED'" color="red">签约失败</a-tag>
        <a-tag v-else-if="vdata.channelAccNo.state == 'BIND_ING'" color="orange">绑定中</a-tag>
        <a-tag v-else-if="vdata.channelAccNo.state == 'BIND_SUCCESS'" color="green">绑定成功</a-tag>
        <a-tag v-else-if="vdata.channelAccNo.state == 'BIND_FAILED'" color="red">绑定失败</a-tag>
      </a-descriptions-item>

      <a-descriptions-item label="入账方签约">
        <QrcodeVue v-if="vdata.channelAccNo.signUrl" :value="JSON.parse(vdata.channelAccNo.signUrl).receiverSignUrl" :size="150" class="qrcode" />
      </a-descriptions-item>
      <a-descriptions-item label="入账方签约链接">
        {{ JSON.parse(vdata.channelAccNo.signUrl).receiverSignUrl }}
      </a-descriptions-item>

      <a-descriptions-item label="商户签约">
        <QrcodeVue v-if="vdata.channelAccNo.signUrl" :value="JSON.parse(vdata.channelAccNo.signUrl).merchantSignUrl" :size="150" class="qrcode" />
      </a-descriptions-item>
      <a-descriptions-item label="商户签约链接">
        {{ JSON.parse(vdata.channelAccNo.signUrl).merchantSignUrl }}
      </a-descriptions-item>
    </a-descriptions>

    <a-descriptions v-else-if="$getOriginIfCode(vdata.saveObject.ifCode) == 'qtopay'">
      <a-descriptions-item label="签约链接">
        {{ vdata.signUrl }}
      </a-descriptions-item>
    </a-descriptions>

    <template v-else-if="$getOriginIfCode(vdata.saveObject.ifCode) == 'terpay'">
      <a-alert message="出款方一年内完成过认证签署的，后续签约仅需入账方签署" type="info" show-icon style="margin-bottom: 15px;" />

      <a-descriptions :column="1">
        <a-descriptions-item label="签约状态">
          <a-tag v-if="vdata.channelBindResult.state == 'SIGN'" color="orange">待签约</a-tag>
          <a-tag v-else-if="vdata.channelBindResult.state == 'SIGN_FINISH'" color="green">签约成功</a-tag>
          <a-tag v-else-if="vdata.channelBindResult.state == 'SIGN_FAILED'" color="red">签约失败</a-tag>
          <a-tag v-else-if="vdata.channelBindResult.state == 'BIND_ING'" color="orange">绑定中</a-tag>
          <a-tag v-else-if="vdata.channelBindResult.state == 'BIND_SUCCESS'" color="green">绑定成功</a-tag>
          <a-tag v-else-if="vdata.channelBindResult.state == 'BIND_FAILED'" color="red">绑定失败</a-tag>
        </a-descriptions-item>

        <a-descriptions-item label="入账方小程序签约">
          <QrcodeVue v-if="getSignUrl('liteSignUrl')" :value="getSignUrl('liteSignUrl')" :size="150" class="qrcode" />
          <span v-else>无需签约</span>
        </a-descriptions-item>
        <a-descriptions-item label="入账方小程序签约链接">
          {{ getSignUrl('liteSignUrl') || '-' }}
        </a-descriptions-item>

        <a-descriptions-item label="入账方H5签约">
          <QrcodeVue v-if="getSignUrl('h5SignUrl')" :value="getSignUrl('h5SignUrl')" :size="150" class="qrcode" />
          <span v-else>无需签约</span>
        </a-descriptions-item>
        <a-descriptions-item label="入账方H5签约链接">
          {{ getSignUrl('h5SignUrl') || '-' }}
        </a-descriptions-item>
      </a-descriptions>

      <a-divider />

      <a-descriptions :column="1">
        <a-descriptions-item label="出款方小程序签约">
          <QrcodeVue v-if="getSignUrl('silentLiteSignUrl')" :value="getSignUrl('silentLiteSignUrl')" :size="150" class="qrcode" />
          <span v-else>无需签约</span>
        </a-descriptions-item>
        <a-descriptions-item label="出款方小程序签约链接">
          {{ getSignUrl('silentLiteSignUrl') || '-' }}
        </a-descriptions-item>

        <a-descriptions-item label="出款方H5签约">
          <QrcodeVue v-if="getSignUrl('silentH5SignUrl')" :value="getSignUrl('silentH5SignUrl')" :size="150" class="qrcode" />
          <span v-else>无需签约</span>
        </a-descriptions-item>
        <a-descriptions-item label="出款方H5签约链接">
          {{ getSignUrl('silentH5SignUrl') || '-' }}
        </a-descriptions-item>
      </a-descriptions>
    </template>

    <a-result v-else title="无需签约" />
  </a-drawer>
</template>

<script setup lang="ts">
import { API_URL_DIVISION_RECEIVER, req } from '@/api/manage'
import { reactive, getCurrentInstance } from 'vue'
import QrcodeVue from 'qrcode.vue'
const { $getOriginIfCode, $mobile } = getCurrentInstance()!.appContext.config.globalProperties

const vdata = reactive({
  confirmLoading: false, // 显示确定按钮loading图标
  isShow: false, // 是否显示弹层/抽屉
  saveObject: {} as any, // 数据对象
  channelAccNo: {} as any, // 数据对象
  recordId: null, // 更新对象ID
  signUrl:null,//签约地址
  channelBindResult: {} as any// 签约绑定信息
})
 
function show(recordId) { // 弹层打开事件
  vdata.saveObject = {} // 数据清空
  vdata.channelAccNo = {} // 数据清空
  vdata.channelBindResult = {} // 数据清空
  vdata.signUrl = null // 数据清空
  vdata.confirmLoading = false // 关闭loading
  vdata.recordId = recordId

  // 查询账号信息
  req.getById(API_URL_DIVISION_RECEIVER, recordId).then(res => {
    vdata.saveObject = res

    if (res.channelAccNo) {
      vdata.channelAccNo = JSON.parse(res.channelAccNo)
    }
    if (res.channelBindResult) {
      vdata.channelBindResult = JSON.parse(res.channelBindResult)
      vdata.signUrl = vdata.channelBindResult.splitSignUrl
    }
  })
  vdata.isShow = true
}

// 读取国通签约链接，空返回''
function getSignUrl(key) {
  if (!vdata.channelBindResult.signUrl) return ''
  return JSON.parse(vdata.channelBindResult.signUrl)[key] || ''
}

defineExpose({show})
</script>
