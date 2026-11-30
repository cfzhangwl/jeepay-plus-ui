<template>
  <a-modal v-model:visible="vdata.visible" width="80%" title="选择分账模板" @ok="okFunc">
    <div class="modal-div">
      <!-- 列表 -->
      <div class="modal-div1">
        <div class="search">
          <a-input v-model:value="vdata.searchData.templateId" class="rate-input" placeholder="分账模板编号" />
          <a-input v-model:value="vdata.searchData.templateName" class="rate-input" placeholder="分账模板名称" />
          <a-button type="primary" @click="searchFunc"><template #icon><search-outlined /></template>查询</a-button>
          <a-button style="margin-left: 8px" @click="() => vdata.searchData = {} "><reload-outlined />重置</a-button>
        </div>

        <div class="list-table">
          <JeepayTable
            ref="templateTableRef"
            :initData="false"
            :tableColumnFlag="false"
            :reqTableDataFunc="reqTableDataFunc"
            :tableColumns="tableColumns"
            :searchData="vdata.searchData"
            rowKey="templateId"
            :rowSelection="{ type: 'radio', selectedRowKeys: vdata.selectedRowKeys, onChange: infoTableSelectChangeFunc }"
            :customRow="infoCustomRow"
          />
        </div>
      </div>
    </div>
  </a-modal>
</template>

<script lang="ts" setup>
import { API_URL_DIVISION_TEMPLATE, req } from '@/api/manage'
import { reactive, ref, defineExpose, nextTick } from 'vue'

// 定义向父组件 通讯 func 
const emit = defineEmits(['selectFinishFunc'])

const tableColumns = ref([
  { key: 'templateId', title: '分账模板编号', dataIndex: 'templateId'},
  { key: 'templateName', title: '分账模板名称', dataIndex: 'templateName'},
  { key: 'ifCode', title: '支付接口', dataIndex: 'ifCode'},
  { key: 'channelMchNo', title: '渠道商户号', dataIndex: 'channelMchNo'},
])

// 当前 table 组件
const templateTableRef = ref()

// 响应式数据 
const vdata :any = reactive ({
  visible: false,
  searchData: {},
  selectedRowKeys: [],
  selectedRows: [],

  channelMchNo: ''
})

// 请求table接口数据
function reqTableDataFunc (params){
  return req.list(API_URL_DIVISION_TEMPLATE, {...params, channelMchNo: vdata.channelMchNo}).then(res => {
    if (res && vdata.selectedRowKeys[0]) {
      vdata.selectedRow = res.records.find(r => r.templateId ==  vdata.selectedRowKeys[0])
    }
    return Promise.resolve(res)
  })
}

// 表格搜索
function searchFunc () {
  nextTick(() => {
    templateTableRef.value.refTable(true)
  })
}

// 表格多选
function infoTableSelectChangeFunc(selectedRowKey, selectedRows) {
  vdata.selectedRow = selectedRows[0]
  vdata.selectedRowKeys = [vdata.selectedRow.templateId]
}

// 选择完毕
function okFunc(){
  emit('selectFinishFunc',  vdata.selectedRow)
  vdata.visible = false
}

// 显示
function show (templateId, mchNo, ifCode, channelMchNo) {
  vdata.selectedRowKeys = [] // 清空已选择的数据（选择光标）
  vdata.selectedRow = [] // 清空已选择的数据（选择的数据）
  vdata.searchData = {mchNo: mchNo, ifCode: ifCode} // 清空筛选项

  if (templateId) {
    vdata.selectedRowKeys =  [templateId]
  }

  vdata.channelMchNo = channelMchNo
  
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
      infoTableSelectChangeFunc(record.templateId, [record])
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
