<template>
  <page-header-wrapper>
    <a-card>
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="() => { vdata.searchData= {} }">
        <jeepay-text-up v-model:value="vdata.searchData.dictName" :placeholder="'字典名称'" />
        <jeepay-text-up v-model:value="vdata.searchData.dictType" :placeholder="'字典类型'" />
        <JeepaySelect v-model:value="vdata.searchData.state" placeholder="状态">
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="0">禁用</a-select-option>
          <a-select-option value="1">启用</a-select-option>
        </JeepaySelect>
      </JeepaySearchForm>
     
      <div class="table-box">
        <!-- 列表渲染 -->
        <JeepayTable
          ref="mainTableRef"
          class="table-item"
          :initData="true"
          :reqTableDataFunc="reqMainTableDataFunc"
          :tableColumns="mainTableColumns"
          :searchData="vdata.searchData"
          rowKey="dictId"
          :rowSelection="{ type: 'radio',selectedRowKeys: [vdata.selectedMainRecord.dictId], onChange: selectMainItemFunc }"
        >
          <template #topBtnSlot>
            <a-button v-if="$access('ENT_SYS_DICT_ADD')" type="primary" @click="addDictTypeFunc"><plus-outlined />新建字典类型</a-button>
          </template>
        
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'dictName'">
              <b>{{ record.dictName }}</b>
            </template> <!-- 自定义插槽 -->
          
            <template v-if="column.dataIndex === 'state'">
              <a-badge :status="record.state === 0?'error':'processing'" :text="record.state === 0?'禁用':'启用'" />
            </template>

            <template v-if="column.dataIndex === 'op'">
              <!-- 操作列插槽 -->
              <JeepayTableColumns>
                <a-button v-if="$access('ENT_SYS_DICT_EDIT')" type="link" @click="editDictTypeFunc(record.dictId)">修改</a-button>
                <a-button v-if="$access('ENT_SYS_DICT_DEL')" type="link" style="color: red" @click="delFunc(record.dictId)">删除</a-button>
              </JeepayTableColumns>
            </template>
          </template>
        </JeepayTable>

        <JeepayTable
          v-if="vdata.selectedMainRecord.dictId"
          ref="subTableRef"
          class="table-item"
          :initData="false"
          :reqTableDataFunc="reqSubTableDataFunc"
          :tableColumns="subTableColumns"
          rowKey="dictId"
        >
          <template #topBtnSlot>
            <a-button v-if="$access('ENT_SYS_DICT_ADD')" type="primary" @click="addDictValueFunc"><plus-outlined />新建 [{{ vdata.selectedMainRecord.dictName }}] 字典键值</a-button>
          </template>
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'state'">
              <a-badge :status="record.state === 0?'error':'processing'" :text="record.state === 0?'禁用':'启用'" />
            </template>
            
            <template v-if="column.dataIndex === 'op'">
              <!-- 操作列插槽 -->
              <JeepayTableColumns>
                <a-button v-if="$access('ENT_SYS_DICT_EDIT')" type="link" @click="editDictValueFunc(record.dictId)">修改</a-button>
                <a-button v-if="$access('ENT_SYS_DICT_DEL')" type="link" style="color: red" @click="delFunc(record.dictId)">删除</a-button>
              </JeepayTableColumns>
            </template>
          </template>
        </JeepayTable>
      </div>
    </a-card>
    <!-- 新增 or 修改  -->
    <SysDict ref="sysDictRef" :callbackFunc="searchFunc" />
  </page-header-wrapper>
</template>
<script lang="ts">
export default {
  name: 'DictPage',
}
</script>
<script setup lang="ts">
import { API_URL_SYS_DICT, req, reqLoad } from '@/api/manage'
import SysDict from './AddOrEdit.vue'
import { ref, reactive, nextTick, getCurrentInstance } from 'vue'

const mainTableColumns = reactive([
  { title: '字典名称', dataIndex: 'dictName', },
  { title: '字典类型', dataIndex: 'dictType',  },
  { title: '状态', dataIndex: 'state',  },
  { title: '创建时间', dataIndex: 'createdAt', },
  { dataIndex: 'op', title: '操作',  fixed: 'right', align: 'center' }
])

const subTableColumns = reactive([
  { title: '字典名称', dataIndex: 'dictName', },
  { title: '字典键值', dataIndex: 'dictValue', },
  { title: '状态', dataIndex: 'state',  },
  { title: '排序', dataIndex: 'dictSort', },
  { title: '创建时间', dataIndex: 'createdAt', },
  { dataIndex: 'op', title: '操作',  fixed: 'right', align: 'center' }
])

const { $infoBox, $access } = getCurrentInstance()!.appContext.config.globalProperties

const mainTableRef = ref()
const subTableRef = ref()
const sysDictRef = ref()

const vdata:any = reactive({
  btnLoading: false,
  searchData: {},

  selectedMainRecord: {}
})

// 请求table接口数据
function reqMainTableDataFunc (params) {
  return req.list(API_URL_SYS_DICT, Object.assign(params, { selectType: 'dictType' }))
}
// 请求嵌套table接口数据
function reqSubTableDataFunc (params) {
  return req.list(API_URL_SYS_DICT, Object.assign(params, { selectType: 'dictValue', dictType: vdata.selectedMainRecord.dictType }))
}


// 选择字典类型
function selectMainItemFunc (selectedRowKeys, selectedRows) {
  vdata.selectedMainRecord = selectedRows[0]
  nextTick(() => {
    subTableRef.value.refTable(true)  
  })
  
}

const searchFunc = function () { // 点击【查询】按钮点击事件
  nextTick(() => {
    mainTableRef.value.refTable(true)
    subTableRef.value.refTable(true)
  })
}

const addDictTypeFunc = function () { // 【新增】 函数
  sysDictRef.value.show(null, null)
}

const addDictValueFunc = function () { // 业务通用【新增】 函数
  sysDictRef.value.show(null, vdata.selectedMainRecord.dictType)
}

const editDictTypeFunc = function (recordId) { // 业务通用【修改】 函数
  sysDictRef.value.show(recordId, null)
}

const editDictValueFunc = function (recordId) { // 业务通用【修改】 函数
  sysDictRef.value.show(recordId, vdata.selectedMainRecord.dictType)
}

const delFunc = (dictId) => {
  $infoBox.confirmDanger('确认删除？', '', () => {
    req.delById(API_URL_SYS_DICT, dictId).then(res => {
      $infoBox.message.success('删除成功！')
      searchFunc()
    })
  })
}

</script>
<style lang="less" scoped>
.table-box {
  display: flex;
  // padding: 0 30px 30px;
  gap: 0 30px;

  .table-item {
    width: 50%;
  } 
}

/deep/ .ant-table-wrapper {
  margin: 0;
}
</style>
