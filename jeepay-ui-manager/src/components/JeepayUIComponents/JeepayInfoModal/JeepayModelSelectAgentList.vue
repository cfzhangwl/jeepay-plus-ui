<template>
  <div>
    <a-modal v-model:visible="vdata.visible" width="80%" title="选择代理商" @ok="okFunc">
      <div class="modal-div">
        <!-- 代理商列表 -->
        <div class="modal-div1">
          <div class="search">
            <a-input v-model:value="vdata.searchData.agentName" class="rate-input" placeholder="代理商名称" />
            <a-input v-model:value="vdata.searchData.agentNo" class="rate-input" placeholder="代理商号" />
            <!-- <a-input v-model:value="vdata.searchData.isvName" class="rate-input" placeholder="服务商名称" /> -->
            <a-input v-model:value="vdata.searchData.isvNo" class="rate-input" placeholder="服务号" />
            <a-button type="primary" @click="searchFunc"><template #icon><search-outlined /></template>查询</a-button>
            <a-button style="margin-left: 8px" @click="() => vdata.searchData = {} "><reload-outlined />重置</a-button>
          </div>

          <div class="list-table">
            <JeepayTable
              ref="infoTable"
              :initData="false"
              :reqTableDataFunc="reqTableDataFunc"
              :tableColumns="tableColumns"
              :searchData="vdata.searchData"
              rowKey="agentNo"
              :rowSelection="{ type: 'radio', selectedRowKeys: vdata.selectedRowKeys, onChange: infoTableSelectChangeFunc }"
              :customRow="infoCustomRow"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'agentName'">
                  {{ record.agentName }}
                </template>
              </template>
            </JeepayTable>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { API_URL_AGENT_LIST, req } from '@/api/manage'
import { reactive, ref, defineExpose, nextTick, getCurrentInstance } from 'vue'

// 定义向父组件 通讯 func 
const emit = defineEmits(['selectFinishFunc'])

const tableColumns = ref([
  { key: 'agentName', title: '代理商名称', dataIndex: 'agentName'},
  { key: 'agentNo', title: '代理商号', dataIndex: 'agentNo'},
  { key: 'isvName', title: '服务商名称', dataIndex: 'isvName'},
  { key: 'isvNo', title: '服务商号', dataIndex: 'isvNo'},
  { key: 'createdAt', title: '创建时间', dataIndex: 'createdAt'},
])

// 当前 table 组件
const infoTable = ref()

// 响应式数据 
const vdata :any = reactive ({
  visible: false,
  searchData: {},
  selectedRowKeys: [],
  selectedRow: {}
})

// 请求table接口数据
function reqTableDataFunc (params){
  return req.list(API_URL_AGENT_LIST, Object.assign({}, params, vdata.searchData))
}

// 表格搜索
function searchFunc () {
  nextTick(() => {
    infoTable.value.refTable(true)
  })
}

// 表格多选
function infoTableSelectChangeFunc(selectedRowKey, selectedRows) {
  vdata.selectedRow = selectedRows[0]
  vdata.selectedRowKeys = [vdata.selectedRow.agentNo]
}

// 选择完毕
function okFunc(){
  emit('selectFinishFunc',  vdata.selectedRow)
  vdata.visible = false
}

// 显示
function show (agentNo, isvNo) {
  
  vdata.selectedRowKeys = [] // 清空已选择的数据
  vdata.searchData.isvNo = isvNo

  if (agentNo) {
    vdata.selectedRowKeys =  [agentNo]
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
      infoTableSelectChangeFunc(record.agentNo, [record])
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
