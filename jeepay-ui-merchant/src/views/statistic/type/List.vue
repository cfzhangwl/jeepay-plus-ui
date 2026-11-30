<template>
  <page-header-wrapper>
    <a-card class="table-card">
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="resetFunc">
        <JeepayDateRangePicker
          v-if="vdata.showDateTimeRage"
          ref="dateRangePicker"
          v-model:value="vdata.searchData['queryDateRange']"
          customDateRangeType="date"
        />
        <JeepaySelect v-model:value="vdata.searchData['wayType']" :placeholder="'支付渠道'" defaultValue="">
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="ALIPAY">支付宝</a-select-option>
          <a-select-option value="YSFPAY">云闪付</a-select-option>
          <a-select-option value="WECHAT">微信</a-select-option>
          <a-select-option value="UNIONPAY">银联</a-select-option>
          <a-select-option value="DCEPPAY">数字人民币</a-select-option>
          <a-select-option value="OTHER">其他</a-select-option>
        </JeepaySelect>
      </JeepaySearchForm>

      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :init-data="false"
        :req-table-data-func="reqTableDataFunc"
        :table-columns="tableColumns"
        :search-data="vdata.searchData"
        row-key="wayType"
        :statisticsIsShow="true"
        :tableExportFunc="tableExportFunc"
        @btnLoadClose="btnLoading=false"
        @handleTableChange="handleChange"
      >
        <template #headerCell="{ column }">
          <span v-if="column.tooltipTitle">
            {{ column.title }}
            <a-tooltip :title="column.tooltipTitle"><info-circle-outlined /></a-tooltip>
          </span>
        </template>
        <template #topBtnSlot>
          <a-button type="primary" @click="tableExportFunc">
            <plus-outlined />导出表格
          </a-button>
        </template>
        <template #statistics>
          <div class="statistics-list">
            <div v-for="(item, index) in count" :key="index" class="item">
              <div v-if="item.type == 'line'" class="line" />
              <div class="title">{{ item.title }}</div>
              <div v-if="item.title" class="amount" :style="{color: item.textColor}">
                <span class="amount-num">{{ item.content }}</span>
              </div>
            </div>
          </div>
        </template>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'isvName'">
            <a>
              <b>{{ record.isvName }}</b>
            </a>
          </template>
          <template v-if="column.key === 'allAmount'">
            <b style="color: #15B86C;">￥{{ record.allAmount / 100 }}</b>
          </template>
          <template v-if="column.key === 'payAmount'">
            <b style="color: #15B86C;">￥{{ record.payAmount / 100 }}</b>
          </template>
          <template v-if="column.key === 'refundAmount'">
            <b style="color: #FF6848;">￥{{ record.refundAmount / 100 }}</b>
          </template>
          <template v-if="column.key === 'refundCount'">
            <b style="color: #FF6848;">{{ record.refundCount }}</b>
          </template>
          <template v-if="column.key === 'payCount'">
            <b style="color: #15B86C;">{{ record.payCount }}/{{ record.allCount }}</b>
          </template>
          <template v-if="column.key === 'round'">
            <b style="color: #FF8800;">{{ record.round }}%</b>
          </template>
          <template v-if="column.key === 'wayTypeName'">
            {{ record.wayType == 'WECHAT'?'微信':record.wayType == 'ALIPAY'?'支付宝':record.wayType == 'YSFPAY'?'云闪付':record.wayType == 'UNIONPAY'?'银联':record.wayType == 'DCEPPAY'?'数字人民币':'其他' }}
          </template>
        </template>
      </JeepayTable>
    </a-card>
  </page-header-wrapper>
</template>

<script lang="ts">
export default {
  name: 'StatisticTypePage',
}
</script>

<script setup lang="ts">

import { API_URL_STATISTIC, req, $exportExcel, exportExcelUrl } from '@/api/manage'
import { ref, reactive, onMounted } from 'vue'
import fileDownload from 'js-file-download'
import { useRoute } from 'vue-router'
import dateUtil from '@/utils/dateUtil.js'

const infoDetail = ref()
const infoTable = ref()
const dateRangePicker = ref()

let tableColumns = reactive([
  { key: 'wayType', title: '支付类型代码', dataIndex: 'wayType',},
  { key: 'wayTypeName', title: '支付类型名称',},
  { key: 'allAmount', title: '成交金额', tooltipTitle: '支付成功的订单金额，包含部分退款及全额退款的订单', dataIndex: 'allAmount',},
  { key: 'payAmount', title: '实收金额', tooltipTitle: '实收金额=成交金额-手续费-退款金额+手续费回退', dataIndex: 'payAmount',},
  { key: 'refundAmount', title: '退款金额', dataIndex: 'refundAmount',},
  { key: 'refundCount', title: '退款笔数', tooltipTitle: '实际退款订单笔数，若一笔已成交订单退款多次，则计多次', dataIndex: 'refundCount',},
  { key: 'payCount', title: '成交笔数/总交易笔数', dataIndex: 'payCount', },
  { key: 'round', title: '成功率', tooltipTitle: '成交笔数与总订单笔数除得的百分比', dataIndex: 'round',},
])

  let btnLoading = ref(false)
  let count:any = ref([]) // 数据统计数组

  const vdata: any = reactive({
    showDateTimeRage: false,
    searchData: { method : 'wayCodeType', queryDateRange: 'today', sortField: 'payAmount', sortOrder: 'descend' }
  })

  onMounted(() => {
    if(useRoute().query.queryDate) {
      vdata.searchData['queryDateRange'] = dateUtil.parseQueryStringByRange(useRoute().query.queryDate)
    }
    searchFunc()
    vdata.showDateTimeRage = true
  })

  function handleChange(sorter) {
    vdata.searchData['sortField'] = sorter.columnKey
    vdata.searchData['sortOrder'] = sorter.order
  }

  function resetFunc() {
    dateRangePicker.value.returnSelectModel()
    vdata.searchData = { method : 'wayCodeType', queryDateRange: 'today', sortField: 'payAmount', sortOrder: 'descend' }
  }

  // 请求table接口数据
  function reqTableDataFunc(params: any) {
    params.method = 'wayCodeType'
    
    if (!params.sortField) {
      params.sortField = 'payAmount'
      params.sortOrder = 'descend'
    }

    reqTableCountFunc(params)
    return req.list(API_URL_STATISTIC, params)
  }
  function searchFunc () { // 点击【查询】按钮点击事件
    infoTable.value.refTable(true)
  }

    // 请求table接口数据
  function reqTableCountFunc(params: any) {
    req.list(API_URL_STATISTIC + '/total', params).then(res => {
    count.value = [
        {title: '总成交金额', symbol: 'add', textColor: '#1A66FF', content: ((res.allAmount) / 100).toFixed(2)},
        {type: 'line'},
        {title: '总成交笔数', content: (res.payCount)},
        {type: 'line'},
        {title: '总退款金额', symbol: 'sub', content: ((res.refundAmount) / 100).toFixed(2)},
        {type: 'line'},
        {title: '总退款笔数', content: (res.refundCount)},
        {type: 'line'},
        {title: '支付成功率', content: (res.round) + '%'},
      ]
    })
  }

  function tableExportFunc(){
    return $exportExcel(exportExcelUrl.statistic, Object.assign({}, vdata.searchData, {})).then(res => {
        fileDownload(res.data, '支付类型统计.xlsx')
    }).catch ((error) =>{console.log(error)} )
  }

</script>
