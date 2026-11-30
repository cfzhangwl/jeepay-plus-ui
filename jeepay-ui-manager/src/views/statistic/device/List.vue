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
        <jeepay-text-up v-model:value="vdata.searchData.deviceNo" :placeholder="'设备号'" />
        <JeepaySelect v-model:value="vdata.searchData.deviceType" placeholder="设备类型">
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="qr_code">码牌</a-select-option>
          <a-select-option value="scan_pos">扫码POS</a-select-option>
          <a-select-option value="auto_pos">智能POS</a-select-option>
          <a-select-option value="cash_plugin">收银插件</a-select-option>
          <a-select-option value="channel_qr_code">收款码</a-select-option>
        </JeepaySelect>
        <jeepay-text-up v-model:value="vdata.searchData.agentNo" :placeholder="'代理商号'" />
        <jeepay-text-up v-model:value="vdata.searchData.mchNo" :placeholder="'商户号'" />
      </JeepaySearchForm>

      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :init-data="false"
        :req-table-data-func="reqTableDataFunc"
        :table-columns="tableColumns"
        :search-data="vdata.searchData"
        row-key="ifCode"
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
          <template v-if="column.key === 'deviceType'">
            <a-tag :color="record.deviceType == 'qr_code' ? '#2db7f5' : record.deviceType == 'scan_pos' ? '#87d068' : record.deviceType == 'auto_pos' ? '#531dab' : record.deviceType == 'cash_plugin' ? '#f50' : ''">
              {{ record.deviceType == 'qr_code' ? '码牌' : record.deviceType == 'scan_pos' ? '扫码POS' : record.deviceType == 'auto_pos' ? '智能POS' :
                record.deviceType == 'cash_plugin' ? '收银插件' : record.deviceType == 'channel_qr_code' ? '收款码' : '其他' }}
            </a-tag>
          </template>
        </template>
      </JeepayTable>
    </a-card>
  </page-header-wrapper>
</template>

<script lang="ts">
export default {
  name: 'DeviceCountPage',
}
</script>

<script setup lang="ts">

import { API_URL_STATISTIC, req, $exportExcel, exportExcelUrl } from '@/api/manage'
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import fileDownload from 'js-file-download'
import dateUtil from '@/utils/dateUtil.js'

const deviceTypeRef = ref()
const infoTable = ref()
let tableColumns = reactive([
  { key: 'deviceNo', title: '设备号', dataIndex: 'deviceNo' },
  { key: 'deviceName', title: '设备名称', dataIndex: 'deviceName' },
  { key: 'deviceType', title: '设备类型', dataIndex: 'deviceType' },
  { key: 'allAmount', title: '成交金额', tooltipTitle: '支付成功的订单金额，包含部分退款及全额退款的订单', dataIndex: 'allAmount' },
  // { key: 'payAmount', title: '实收金额', tooltipTitle: '实收金额=成交金额-手续费-退款金额+手续费回退', dataIndex: 'payAmount' },
  { key: 'refundAmount', title: '退款金额', dataIndex: 'refundAmount' },
  { key: 'refundCount', title: '退款笔数', tooltipTitle: '实际退款订单笔数，若一笔已成交订单退款多次，则计多次', dataIndex: 'refundCount' },
  { key: 'payCount', title: '成交/总笔数', dataIndex: 'payCount'  },
  { key: 'round', title: '成功率', tooltipTitle: '成交笔数与总订单笔数除得的百分比', dataIndex: 'round' },
])

  let btnLoading = ref(false)
  let count:any = ref([]) // 数据统计数组
  const dateRangePicker = ref()

  const vdata : any = reactive({
    searchData: { method : 'device', queryDateRange: 'today', sortField: 'payAmount', sortOrder: 'descend' },
    showDateTimeRage: false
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
    vdata.searchData = { method : 'device', queryDateRange: 'today', sortField: 'payAmount', sortOrder: 'descend' }
  }

  // 请求table接口数据
  function reqTableDataFunc(params: any) {
    params.method = 'device'
        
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
        fileDownload(res.data, '设备统计.xlsx')
    }).catch ((error) =>{console.log(error)} )
  }

  let isReset = ref(0) // 下拉搜索框是否重置

function onReset(){
  isReset.value++ // 下拉搜索框重置
  //重置搜索内容
  vdata.searchData = {}
}

</script>
