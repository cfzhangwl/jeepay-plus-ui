<template>
  <div>
    <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="onReset">
      <JeepayDateRangePicker
        ref="dateRangePicker"
        v-model:value="vdata.searchData['queryDateRange']"
        customDateRangeType="date"
        :limitDays="30"
        :allowEmpty="[false, false]"
        :allTimeIsShow="false"
        style="width: 350px;"
      />
      <jeepay-text-up v-model:value="vdata.searchData.channelAccNo" placeholder="接收方账号" />
    </JeepaySearchForm>

    <!-- 列表渲染 -->
    <JeepayTable
      ref="infoTable"
      :initData="true"
      :reqTableDataFunc="reqTableDataFunc"
      :tableColumns="tableColumns"
      :searchData="vdata.searchData"
      :paginationShow="false"
      rowKey="bill_date"
      @btnLoadClose="vdata.btnLoading=false"
    >
      <template #bodyCell="{column,record}">
        <template v-if="column.key == 'pay_amt'">{{ (record.pay_amt / 100).toFixed(2) }}</template>
        <template v-if="column.key == 'refund_amount'">{{ !record.refund_amount ? '-' : (record.refund_amount / 100).toFixed(2) }}</template>
        <template v-if="column.key == 'pay_status'">
          <div v-if="record.pay_status == 0"><a-badge status="blue" text="待结算" /></div>
          <div v-else-if="record.pay_status == 1"><a-badge status="green" text="结算成功" /></div>
          <div v-else-if="record.pay_status == 2"><a-badge status="error" text="结算失败" /></div>
          <div v-else-if="record.pay_status == 3"><a-badge status="purple" text="无需结算" /></div>
          <div v-else><a-badge status="warning" text="未知" /></div>
        </template>
      </template>
    </JeepayTable>
  </div>
</template>
<script lang="ts" setup>
import { $divisionReceiverSettleBillQuery } from '@/api/manage'
import { reactive,ref } from 'vue'
import { prcessChannelAccNo } from '@/components/JeepayUIComponents/util/divisionUtil.js'

const props = defineProps({
  recordId: { type: Number, default: null },
  channelAccNo: { type: String, default: null },
})

const tableColumns = reactive([
  { key: 'bill_date', dataIndex: 'bill_date', title: '结算时间' },
  { key: 'pay_amt', dataIndex: 'pay_amt', title: '金额' },
  { key: 'pay_status', dataIndex: 'pay_status', title: '状态', align: 'center' },
  { key: 'settle_account', dataIndex: 'settle_account', title: '结算账户' },
  { key: 'remark', dataIndex: 'remark', title: '备注' },
  { key: 'trans_count', dataIndex: 'trans_count', title: '交易笔数' },
  { key: 'refund_amount',  dataIndex: 'refund_amount', title: '退票金额' },
  { key: 'return_date', dataIndex: 'return_date', title: '退票日期', customRender: ({text}) => text ? text : '-' },
  { key: 'return_reason', dataIndex: 'return_reason', title: '退票原因', customRender: ({text}) => text ? text : '-'  },
  { key: 'account_no', dataIndex: 'account_no', title: '退票卡号', customRender: ({text}) => text ? text : '-' },
])

const infoTable = ref()
const dateRangePicker = ref()

const vdata  : any =  reactive({
  tableColumns: tableColumns,
  searchData: { queryDateRange: 'near2now_30', channelAccNo: prcessChannelAccNo([{ channelAccNo: props.channelAccNo, ifCode: 'jlpay' }]) } as any,
  btnLoading: false,
})

function onReset(){
  dateRangePicker.value.returnSelectModel()
  vdata.searchData = { queryDateRange: 'near2now_30' }
}

// 请求table接口数据
function reqTableDataFunc(params) {
  return $divisionReceiverSettleBillQuery(props.recordId, params)
}

function searchFunc () { // 点击【查询】按钮点击事件
  vdata.btnLoading = true // 打开查询按钮上的loading
  infoTable.value.refTable(true)
}
</script>
<style>
.icon-style{
 
 /* background-color: black; */
 border-radius: 5px;
 padding-left: 2px;
 padding-right: 2px;
}
.icon{
 width: 15px;
 height: 14px;
 margin-bottom: 3px;
}
</style>