<template>
  <page-header-wrapper>
    <a-card>
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="onReset">
        <JeepaySearchInfoInput v-model:value="vdata.searchData.mchNo" placeholder="商户号" :textUpStyle="true" :onlyMchName="true" showType="MCH" />
        <JeepaySearchInfoInput v-model:value="vdata.searchData.appId" placeholder="应用AppId" :textUpStyle="true" :mchNoAndName="true" showType="MCH_APP" />
        <!-- <JeepayIfInfoSelect v-if="$access('ENT_PC_IF_DEFINE_LIST')" v-model:value="vdata.searchData.ifCode" :queryParams="{'state': 1, 'isSupportBalanceDivision': 1, 'isOpenBalanceDivision': 1}" /> -->
      </JeepaySearchForm>
     
      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :reqTableDataFunc="reqTableDataFunc"
        :tableColumns="tableColumns"
        :searchData="vdata.searchData"
        rowKey="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'currentBalance'">
            <span v-if="record.currentBalance || record.currentBalance == 0">￥{{ (record.currentBalance/100).toFixed(2) }}</span>
            <span v-else>-</span>
          </template>

          <template v-if="column.key === 'ifCode'">
            <span>{{ record.ifCode }} ({{ record.ifName }})</span>
          </template>
          <template v-if="column.key === 'mchNo'">
            <span>{{ record.mchNo }} ({{ record.mchName }})</span>
          </template>
          <template v-if="column.key === 'appId'">
            <span>{{ record.appId }} ({{ record.appName }})</span>
          </template>
          <template v-if="column.key === 'channelMchId'">
            <span v-if="record.channelMchId">{{ record.channelMchId }}</span>
            <span v-else>-</span>
          </template>

          <template v-if="column.key === 'op'">
            <!-- 操作列插槽 -->
            <JeepayTableColumns>
              <a-button v-if="$access('ENT_DIVISION_BALANCE_CALL') && record.channelMchId" type="link" @click="divisionFunc(record)">余额分账</a-button>
              <span v-else>-</span>
            </JeepayTableColumns>
          </template>
        </template>
      </JeepayTable>
    </a-card>

    <!-- 提现弹出框 -->
    <BalanceDivision ref="balanceDivisionRef" sysType="MGR" @submitSuccessFun="searchFunc" />
  </page-header-wrapper>
</template>

<script setup lang="ts">
import {API_URL_DIVISION_ACCOUNT, req} from '@/api/manage'
import {ref, reactive, onMounted, getCurrentInstance } from 'vue'
import BalanceDivision from './BalanceDivision.vue'
const { $getOriginIfCode } = getCurrentInstance()!.appContext.config.globalProperties

const tableColumns = reactive([
  { key: 'mchNo', title: '商户'},
  { key: 'appId', title: '应用'},
  { key: 'ifCode', title: '支付接口'},
  { key: 'channelMchId', title: '渠道子商户号'},
  { key: 'currentBalance', title: '余额', dataIndex: 'currentBalance'},
  { key: 'currentBalance', title: '可分账余额', dataIndex: 'currentBalance'},
  { key: 'op', title: '操作', fixed: 'right', align: 'center' }
])

const { $access } = getCurrentInstance()!.appContext.config.globalProperties

const infoTable = ref()
const balanceDivisionRef = ref()
let isReset = ref(0) // 下拉搜索框是否重置

const vdata = reactive({
  searchData: {} as any,
  accountLoading: false, // 列表加载中
  channelBalanceDetail: null, // 渠道余额详情
}) as any

// 请求table接口数据
function reqTableDataFunc (params) {
  return req.list(API_URL_DIVISION_ACCOUNT, params)
}
function searchFunc () { // 点击【查询】按钮点击事件
  infoTable.value.refTable(true)
}

function divisionFunc (record) { // 余额分账
  balanceDivisionRef.value.show(record.ifCode, record.ifName, record.appId, record.appName, record.mchNo, record.mchName, record.channelMchId)
}

function onReset(){
  isReset.value++ // 下拉搜索框重置
  //重置搜索内容
  vdata.searchData = {}
}
</script>
