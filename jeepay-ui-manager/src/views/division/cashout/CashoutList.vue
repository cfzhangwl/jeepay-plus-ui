<template>
  <page-header-wrapper>
    <a-card>
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="onReset">
        <JeepayDateRangePicker ref="dateRangePicker" v-model:value="vdata.searchData.queryDateRange" customDateRangeType="dateTime" />

        <jeepay-text-up v-model:value="vdata.searchData.rid" :placeholder="'提现单号'" />
        <jeepay-text-up v-model:value="vdata.searchData.mchOrderNo" :placeholder="'商户单号'" />

        <!-- <JeepayIfInfoSelect v-if="$access('ENT_PC_IF_DEFINE_LIST')" v-model:value="vdata.searchData.ifCode" :queryParams="{'state': 1, 'is_support_cashout': 1, 'is_open_cashout': 1}" /> -->

        <jeepay-text-up v-model:value="vdata.searchData.channelSubMchId" :placeholder="'渠道子商户号'" />
        <JeepaySearchInfoInput v-model:value="vdata.searchData.mchNo" placeholder="商户号" :textUpStyle="true" :onlyMchName="true" showType="MCH" />
        <JeepaySearchInfoInput v-model:value="vdata.searchData.appId" placeholder="应用AppId" :textUpStyle="true" :mchNoAndName="true" showType="MCH_APP" />
        <JeepaySelect v-model:value="vdata.searchData.state" placeholder="提现状态">
          <a-select-option :value="undefined">全部</a-select-option>
          <a-select-option value="0">提现单创建</a-select-option>
          <a-select-option value="1">提现中</a-select-option>
          <a-select-option value="2">提现成功</a-select-option>
          <a-select-option value="3">提现失败</a-select-option>
        </JeepaySelect>
      </JeepaySearchForm>
     
      <!-- 列表渲染 -->
      <JeepayTable
        ref="recordTable"
        :initData="false"
        :reqTableDataFunc="reqTableDataFunc"
        :tableColumns="tableColumns"
        :searchData="vdata.searchData"
        :rowSelection="{ ...rowSelection, selectedRowKeys: vdata.failRidList }"
        rowKey="rid"
        @btnLoadClose="vdata.btnLoading=false"
      >
        <template #topBtnSlot>
          <a-button v-if="$access('ENT_DIVISION_CASHOUT_RECORD_REISSUE')" type="primary" :disabled="vdata.failRidList.length === 0" @click="batchReissueFun"> 批量补单 </a-button>
        </template>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'rid'">
            <p>
              <span style="color:#729ED5;border-radius: 1px;padding: 3px 7px;height: auto;width: auto;">提现单号</span>
              <span style="font-weight: normal;">{{ record.rid }}</span>
            </p>
            <span>
              <span style="color:#86489f;border-radius: 1px;padding: 3px 7px;height: auto;width: auto;">商户单号</span>
              <span style="font-weight: normal;">{{ record.mchOrderNo }}</span>
            </span>
          </template>
          
          <template v-if="column.key === 'mch'">
            <p>{{ record.mchNo }}</p>
            <span>{{ record.mchName }}</span>
          </template>

          <template v-if="column.key === 'ifCode'">
            <p>{{ record.ifCode }}</p>
            <span>{{ record.ifName }}</span>
          </template>

          <template v-if="column.key === 'state'">
            <a-badge v-if="record.state == 0" status="default" text="提现单创建" />
            <a-badge v-else-if="record.state == 1" status="warning" text="提现中" />
            <a-badge v-else-if="record.state == 2" status="success" text="提现成功" /> 
            <a-badge v-else-if="record.state == 3" status="error" text="提现失败" /> 
            <a-tooltip v-if="record.failInfo && record.state == 3" :title="record.failInfo"><info-circle-outlined /></a-tooltip>
          </template>

          <template v-if="column.key === 'currentBalance'">￥{{ record.currentBalance ? (record.currentBalance/100).toFixed(2) : 0 }}</template>
          <template v-if="column.key === 'cashoutAmount'">￥{{ record.cashoutAmount ? (record.cashoutAmount/100).toFixed(2) : 0 }}</template>

          <template v-if="column.key === 'op'">
            <JeepayTableColumns>
              <a-button v-if="$access('ENT_CHANNEL_CASHOUT_RECORD_VIEW')" type="link" @click="detailFunc(record.rid)">详情</a-button>
              <a-button v-if="$access('ENT_DIVISION_CASHOUT_RECORD_REISSUE') && record.state == 3 && $getOriginIfCode(record.ifCode) == 'yeepay'" type="link" @click="reissueFun(record.rid)">补单</a-button>
            </JeepayTableColumns>
          </template>
        </template>
      </JeepayTable>
    </a-card>
    <!-- 详情页面组件  -->
    <InfoDetail ref="infoDetail" />
  </page-header-wrapper>
</template>

<script setup lang="ts">
import { API_URL_DIVISION_CASHOUT_RECORD_LIST, req } from '@/api/manage'
import {ref, reactive, onMounted, getCurrentInstance} from 'vue'
import InfoDetail from './CashoutDetail.vue'

const { $access, $getOriginIfCode, $infoBox } = getCurrentInstance()!.appContext.config.globalProperties

const tableColumns = reactive([
  { key: 'rid', title: '提现单号'},
  { key: 'mch', title: '商户'},
  { key: 'ifCode', title: '支付接口'},
  { dataIndex: 'channelSubMchId', title: '渠道子商户号'},
  // { key: 'currentBalance', title: '提现前余额', dataIndex: 'currentBalance'},
  { key: 'cashoutAmount', title: '提现金额', dataIndex: 'cashoutAmount'},
  { key: 'state', title: '状态'},
  { dataIndex: 'successTime', title: '成功时间'},
  { dataIndex: 'createdAt', title: '创建时间'},
  { key: 'op', title: '操作', fixed: 'right', align: 'center' }
])

const recordTable = ref()
const infoDetail = ref()
const dateRangePicker = ref()

const vdata = reactive({
  btnLoading: false,
  searchData: {queryDateRange: 'today'} as any,
  failRidList: [] as any, // 要补单的分账提现记录ID
}) as any

onMounted(() => {
  searchFunc()
})

// 请求table接口数据
function reqTableDataFunc (params) {
  return req.list(API_URL_DIVISION_CASHOUT_RECORD_LIST, params).then(res => { 
    clearSelect()
    return Promise.resolve(res)
  })
}
function searchFunc(toFirst = true) { // 点击【查询】按钮点击事件
  clearSelect()
  vdata.btnLoading = true // 打开查询按钮的loading
  recordTable.value.refTable(toFirst)
}
function detailFunc (recordId: any) { // 详情
    infoDetail.value.show(recordId)
}

function onReset(){
  //重置搜索内容
  clearSelect()
  dateRangePicker.value.returnSelectModel()
  vdata.searchData = { queryDateRange: 'today' }
}

// 控制 table 行选择
const rowSelection = { 
  onChange: (selectedRowKeys, selectedRows) => {
    vdata.selectedRows = selectedRows
    vdata.failRidList = selectedRowKeys
  },
  fixed: true,
  getCheckboxProps: (record) => {
    return {
      // 限制：提现单状态为提现失败， 且渠道为易宝及其易宝克隆
      disabled: !(record.state == 3 && $getOriginIfCode(record.ifCode) == 'yeepay')
    }
  }
}

function reissueFun(recordId) { // 业务通用【补单】 函数
  $infoBox.confirmDanger('是否执行补单操作？', '', () => {
    return req.updateById(API_URL_DIVISION_CASHOUT_RECORD_LIST + '/reissue', recordId, {}).then(res => {
        $infoBox.message.success('操作成功！')
        searchFunc(false)
    })
  }, () => {}, {cancelText: '取消', okText: '确认'})
}

function batchReissueFun() { // 业务通用【批量】 函数
  $infoBox.confirmDanger('是否执行批量补单操作？', '', () => {
    let selectedIds = vdata.failRidList.join(',')
    return req.updateById(API_URL_DIVISION_CASHOUT_RECORD_LIST, 'reissue', {selectedIds: selectedIds}).then(res => {
        $infoBox.message.success('发起成功，请稍后刷新页面！')
        clearSelect()
    })
  }, () => {}, {cancelText: '取消', okText: '确认'})
}

// 清除选中项
function clearSelect() {
    vdata.selectedRows = [] // 选中的表格
    vdata.failRidList = [] 
}
</script>

