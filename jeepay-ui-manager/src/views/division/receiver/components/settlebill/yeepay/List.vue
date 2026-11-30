<template>
  <div>
    <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="onReset">
      <JeepayDateRangePicker
        ref="dateRangePicker"
        v-model:value="vdata.searchData['queryDateRange']"
        :limitDays="30"
        :allowEmpty="[false, false]"
        :allTimeIsShow="false"
        style="width: 350px;"
      />
      <JeepaySelect v-model:value="vdata.searchData.accountType" placeholder="账户类型">
        <a-select-option :value="undefined">全部</a-select-option>
        <a-select-option value="FUND_ACCOUNT">资金账户</a-select-option>
        <a-select-option value="SETTLE_ACCOUNT">待结算账户</a-select-option>
        <a-select-option value="DIVIDE_ACCOUNT">待分账账户</a-select-option>
        <a-select-option value="DIVIDE_TRANSIT_ACCOUNT">分账在途账户</a-select-option>
        <a-select-option value="FEE_ACCOUNT">手续费账户</a-select-option>
        <a-select-option value="BASIC_ACCOUNT">基本账户</a-select-option>
      </JeepaySelect>
      <JeepaySelect v-model:value="vdata.searchData.trxCode" placeholder="业务类型">
        <a-select-option :value="undefined">全部</a-select-option>
        <a-select-option value="1001">收单</a-select-option>
        <a-select-option value="1002">分账</a-select-option>
        <a-select-option value="1003">分账退回</a-select-option>
        <a-select-option value="1004">退款</a-select-option>
        <a-select-option value="2004">提现</a-select-option>
        <a-select-option value="4001">结算</a-select-option>
        <a-select-option value="2099">余额分账</a-select-option>
      </JeepaySelect>
    </JeepaySearchForm>

    <!-- 列表渲染 -->
    <JeepayTable
      ref="infoTable"
      :initData="true"
      :reqTableDataFunc="reqTableDataFunc"
      :tableColumns="tableColumns"
      :searchData="vdata.searchData"
      rowKey="accountTime"
      @btnLoadClose="vdata.btnLoading=false"
    >
      <template #bodyCell="{column,record}">
        <template v-if="column.key === 'orderId'">
          <div>商户：{{ record.orderId }}</div>
          <div>易宝：{{ record.trxFlowNo }}</div>
        </template>
        <template v-if="column.key === 'payeeAccountNo'">
          <template v-if="record.payeeAccountNo">
            <div>账号:{{ record.payeeAccountNo }}</div>
            <div>名称:{{ record.payeeAccountName }}</div>
          </template>
          <div v-else>-</div>
        </template>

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

const props = defineProps({
  recordId: { type: Number, default: null },
})

const tableColumns = reactive([
  { key: 'accountTime', dataIndex: 'accountTime', title: '记账时间' },
  { key: 'accountType', dataIndex: 'accountType', title: '账户类型' },
  { key: 'trxCode', dataIndex: 'trxCode', title: '业务类型' },
  { key: 'orderId', dataIndex: 'orderId', title: '订单号' },
  { key: 'trxTime', dataIndex: 'trxTime', title: '交易时间', defaultHidden: true },
  { key: 'fee', dataIndex: 'fee', title: '手续费' },
  { key: 'income',  dataIndex: 'income', title: '收入金额' },
  { key: 'expenditure',  dataIndex: 'expenditure', title: '支出金额' },
  { key: 'balance',  dataIndex: 'balance', title: '账户余额' },
  { key: 'payeeAccountNo', dataIndex: 'payeeAccountNo', title: '收款方账号' },
  { key: 'remark', dataIndex: 'remark', title: '备注', customRender: ({text}) => text ? text : '-' },
])

const infoTable = ref()
const dateRangePicker = ref()

const vdata  : any =  reactive({
  tableColumns: tableColumns,
  searchData: { queryDateRange: 'near2now_30' } as any,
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