<template>
  <a-modal v-model:visible="vdata.visible" width="80%" title="选择分账接收方" @ok="okFunc">
    <div class="modal-div">
      <!-- 列表 -->
      <div class="modal-div1">
        <div class="search">
          <a-input v-model:value="vdata.searchData.receiverId" class="rate-input" placeholder="分账接收方ID" />
          <a-input v-model:value="vdata.searchData.receiverAlias" class="rate-input" placeholder="分账接收方名称" />
          <JeepaySelect
            v-if="$getOriginIfCode(vdata.ifCode) == 'yeepay'"
            v-model:value="vdata.searchData.channelAccnoScene" 
            :disabled="vdata.pageSource && (vdata.pageSource == 'order' || vdata.pageSource == 'balance')"
            class="rate-input"
            placeholder="选择收分类型"
          >
            <a-select-option value="ORDER">订单分账</a-select-option>
            <a-select-option value="BALANCE">余额分账</a-select-option>
          </JeepaySelect>
          <a-button type="primary" @click="searchFunc"><template #icon><search-outlined /></template>查询</a-button>
          <a-button style="margin-left: 8px" @click="onReset()"><reload-outlined />重置</a-button>
        </div>

        <div class="list-table">
          <JeepayTable
            ref="infoTable"
            :initData="false"
            :tableColumnFlag="false"
            :reqTableDataFunc="reqTableDataFunc"
            :tableColumns="tableColumns"
            :searchData="vdata.searchData"
            rowKey="receiverId"
            :rowSelection="{ type: 'checkbox', hideSelectAll: true, hideDefaultSelections:true, selectedRowKeys: vdata.selectedRowKeys, onChange: infoTableSelectChangeFunc }"
            :customRow="infoCustomRow"
          >
            <template #bodyCell="{column,record}">
              <template v-if="column.key == 'state'">
                <div v-if="record.state == 0"><a-badge status="error" text="暂停分账" /></div>
                <div v-else-if="record.state == 1"><a-badge status="processing" text="正常分账" /></div>
                <div v-else><a-badge status="warning" text="未知" /></div>
              </template>
            </template>
          </JeepayTable>
        </div>
      </div>
    </div>
  </a-modal>
</template>

<script lang="ts" setup>
import { API_URL_DIVISION_RECEIVER, req } from '@/api/manage'
import { reactive, ref, defineExpose, nextTick, getCurrentInstance } from 'vue'
const { $getOriginIfCode } = getCurrentInstance()!.appContext.config.globalProperties

// 定义向父组件 通讯 func 
const emit = defineEmits(['selectFinishFunc'])

const tableColumns = ref([
  { key: 'receiverId', title: '分账接收方ID', dataIndex: 'receiverId'},
  { key: 'receiverAlias', title: '分账接收方名称', dataIndex: 'receiverAlias'},
  { key: 'channelMchNo', title: '渠道商户号', dataIndex: 'channelMchNo'},
  { key: 'ifCode', title: '支付接口', dataIndex: 'ifCode'},
  { key: 'state', title: '状态',  align: 'center' },
  { key: 'accNo', title: '分账接收方账号', dataIndex: 'accNo'},
  { key: 'accName', title: '分账接收方账户名称', dataIndex: 'accName'},
])

// 当前 table 组件
const infoTable = ref()

// 响应式数据 
const vdata :any = reactive ({
  visible: false,
  searchData: {},
  selectedRowKeys: [],
  selectedRows: [],

  // 选择一条记录后确定商户号、渠道、渠道子商户号
  mchNo: undefined,
  ifCode: undefined,
  channelMchNo: undefined,
  // 页面调用来源 template-模板 order-订单 balance-余额
  pageSource: 'template'
})

// 请求table接口数据
function reqTableDataFunc (params){
  return req.list(API_URL_DIVISION_RECEIVER, Object.assign(params, 
  { mchNo: vdata.mchNo, ifCode: vdata.ifCode, channelMchNo: vdata.channelMchNo }))
}

// 表格搜索
function searchFunc () {
  nextTick(() => {
    infoTable.value.refTable(true)
  })
}

// 重置搜索项
function onReset(){
  vdata.searchData = {}
  // 易宝及其克隆的渠道默认查询订单分账接收方
  if ($getOriginIfCode(vdata.ifCode) == 'yeepay') {
    if (vdata.pageSource == 'balance') {
      vdata.searchData.channelAccnoScene = 'BALANCE'
    } else {
      vdata.searchData.channelAccnoScene = 'ORDER'
    }
  }
}

// 表格多选
function infoTableSelectChangeFunc(selectedRowKey, selectedRows) {
  vdata.selectedRows = selectedRows
  vdata.selectedRowKeys = selectedRowKey

  if (selectedRows.length == 0) {
    // vdata.mchNo = undefined
    // vdata.ifCode = undefined
    vdata.channelMchNo = undefined
    vdata.searchData.channelAccnoScene = undefined
    searchFunc()
  }else  if (selectedRows.length == 1) {
    vdata.mchNo = selectedRows[0].mchNo
    vdata.ifCode = selectedRows[0].ifCode
    vdata.channelMchNo = selectedRows[0].channelMchNo
    vdata.searchData.channelAccnoScene = selectedRows[0].channelAccnoScene
    searchFunc()
  }
}

// 选择完毕
function okFunc(){
  emit('selectFinishFunc',  vdata.selectedRows)
  vdata.visible = false
}

// 显示
function show (mchNo, ifCode, selectedRowKeys, pageSource) {
  vdata.selectedRowKeys = [] // 清空已选择的数据（选择光标）
  vdata.selectedRows = [] // 清空已选择的数据（选择的数据）
  vdata.searchData = {} // 清空筛选项
  vdata.mchNo = mchNo
  vdata.ifCode = ifCode
  vdata.channelMchNo = undefined
  vdata.pageSource = pageSource

  if (selectedRowKeys && selectedRowKeys.length > 0) {
    vdata.selectedRowKeys = selectedRowKeys.map(item => item.receiverId)
    vdata.channelMchNo = selectedRowKeys[0].channelMchNo
    
    if (pageSource && $getOriginIfCode(ifCode) == 'yeepay') {
      vdata.searchData.channelAccnoScene = selectedRowKeys[0].channelAccnoScene
    }
  }

  // 易宝及其克隆的渠道默认查询订单分账接收方
  if ($getOriginIfCode(ifCode) == 'yeepay') {
    if (pageSource == 'order') {
      vdata.searchData.channelAccnoScene = 'ORDER'
    } else if (pageSource == 'balance') {
      vdata.searchData.channelAccnoScene = 'BALANCE'
    } else {
      vdata.searchData.channelAccnoScene = vdata.searchData.channelAccnoScene || 'ORDER'
    }
  }
  
  nextTick(() => {
    searchFunc()
  })

  vdata.visible = true
}

function close(){
  vdata.visible = false
}

// 行点击 事件
function infoCustomRow(record) {
  return {
    onClick: () => {
      /* if (!vdata.selectedRowKeys.includes(record.receiverId)) {
        vdata.selectedRows.push(record)
        vdata.selectedRowKeys.push(record.receiverId)

        infoTableSelectChangeFunc(vdata.selectedRowKeys, vdata.selectedRows)
      } */
    },
  }
}

// 定义对外输出函数
defineExpose( { show, close } )
</script>

<style scoped lang="less">
.modal-div {
  display: flex;
  flex-direction: row;
  justify-content: space-around;
  margin-top: 20px;

  .modal-div1 {
    width: 100%
  }

  .list-table {
    border: 1px solid #ddd;
    border-radius: 6px;
  }
}

.search {

  display: flex;
  margin: 10px 0;
  .rate-input {
    width: 200px;
    margin-right: 10px;
  }
}

</style>
