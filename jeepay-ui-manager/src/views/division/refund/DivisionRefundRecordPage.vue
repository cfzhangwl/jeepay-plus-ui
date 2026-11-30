<template>
  <page-header-wrapper>
    <a-card>
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="onReset">
        <!-- <a-icon slot="suffixIcon" type="sync" /> -->
        <JeepayDateRangePicker ref="dateRangePicker" v-model:value="vdata.searchData['queryDateRange']" customDateRangeType="dateTime" />
       
        <jeepay-text-up v-model:value="vdata.searchData.divisionRefundId" placeholder="分账回退记录ID" />
        <jeepay-text-up v-model:value="vdata.searchData.divisionRecordId" placeholder="分账记录ID" />

        <jeepay-text-up v-model:value="vdata.searchData.accNo" placeholder="接收账号" />
        <jeepay-text-up v-model:value="vdata.searchData.accName" placeholder="接收账号名称" />
        <jeepay-text-up v-model:value="vdata.searchData.receiverAlias" placeholder="接收账号别名" />

        <JeepaySelect v-model:value="vdata.searchData.state" placeholder="回退状态">
          <a-select-option :value="undefined">全部</a-select-option>
          <a-select-option value="0">回退中</a-select-option>
          <a-select-option value="1">回退成功</a-select-option>
          <a-select-option value="2">回退失败</a-select-option>
        </JeepaySelect>
        <jeepay-text-up v-model:value="vdata.searchData.payOrderId" placeholder="支付订单号" />
        <jeepay-text-up v-model:value="vdata.searchData.payOrderRefundOrderId" placeholder="支付订单退款单号" />

        <JeepaySearchInfoInput v-model:value="vdata.searchData['mchNo']" placeholder="商户号" :textUpStyle="true" :onlyMchName="true" showType="MCH" />
        <JeepaySearchInfoInput v-model:value="vdata.searchData.appId" placeholder="应用AppId" :textUpStyle="true" showType="MCH_APP" />
        <!-- <JeepayIfInfoSelect v-if="$access('ENT_PC_IF_DEFINE_LIST')" v-model:value="vdata.searchData.ifCode" placeholder="所属渠道" /> -->
      </JeepaySearchForm>

      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :initData="true"
        :reqTableDataFunc="reqTableDataFunc"
        :tableColumns="tableColumns"
        :searchData="vdata.searchData"
        rowKey="recordId"
        @btnLoadClose="vdata.btnLoading=false"
      >
        <template #bodyCell="{column,record}">
          <template v-if="column.key == 'divisionRefundAmount'">
            <p class="column-line"><span style="color:#dd3e4b">回退金额</span><b>￥{{ record.divisionRefundAmount/100 }}</b></p>
            <p class="column-line"><span style="color:#56cf56">分账金额</span><b>￥{{ record.divisionAmount/100 }}</b></p>
          </template>
          <template v-if="column.key == 'payOrderAmount'">
            <div v-if="record.payOrderAmount">
              ￥{{ record.payOrderAmount/100 }}
            </div>
            <div v-else>-</div>
          </template>
          <template v-if="column.key == 'state'">
            <a-tag v-if="record.state == 0" color="orange">回退中</a-tag>
            <a-tag v-if="record.state == 1" color="blue">回退成功</a-tag>
            <a-tag v-if="record.state == 2" color="volcano">回退失败</a-tag>
          </template>
          <template v-if="column.key == 'ifCode'">
            <template v-for="(item) in vdata.ifCodeList" :key="item.ifCode">
              <label v-if="record.ifCode == item.ifCode"><div>{{ item.ifName }}</div>{{ item.ifCode }}</label>
            </template>
          </template>

          <template v-if="column.key == 'mchNo'">
            <div>{{ record.mchName }}</div>
            {{ record.mchNo }}
          </template>
          <template v-if="column.key == 'accNo'">
            <div>{{ record.accName }}</div>
            {{ record.accNo }}
          </template>

          <template v-if="column.key == 'payOrderId'">
            <div v-if="record.payOrderId">
              <p class="column-line"><span style="color:#56cf56">支付订单号</span>{{ record.payOrderId }}</p>
              <p class="column-line"><span style="color:#dd3e4b">退款订单号</span>{{ record.payOrderRefundOrderId ? record.payOrderRefundOrderId : '-' }}</p>
            </div>
            <div v-else>-</div>
          </template>
          <template v-if="column.key == 'divisionRecordId'">
            <p class="column-line"><span style="color:#dd3e4b">回退记录ID</span>{{ record.divisionRefundId }}</p>
            <p class="column-line"><span style="color:#56cf56">分账记录ID</span>{{ record.divisionRecordId }}</p>
          </template>

          <template v-if="column.key == 'op'">
            <!-- 操作列插槽 -->
            <a-button v-if="$access('ENT_DIVISION_REFUND_RECORD_VIEW')" type="link" @click="detailFunc(record.divisionRefundId)">详情</a-button>
          </template>
          <template v-if="column.key == 'payOrderDivisionAmount'">{{ (record.payOrderDivisionAmount / 100).toFixed(2) }}</template>
          <template v-if="column.key == 'divisionProfit'">{{ (record.divisionProfit * 100).toFixed(2) }}%</template>
        </template>
      </JeepayTable>
    </a-card>

    <Detail ref="recordDetail" />
  </page-header-wrapper>
</template>
<script lang="ts" setup>
import { API_URL_PAY_ORDER_DIVISION_REFUND_RECORD_LIST, API_URL_IFDEFINES_LIST, req } from '@/api/manage'
import Detail from './Detail.vue'
import { reactive, ref,getCurrentInstance, onMounted } from 'vue'

const { $infoBox, $access } = getCurrentInstance()!.appContext.config.globalProperties
// eslint-disable-next-line no-unused-vars

const tableColumns = reactive([
  { key: 'divisionRefundAmount', title: '金额' },
  { key: 'divisionRecordId', title: '回退记录', dataIndex: 'divisionRecordId' },
  { key: 'payOrderId', title: '业务订单号', dataIndex: 'payOrderId' },
  { key: 'mchNo', title: '所属商户' },
  { key: 'appId', dataIndex: 'appId', title: '应用AppID', defaultHidden: true  },
  { key: 'ifCode', title: '所属渠道' },
  { key: 'payOrderAmount', title: '支付订单金额', defaultHidden: true },

  { key: 'receiverAlias', title: '接收账号别名', dataIndex: 'receiverAlias' , defaultHidden: true},
  { key: 'accNo', title: '接收账号', dataIndex: 'accNo' },

  { key: 'relationTypeName', title: '分账关系类型', dataIndex: 'relationTypeName', defaultHidden: true },
  { key: 'divisionProfit', dataIndex: 'divisionProfit', title: '分账比例'},
  { key: 'state', title: '状态', scopedSlots: { customRender: 'stateSlot' } },
  { key: 'createdAt', dataIndex: 'createdAt', title: '创建时间' },
  { key: 'op', title: '操作', width: '80px', fixed: 'right', align: 'center' }
])

const recordDetail = ref()
const infoTable = ref()
const dateRangePicker = ref()

const vdata = reactive({
  btnLoading: false,
  searchData: {} as any,
  ifCodeList: [] as any,
  visible:false,
})

onMounted(() => {
  if($access('ENT_PC_IF_DEFINE_LIST')){
    req.list(API_URL_IFDEFINES_LIST, {state:1}).then((res) => {
        vdata.ifCodeList = res
      })
    }
})

// 请求table接口数据
function reqTableDataFunc(params){
    return req.list(API_URL_PAY_ORDER_DIVISION_REFUND_RECORD_LIST, params)
}

function searchFunc() { // 点击【查询】按钮点击事件
    infoTable.value.refTable(true)
}

function detailFunc (recordId) {
    recordDetail.value.show(recordId)
}

function onReset(){
  //重置搜索内容
  dateRangePicker.value.returnSelectModel()
  vdata.searchData = { queryDateRange: '' }
}
</script>
<style scoped lang="less">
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