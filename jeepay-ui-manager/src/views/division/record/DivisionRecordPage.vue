<template>
  <page-header-wrapper>
    <a-card>
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="resetFunc">
        <JeepayDateRangePicker
          ref="dateRangePicker"
          v-model:value="vdata.searchData['queryDateRange']"
          customDateRangeType="dateTime"
        />
  
        <JeepaySearchInfoInput v-model:value="vdata.searchData['mchNo']" placeholder="商户号" :textUpStyle="true" :onlyMchName="true" showType="MCH" />
        <JeepaySearchInfoInput v-model:value="vdata.searchData.appId" placeholder="应用AppId" :textUpStyle="true" showType="MCH_APP" />
        <jeepay-text-up v-if="$hasAgentEnt()" v-model:value="vdata.searchData.agentNo" :placeholder="'代理商号'" />
        <jeepay-text-up v-model:value="vdata.searchData.payOrderId" placeholder="支付订单号" />
        <jeepay-text-up v-model:value="vdata.searchData.mchDivisionNo" placeholder="商户分账单号" />
        <jeepay-text-up v-model:value="vdata.searchData.accNo" placeholder="接收账号" />
        <jeepay-text-up v-model:value="vdata.searchData.accName" placeholder="接收账号名称" />
        <jeepay-text-up v-model:value="vdata.searchData.channelAccNo" placeholder="渠道账号" />
        <JeepaySelect v-model:value="vdata.searchData.state" placeholder="分账状态">
          <a-select-option :value="undefined">全部</a-select-option>
          <a-select-option value="1">分账成功</a-select-option>
          <a-select-option value="2">分账失败</a-select-option>
          <a-select-option value="3">待分账</a-select-option>
          <a-select-option value="4">分账中</a-select-option>
        </JeepaySelect>
        <JeepaySelect v-model:value="vdata.searchData.divisionWay" placeholder="分账类型">
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="ORDER">订单分账</a-select-option>
          <a-select-option value="BALANCE">余额分账</a-select-option>
        </JeepaySelect>

        <jeepay-text-up v-model:value="vdata.searchData.recordId" placeholder="分账记录单号" />

        <jeepay-text-up v-model:value="vdata.searchData.batchOrderId" placeholder="分账批次号" />

        <!-- <JeepayIfInfoSelect v-if="$access('ENT_PC_IF_DEFINE_LIST')" v-model:value="vdata.searchData.ifCode" placeholder="所属渠道" /> -->

        <JeepaySelect
          v-model:value="vdata.searchData.showMchSelfRecord"
          placeholder="显示商户自身记录"
        >
          <a-select-option :value="undefined">不显示</a-select-option>
          <a-select-option value="1">显示</a-select-option>
        </JeepaySelect>
      </JeepaySearchForm>

      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :initData="true"
        :reqTableDataFunc="reqTableDataFunc"
        :tableColumns="tableColumns"
        :searchData="vdata.searchData"
        :rowSelection="{ ...rowSelection, type: 'checkbox', selectedRowKeys: vdata.recordIdList, onChange: infoTableSelectChangeFunc, }"
        rowKey="recordId"
        :tableExportFunc="tableExportFunc"
        :statisticsIsShow="$access('ENT_DIVISION_RECORD_COUNT')"
        @btnLoadClose="vdata.btnLoading=false"
      >
        <template #topBtnSlot>
          <a-button
            v-if="$access('ENT_DIVISION_RECORD_RESEND')"
            type="primary"
            :disabled="vdata.recordIdList.length === 0" 
            @click="resendBatchFunc"
          >
            <redo-outlined />批量重新发起分账
          </a-button>
          <!-- <a-button v-if="$access('ENT_DIVISION_RECORD_RESEND')" type="primary" @click="finishBatchFunc"><redo-outlined />批量完结微信V3分账</a-button> -->
        </template>

        <template #statistics>
          <a-skeleton v-if="vdata.statisticsSkeleton" :active="true" :loading="true" />
          <div v-else class="statistics-list">
            <div v-for="(item, index) in orderCountList" :key="index" class="item">
              <div v-if="item.type == 'line'" class="line" />
              <div class="title">{{ item.title }}</div>
              <div v-if="item.content" class="amount" :style="{color: item.textColor}">
                <span class="amount-num">{{ item.content }}</span>元
              </div>
              <div v-if="item.count >= 0" class="amount" :style="{color: item.textColor}">
                <span class="amount-num">{{ item.count }}</span>笔
              </div>
            </div>
          </div>
        </template>

        <template #bodyCell="{column,record}">
          <template v-if="column.key == 'calDivisionAmount'"><b>￥{{ record.calDivisionAmount/100 }}</b></template>

          <template v-if="column.key == 'orderNumber'">
            <p class="column-line"><span style="color:#729ED5">分账记录单号</span>{{ record.recordId }}</p>
            <p class="column-line"><span style="color:#56cf56">分账批次号</span>{{ record.batchOrderId }}</p>
            <p v-if="record.payOrderId" class="column-line"><span style="color:#e09c4d;">支付订单号</span>{{ record.payOrderId }}</p>
            <p v-if="record.mchDivisionNo" class="column-line"><span style="color:#531dab;">商户分账单号</span>{{ record.mchDivisionNo }}</p>
          </template>

          <template v-if="column.key == 'divisionWay'">
            <a-tag v-if="record.divisionWay == 'ORDER'" color="pink">订单分账</a-tag>
            <a-tag v-else-if="record.divisionWay == 'BALANCE'" color="purple">余额分账</a-tag>
          </template>
          <template v-if="column.key == 'mchInfo'">
            <div>{{ record.mchName }}</div>
            {{ record.mchNo }}
          </template>
          <template v-if="column.key == 'accNo'">
            <div>{{ record.accName }}</div>
            {{ record.accNo }}
          </template>

          <template v-if="column.key == 'ifCode'">
            <template v-for="(item) in vdata.ifCodeList" :key="item.ifCode">
              <label v-if="record.ifCode == item.ifCode"><div>{{ item.ifName }}</div>{{ item.ifCode }}</label>
            </template>
          </template>

          <template v-if="column.key == 'divisionRefundAmount'"><b>￥{{ record.refundAmount/100 }}</b></template>
          <template v-if="column.key == 'calRealAmount'"><b>￥{{ (record.calDivisionAmount - record.refundAmount)/100 }}</b></template>
          <template v-if="column.key == 'payOrderAmount'">
            <spqn v-if="record.divisionWay == 'BALANCE'">-</spqn>
            <span v-else>￥{{ record.payOrderAmount/100 }}</span>
          </template>
          <template v-if="column.key == 'mchDivisionFeeAmount'">￥{{ (record.mchDivisionFeeAmount / 100).toFixed(4) }}</template>
          <template v-if="column.key == 'mchApicostFeeAmount'">￥{{ (record.mchApicostFeeAmount / 100).toFixed(4) }}</template>
          <template v-if="column.key == 'state'">
            <a-tag v-if="record.state == 1" color="green">分账成功</a-tag>
            <a-tag v-if="record.state == 2" color="volcano">分账失败</a-tag>
            <a-tag v-if="record.state == 3" color="orange">待分账</a-tag>
            <a-tag v-if="record.state == 4" color="orange">分账中</a-tag>
          </template>
          <template v-if="column.key == 'op'">
            <!-- 操作列插槽 -->
            <a-button v-if="record.state == 2 && (record.relationType != 'MCH_SELF') && $access('ENT_DIVISION_RECORD_RESEND')" type="link" @click="redivFunc(record.recordId)">重试</a-button>
            <a-button v-if="$access('ENT_DIVISION_RECORD_VIEW')" type="link" @click="detailFunc(record.recordId)">详情</a-button>
            <!-- 余额分账退分 -->
            <a-button
              v-if="$access('ENT_DIVISION_RECORD_REFUND') && record.state==1 && record.divisionWay=='BALANCE' && 
                (record.calDivisionAmount - record.refundAmount > 0) && $getOriginIfCode(record.ifCode) != 'yeepay'"
              danger
              type="link"
              @click="refundFunc(record.recordId)"
            >
              退分
            </a-button>
            <!-- 订单分账退分 -->
            <a-button
              v-if="$access('ENT_ORDER_DIVISION_RECORD_REFUND') && record.state==1 && record.divisionWay=='ORDER' && 
                (record.calDivisionAmount - record.refundAmount > 0) && $getOriginIfCode(record.ifCode) != 'epspay' && $getOriginIfCode(record.ifCode) != 'fuioupay'"
              danger
              type="link"
              @click="orderRefundFunc(record.recordId)"
            >
              退分
            </a-button>
          </template>
          <template v-if="column.key == 'payOrderDivisionAmount'">{{ (record.payOrderDivisionAmount / 100).toFixed(2) }}</template>
          <template v-if="column.key == 'divisionProfit'">{{ (record.divisionProfit * 100).toFixed(2) }}%</template>
        </template>
      </JeepayTable>
    </a-card>

    <Detail ref="recordDetail" />

    <ResendModal ref="resendModalRef" />
    <!-- 余额分账回退弹层 -->
    <BalanceRefundModal ref="balanceRefundModalRef" :callbackFunc="searchFunc" />
    <!-- 订单分账回退弹层 -->
    <OrderRefundModal ref="orderRefundModalRef" :callbackFunc="searchFunc" />
  </page-header-wrapper>
</template>
<script lang="ts" setup>
import { API_URL_PAY_ORDER_DIVISION_RECORD_LIST, req, API_URL_IFDEFINES_LIST, $finsihDivision, $resendDivision, exportExcelUrl, 
  $exportExcel, $divisionOrderCount } from '@/api/manage'
import Detail from './Detail.vue'
import ResendModal from './ResendModal.vue'
import BalanceRefundModal from './RefundModal.vue'
import OrderRefundModal from './OrderRefundModal.vue'
import { prcessChannelAccNo } from '@/components/JeepayUIComponents/util/divisionUtil.js'
import { reactive, ref,getCurrentInstance, provide, onMounted } from 'vue'
import fileDownload from 'js-file-download'


const { $infoBox, $access, $getOriginIfCode, $hasAgentEnt } = getCurrentInstance()!.appContext.config.globalProperties
// eslint-disable-next-line no-unused-vars

const tableColumns = reactive([
  { key: 'orderNumber', title: '单号', dataIndex: 'orderNumber' },

  { key: 'calDivisionAmount', title: '分账金额（首次）' },
  { key: 'divisionRefundAmount', title: '回退金额' },
  { key: 'calRealAmount', title: '实际入账金额' },

  { key: 'payOrderDivisionAmount', dataIndex: 'payOrderDivisionAmount', title: '分账基数（首次）',  },
  { key: 'payOrderAmount', title: '订单金额' },
  { key: 'mchDivisionFeeAmount', title: '分账手续费', dataIndex: 'mchDivisionFeeAmount' },
  { key: 'divisionWay', title: '分账类型', dataIndex: 'divisionWay',},
  { key: 'mchInfo', title: '所属商户', dataIndex: 'mchInfo',},
  { key: 'agentNo', dataIndex: 'agentNo', title: '代理商号', defaultHidden: true, agentEntCol: true  },
  { key: 'appId', dataIndex: 'appId', title: '应用AppID', defaultHidden: true  },
  { key: 'ifCode', title: '所属渠道' },
  { key: 'channelAccNo', dataIndex: 'channelAccNo', title: '渠道账号' },
  

  { key: 'receiverAlias', title: '账号别名', dataIndex: 'receiverAlias', defaultHidden: true },
  { key: 'accNo', title: '接收账号', dataIndex: 'accNo' },
  { key: 'relationTypeName', title: '分账关系类型', dataIndex: 'relationTypeName', defaultHidden: true },

  { key: 'divisionProfit', dataIndex: 'divisionProfit', title: '分账比例'},
  { key: 'state', title: '分账状态', scopedSlots: { customRender: 'stateSlot' } },
  { key: 'createdAt', dataIndex: 'createdAt', title: '创建时间' },

  { key: 'op', title: '操作', width: '160px', fixed: 'right', align: 'center' }
])

    const recordDetail = ref()
    const resendModalRef = ref()
    const balanceRefundModalRef = ref()
    const orderRefundModalRef = ref()
    const infoTable = ref()
    const dateRangePicker = ref()
    const vdata : any = reactive({

      btnLoading: false,
      searchData: { queryDateRange: 'today',  } as any,
      visible:false,
      ifCodeList: [],
      recordIdList: [] as any, // 多选ID集合
    })

// 注入搜索函数
provide('searchFunc', searchFunc)

onMounted(() => {
  if($access('ENT_PC_IF_DEFINE_LIST')){
    req.list(API_URL_IFDEFINES_LIST, {state:1}).then((res) => {
      vdata.ifCodeList = res
    })
  }
  getOrderCount()
})

  let orderCountList:any = ref([]) // 数据统计数组
  // 数据统计
  const getOrderCount = () => {

    vdata.statisticsSkeleton = true

    $divisionOrderCount(vdata.searchData).then( res => {
      vdata.statisticsSkeleton = false
      orderCountList.value = [ 
        {title: '合计分账金额', symbol: 'add', textColor: '#1A66FF', content: (res.totalDivAmount / 100).toFixed(2)},
        {type: 'line'},
        {title: '合计回退金额', symbol: 'add', textColor: '#1A66FF', content: (res.totalRefundAmount / 100).toFixed(2)},
        {type: 'line'},
        {title: '合计入账金额', symbol: 'add', textColor: '#1A66FF', content: ((res.totalDivAmount - res.totalRefundAmount) / 100).toFixed(2)},
        {type: 'line'},
        {title: '分账笔数', count: res.totalDivCount }
      ]
    }).catch((e) => {
      vdata.statisticsSkeleton = false
    })
  }

function resetFunc() {
  dateRangePicker.value.returnSelectModel()
  vdata.searchData = { queryDateRange: 'today' }
}

// 请求table接口数据
function  reqTableDataFunc(params){
  return req.list(API_URL_PAY_ORDER_DIVISION_RECORD_LIST, params).then(res => {
    prcessChannelAccNo(res.records)
    return Promise.resolve(res)
  })
}
function  searchFunc() { // 点击【查询】按钮点击事件
  infoTable.value.refTable(true)
  getOrderCount() // 数据统计函数
}
function  detailFunc (recordId) {
  recordDetail.value.show(recordId)
}

// 是否可以选择
const rowSelection = { 
  getCheckboxProps: (record) => {
    // 必须是失败的状态，且不分给自己
    return ({ disabled: !(record.state == 2 && record.relationType != 'MCH_SELF') })
  }, 
  fixed: true
  // hideSelectAll: true, // 取消表头的全选框
}

// 表格多选
function infoTableSelectChangeFunc(selectedRowKeys, selectedRows) {
  vdata.recordIdList = selectedRowKeys
  if (selectedRows && selectedRows.length > 0) {
    selectedRows.forEach(e => {
      if (e.state != 2) {
        $infoBox.message.warn('重新发起分账只针对分账失败的订单有效，建议通过筛选条件缩小范围，再批量重试分账')
        throw new Error('包含非分账失败状态的')
      }
    })
  }
}

// 重新发起分账
function redivFunc(recordId) {
  // resendModalRef.value.show([recordId]) 

  $infoBox.confirmDanger('提示', '确认重试吗?', () => {
      return $resendDivision(recordId).then(res => {
        searchFunc()
        $infoBox.message.warning('请等待接口最新状态')
      })
    }, () => {}
  )
}
// 发起余额分账回退
function refundFunc(recordId) {
  balanceRefundModalRef.value.show([recordId])
}

// 发起订单分账回退
function orderRefundFunc(recordId) {
  orderRefundModalRef.value.show([recordId])
}

// 批量重试分账
function resendBatchFunc() {
  $infoBox.confirmDanger('提示', '确认重试吗?', () => {
      return $resendDivision(vdata.recordIdList.join(',')).then(res => {
        searchFunc()
        vdata.recordIdList = []
        $infoBox.message.warning('请等待接口最新状态')
      })
    }, () => {}
  )

  // resendModalRef.value.show(vdata.recordIdList)
}


// 批量完结分账
function finishBatchFunc() {
  if (vdata.recordIdList.length <= 0) {
    $infoBox.message.error('请选择分账记录')
    return
  }

  $infoBox.confirmDanger('确认调用完结分账？', '', () => {
    console.log(123)
    $finsihDivision(vdata.recordIdList.join(',')).then(res => {

      $infoBox.message.success('调用成功')
      if(searchFunc){
        searchFunc() 
      }

    }).finally(() => {
      vdata.btnLoading = false
    })
  })
}

function tableExportFunc(){
  return $exportExcel(exportExcelUrl.divisionRecords, Object.assign({}, vdata.searchData, {'pageSize': -1})).then(res => {
      fileDownload(res.data, '分账记录.xlsx')
  }).catch ((error) =>{console.log(error)} )
}

</script>

<style scoped lang="less">

.multiple-box :deep {
  .ant-select-selector {
    height: auto !important;
  }
}

.column-line {
  margin-bottom: 8px;
  span {
    border-radius: 1px;
    padding: 3px 7px;
    height: auto;
    width: auto;
    font-weight: 600; 
  }
}
</style>