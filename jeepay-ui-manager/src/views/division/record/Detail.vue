<!-- 详情抽屉 -->
<template>
  <a-drawer
    v-model:visible="vdata.visible"
    :width="$mobile() ? '80%' : '50%'"
    :closable="true"
    title="记录详情"
    @close="vdata.visible = false"
  >
    <a-row justify="space-between" type="flex" :gutter="16">
      <a-col :md="12"><a-descriptions><a-descriptions-item label="分账记录单号">{{ vdata.detailData.recordId }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="分账批次号">{{ vdata.detailData.batchOrderId }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="上游分账明细单号">{{ vdata.detailData.channelReceiverOrderId }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="上游分账批次号">{{ vdata.detailData.channelBatchOrderId }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="商户号">{{ vdata.detailData.mchNo }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="应用AppID">{{ vdata.detailData.appId }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="所属渠道">{{ vdata.detailData.ifName }}({{ vdata.detailData.ifCode }})</a-descriptions-item></a-descriptions></a-col>
      <a-col v-if="vdata.detailData.mchDivisionNo" :md="12"><a-descriptions><a-descriptions-item label="商户分账单号">{{ vdata.detailData.mchDivisionNo }}</a-descriptions-item></a-descriptions></a-col>
      <a-col v-if="vdata.detailData.divisionWay=='ORDER'" :md="12"><a-descriptions><a-descriptions-item label="支付订单号">{{ vdata.detailData.payOrderId }}</a-descriptions-item></a-descriptions></a-col>
      <a-col v-if="vdata.detailData.divisionWay=='ORDER'" :md="12"><a-descriptions><a-descriptions-item label="支付订单渠道支付订单号">{{ vdata.detailData.payOrderChannelOrderNo }}</a-descriptions-item></a-descriptions></a-col>
      <a-col v-if="vdata.detailData.divisionWay=='ORDER'" :md="12"><a-descriptions><a-descriptions-item label="订单金额">{{ vdata. detailData.payOrderAmount / 100 }}元</a-descriptions-item></a-descriptions></a-col>
      <a-col v-if="vdata.detailData.divisionWay=='ORDER'" :md="12">
        <a-descriptions>
          <a-descriptions-item label="分账基数（首次）">
            {{ vdata.detailData.payOrderDivisionAmount / 100 }}元
            {{ vdata.detailData.calBaseAmountType == 'ORDER_AMOUNT' ? '（订单金额-退款金额）' : '（订单金额-手续费-退款金额）' }}
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="状态">
            <a-tag v-if="vdata.detailData.state == 1" color="green">分账成功</a-tag>
            <a-tag v-if="vdata.detailData.state == 2" color="volcano">分账失败</a-tag>
            <a-tag v-if="vdata.detailData.state == 3" color="orange">待分账</a-tag>
            <a-tag v-if="vdata.detailData.state == 4" color="orange">分账中</a-tag>
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12">
        <a-descriptions>
          <a-descriptions-item label="分账类型">
            <a-tag v-if="vdata.detailData.divisionWay == 'ORDER'" color="pink">订单分账</a-tag>
            <a-tag v-else-if="vdata.detailData.divisionWay == 'BALANCE'" color="purple">余额分账</a-tag>
          </a-descriptions-item>
        </a-descriptions>
      </a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="分账接收方ID">{{ vdata.detailData.receiverId }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="账号别名">{{ vdata.detailData.receiverAlias }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="账号类型">{{ vdata.detailData.accType == 0 ? '个人' : '商户' }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="渠道账号">{{ vdata.detailData.channelAccNo }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="接收账号">{{ vdata.detailData.accNo }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="接收账号名称">{{ vdata.detailData.accName }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="分账关系类型">{{ vdata.detailData.relationType }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="分账关系类型名称">{{ vdata.detailData.relationTypeName }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="分账比例">{{ (vdata.detailData.divisionProfit * 100).toFixed(2) }}%</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="分账金额（首次）">{{ (vdata.detailData.calDivisionAmount / 100).toFixed(2) }}元</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12" />
      <a-col :md="12"><a-descriptions><a-descriptions-item label="分账手续费">{{ (vdata.detailData.mchDivisionFeeAmount / 100).toFixed(4) }}元</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="分账手续费费率">{{ vdata.detailData.mchDivisionFeeRate }}</a-descriptions-item></a-descriptions></a-col>

      <a-col :sm="24"><a-descriptions><a-descriptions-item label="分账备注">{{ vdata.detailData.remark }}</a-descriptions-item></a-descriptions></a-col>

      <a-col :md="12"><a-descriptions><a-descriptions-item label="创建时间">{{ vdata.detailData.createdAt }}</a-descriptions-item></a-descriptions></a-col>
      <a-col :md="12"><a-descriptions><a-descriptions-item label="更新时间">{{ vdata.detailData.updatedAt }}</a-descriptions-item></a-descriptions></a-col>
    </a-row>
    <a-divider />
    <a-row v-if="vdata.detailData.errMsg" justify="start" type="flex">
      <a-col :sm="24">
        <span style="color: black;">失败原因：</span>
        <a-form-item>
          <a-textarea v-model:value="vdata.detailData.errMsg" type="textarea" disabled="disabled" :rows="4" style="color: black;margin-top: 10px" />
        </a-form-item>
      </a-col>
    </a-row>
    <a-row justify="start" type="flex">
      <a-col :sm="24">
        <span style="color: black;">上游返回数据包：</span>
        <a-form-item>
          <a-textarea v-model:value="vdata.detailData.channelRespResult" type="textarea" disabled="disabled" :rows="4" style="color: black;margin-top: 10px" />
        </a-form-item>
      </a-col>
    </a-row>
  </a-drawer>
</template>
<script setup lang="ts">
import { API_URL_PAY_ORDER_DIVISION_RECORD_LIST, req } from '@/api/manage'
import { reactive, getCurrentInstance } from 'vue'
import { prcessChannelAccNo } from '@/components/JeepayUIComponents/util/divisionUtil.js'
const { $mobile } = getCurrentInstance()!.appContext.config.globalProperties

    const vdata =  reactive({
      visible: false,
      detailData: {} as any
    })

    defineExpose({show})
    function show (recordId) {
     
      req.getById(API_URL_PAY_ORDER_DIVISION_RECORD_LIST, recordId).then(res => {
        prcessChannelAccNo([res])
        vdata.detailData = res
      })
      vdata.visible = true
    }

</script>
