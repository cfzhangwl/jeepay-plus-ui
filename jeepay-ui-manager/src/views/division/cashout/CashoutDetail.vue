<template>
  <a-drawer
    v-model:visible="vdata.visible"
    :title=" true ? '提现单详情' : '' "
    :body-style="{ paddingBottom: '80px' }"
    :width="$mobile() ? '80%' : '40%'"
    @close="onClose"
  >
    <a-row justify="space-between" type="flex" :gutter="16">
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="提现单号">
            {{ vdata.detailData.rid }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="商户提现单号">
            {{ vdata.detailData.mchOrderNo }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="支付接口">
            {{ vdata.detailData.ifCode }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="商户号">
            {{ vdata.detailData.mchNo }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="商户名称">
            {{ vdata.detailData.mchName }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="应用APPID">
            {{ vdata.detailData.appId }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="服务商号">
            {{ vdata.detailData.isvNo }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="提现金额">
            {{ (vdata.detailData.cashoutAmount/100).toFixed(2) }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <!-- 现在分账接收方的提现，固定存了0 -->
      <!-- <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="提现前余额">
            {{ (vdata.detailData.currentBalance/100).toFixed(2) }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col> -->
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="提现状态">
            {{ vdata.detailData.state == 0 ? '提现单创建' : vdata.detailData.state == 1 ? '提现中' : vdata.detailData.state == 2 ? '提现成功' : vdata.detailData.state == 3 ? '提现失败' : '未知' }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="渠道提现单ID">
            {{ vdata.detailData.channelRid }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="渠道子商户号">
            {{ vdata.detailData.channelSubMchId }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col v-if="vdata.detailData.payOrderId" :md="12">
        <a-descriptions>
          <a-descriptions-item label="支付订单号">
            {{ vdata.detailData.payOrderId }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col v-if="vdata.detailData.successTime" :md="12">
        <a-descriptions>
          <a-descriptions-item label="提现成功时间">
            {{ vdata.detailData.successTime }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col v-if="vdata.detailData.bankName" :md="12">
        <a-descriptions>
          <a-descriptions-item label="提现银行名称">
            {{ vdata.detailData.bankName }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col v-if="vdata.detailData.bankAccount" :md="12">
        <a-descriptions>
          <a-descriptions-item label="提现银行账户">
            {{ vdata.detailData.bankAccount }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col v-if="vdata.detailData.bankAccountName" :md="12">
        <a-descriptions>
          <a-descriptions-item label="提现银行账户名称">
            {{ vdata.detailData.bankAccountName }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col v-if="vdata.detailData.createdUid" :md="12">
        <a-descriptions>
          <a-descriptions-item label="创建者用户ID">
            {{ vdata.detailData.createdUid }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col v-if="vdata.detailData.createdBy" :md="12">
        <a-descriptions>
          <a-descriptions-item label="创建人名称">
            {{ vdata.detailData.createdBy }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="创建时间">
            {{ vdata.detailData.createdAt }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="更新时间">
            {{ vdata.detailData.updatedAt }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col v-if="vdata.detailData.remark" :sm="24">
        <a-form-item label="备注">
          <a-textarea
            v-model:value="vdata.detailData.remark"
            disabled="disabled"
            :rows="3"
          />
        </a-form-item>
      </a-col>
      <a-col v-if="vdata.detailData.errCode" :md="12">
        <a-descriptions>
          <a-descriptions-item label="渠道错误码">
            {{ vdata.detailData.errCode }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col v-if="$getOriginIfCode(vdata.detailData.ifCode) == 'yeepay'" :md="12">
        <a-descriptions>
          <a-descriptions-item label="渠道账户类型">
            <span v-if="!vdata.detailData.channelExtra || vdata.detailData.channelExtra == 'SETTLE_ACCOUNT'">待结算账户</span>
            <span v-else-if="vdata.detailData.channelExtra == 'FUND_ACCOUNT'">资金账户</span>
            <span v-else-if="vdata.detailData.channelExtra == 'MARKET_ACCOUNT'">营销账户</span>
            <span v-else-if="vdata.detailData.channelExtra == 'DIVIDE_ACCOUNT'">待分账账户</span>
            <span v-else-if="vdata.detailData.channelExtra == 'FEE_ACCOUNT'">手续费账户</span>
            <span v-else-if="vdata.detailData.channelExtra == 'SPECIAL_FUND_ACCOUNT'">专款账户</span>
            <span v-else>{{ vdata.detailData.channelExtra }}</span>
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      
      <a-col v-if="vdata.detailData.errMsg" :sm="24">
        <a-form-item label="渠道错误描述">
          <a-textarea
            v-model:value="vdata.detailData.errMsg"
            disabled="disabled"
            :rows="3"
          />
        </a-form-item>
      </a-col>
    </a-row>
  </a-drawer>
</template>

<script lang="ts" setup>
import { API_URL_DIVISION_CASHOUT_RECORD_LIST, req } from '@/api/manage'
import { reactive, getCurrentInstance } from 'vue'
const { $getOriginIfCode, $mobile } = getCurrentInstance()!.appContext.config.globalProperties

const vdata:any = reactive({
  btnLoading: false,
  detailData: {}, // 数据对象
  recordId: null, // 更新对象ID
  visible: false, // 是否显示弹层/抽屉
})

function show (recordId) { // 弹层打开事件
  
  vdata.recordId = recordId
  req.getById(API_URL_DIVISION_CASHOUT_RECORD_LIST, recordId).then(res => {
    vdata.detailData = res
  })
  vdata.visible = true
}
function onClose () {
  vdata.visible = false
}

defineExpose({
  show //抛出show函数给父组件
})
</script>
