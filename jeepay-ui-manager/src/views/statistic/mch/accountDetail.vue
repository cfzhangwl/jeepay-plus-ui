<template>
  <a-drawer 
    v-model:visible="vdata.visible" 
    :destroyOnClose="true" 
    :title="'统计明细'" 
    :body-style="{ paddingBottom: '80px' }" 
    width="80%"
    @close="onClose"
  >
    <a-tabs v-model:activeKey="vdata.activeKey" :size="'large'">
      <a-tab-pane v-if="$access('ENT_STATISTIC_MCH_STORE')" key="1" tab="门店统计">
        <accountDetailPane :method="'store'" :tableColumns="tableStoreColumns" :mchNo="vdata.mchNo" :date="vdata.date" />
      </a-tab-pane>
      <a-tab-pane v-if="$access('ENT_STATISTIC_MCH_WAY')" key="2" tab="支付方式统计">
        <accountDetailPane :method="'wayCode'" :tableColumns="tableWayCodeColumns" :mchNo="vdata.mchNo" :date="vdata.date" />
      </a-tab-pane>
      <a-tab-pane v-if="$access('ENT_STATISTIC_MCH_TYPE')" key="3" tab="支付类型统计">
        <accountDetailPane :method="'wayCodeType'" :tableColumns="tableChannelColumns" :mchNo="vdata.mchNo" :date="vdata.date" />
      </a-tab-pane>
    </a-tabs>
  </a-drawer>
</template>

<script lang="ts" setup>
import { reactive, ref, nextTick, getCurrentInstance } from 'vue'
import accountDetailPane from './accountDetailPane.vue'
const { $infoBox,$access } = getCurrentInstance()!.appContext.config.globalProperties
const vdata: any = reactive({
  visible: false,
  mchNo: '',
  activeKey: '1',
  date: ''
})
// 门店表头
let tableStoreColumns = reactive([
  { key: 'storeName', title: '门店名称', dataIndex: 'storeName', width: 200, minWidth: 150, maxWidth: 250 },
  { key: 'storeId', title: '门店ID', dataIndex: 'storeId', width: 140, minWidth: 140, maxWidth: 170 },
  { key: 'allAmount', title: '成交金额', tooltipTitle: '支付成功的订单金额，包含部分退款及全额退款的订单', dataIndex: 'allAmount', width: 120, minWidth: 120},
  { key: 'payAmount', title: '实收金额', tooltipTitle: '实收金额=成交金额-手续费-退款金额+手续费回退', dataIndex: 'payAmount', width: 120, minWidth: 120},
  { key: 'fee', title: '手续费', tooltipTitle: '成交订单产生的手续费金额' , dataIndex: 'fee', width: 120, minWidth: 120},
  { key: 'refundAmount', title: '退款金额', dataIndex: 'refundAmount', width: 100, minWidth: 100, maxWidth: 130},
  { key: 'refundFee', title: '手续费回退', tooltipTitle: '退款订单产生的手续费退费金额' , dataIndex: 'refundFee', width: 120, minWidth: 120},
  { key: 'refundCount', title: '退款笔数', tooltipTitle: '实际退款订单笔数，若一笔已成交订单退款多次，则计多次', dataIndex: 'refundCount', width: 100, minWidth: 100, maxWidth: 130},
  { key: 'payCount', title: '成交/总笔数', dataIndex: 'payCount', width: 160, minWidth: 160, maxWidth: 160 },
  { key: 'round', title: '成功率', tooltipTitle: '成交笔数与总订单笔数除得的百分比', dataIndex: 'round', width: 100, minWidth: 100, maxWidth: 130},
])
// 支付方式表头
let tableWayCodeColumns = reactive([
  { key: 'wayCode', title: '支付代码', dataIndex: 'wayCode', width: 140, minWidth: 140, maxWidth: 170 },
  { key: 'wayName', title: '支付名称', dataIndex: 'wayName', width: 200, minWidth: 150, maxWidth: 250 },
  { key: 'allAmount', title: '成交金额', tooltipTitle: '支付成功的订单金额，包含部分退款及全额退款的订单', dataIndex: 'allAmount', width: 120, minWidth: 120},
  { key: 'payAmount', title: '实收金额', tooltipTitle: '实收金额=成交金额-手续费-退款金额+手续费回退', dataIndex: 'payAmount', width: 120, minWidth: 120},
  { key: 'refundAmount', title: '退款金额', dataIndex: 'refundAmount', width: 100, minWidth: 100, maxWidth: 130},
  { key: 'refundCount', title: '退款笔数', tooltipTitle: '实际退款订单笔数，若一笔已成交订单退款多次，则计多次', dataIndex: 'refundCount', width: 100, minWidth: 100, maxWidth: 130},
  { key: 'payCount', title: '成交/总笔数', dataIndex: 'payCount', width: 160, minWidth: 160, maxWidth: 160 },
  { key: 'round', title: '成功率', tooltipTitle: '成交笔数与总订单笔数除得的百分比', dataIndex: 'round', width: 100, minWidth: 100, maxWidth: 130},
])
// 支付类型（渠道）表头
let tableChannelColumns = reactive([
  { key: 'wayType', title: '支付类型代码', dataIndex: 'wayType', width: 140, minWidth: 140, maxWidth: 170 },
  { key: 'wayTypeName', title: '支付类型名称', width: 140, minWidth: 140, maxWidth: 170 },
  { key: 'allAmount', title: '成交金额', tooltipTitle: '支付成功的订单金额，包含部分退款及全额退款的订单', dataIndex: 'allAmount', width: 120, minWidth: 120},
  { key: 'payAmount', title: '实收金额', tooltipTitle: '实收金额=成交金额-手续费-退款金额+手续费回退', dataIndex: 'payAmount', width: 120, minWidth: 120},
  { key: 'refundAmount', title: '退款金额', dataIndex: 'refundAmount', width: 100, minWidth: 100, maxWidth: 130},
  { key: 'refundCount', title: '退款笔数', tooltipTitle: '实际退款订单笔数，若一笔已成交订单退款多次，则计多次', dataIndex: 'refundCount', width: 100, minWidth: 100, maxWidth: 130},
  { key: 'payCount', title: '成交/总笔数', dataIndex: 'payCount', width: 160, minWidth: 160, maxWidth: 160 },
  { key: 'round', title: '成功率', tooltipTitle: '成交笔数与总订单笔数除得的百分比', dataIndex: 'round', width: 100, minWidth: 100, maxWidth: 130},
])

function show(recordId, date) { // 弹层打开事件
  vdata.activeKey = '1'
  vdata.mchNo = recordId
  vdata.date = date

  if($access('ENT_STATISTIC_MCH_TYPE')){
    vdata.activeKey = '3'
  }
  if($access('ENT_STATISTIC_MCH_WAY')){
    vdata.activeKey = '2'
  }
  if($access('ENT_STATISTIC_MCH_STORE')){
    vdata.activeKey = '1'
  }

  nextTick(() => vdata.visible = true)
}

function onClose() {
  vdata.visible = false
}

defineExpose({
  show //抛出show函数给父组件
})
</script>
