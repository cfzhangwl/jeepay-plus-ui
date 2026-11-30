<template>
  <page-header-wrapper>
    <a-card>
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="() => { vdata.searchData= {} }">
        <jeepay-text-up v-model:value="vdata.searchData.templateId" :placeholder="'模板ID'" />
        <jeepay-text-up v-model:value="vdata.searchData.templateName" :placeholder="'模板名称'" />
        <!-- <JeepaySearchInfoInput v-model:value="vdata.searchData.mchNo" placeholder="商户号" :textUpStyle="true" :mchNoAndName="true" showType="MCH" /> -->
        <!-- <JeepayIfInfoSelect v-if="$access('ENT_PC_IF_DEFINE_LIST')" v-model:value="vdata.searchData.ifCode" /> -->
      </JeepaySearchForm>

      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :initData="false"
        :reqTableDataFunc="reqTableDataFunc"
        :tableColumns="tableColumns"
        :searchData="vdata.searchData"
        rowKey="templateId"
        @btnLoadClose="vdata.btnLoading=false"
      >
        <template #topBtnSlot>
          <div>
            <a-button v-if="$access('ENT_DIVISION_TEMPLATE_ADD')" type="primary" class="mg-b-30" @click="addFunc"><plus-outlined />新建</a-button>
          </div>
        </template>
        <template #bodyCell="{column,record}">
          <template v-if="column.key == 'templateId'">
            <a-button v-if="$access('ENT_DIVISION_TEMPLATE_VIEW')" type="link" @click="detailFunc(record.templateId)"><b>{{ record.templateId }}</b></a-button>
            <span v-else>{{ record.templateId }}</span>
          </template>
          <template v-if="column.key == 'ifCode'">
            {{ record.ifCode }}
            <br>
            {{ record.ifName }}
          </template>
          <!-- <template v-if="column.key == 'mchNo'">
            {{ record.mchNo }}
            <br>
            {{ record.mchName }}
          </template> -->
          <template v-if="column.key == 'op'">
            <!-- 操作列插槽 -->
            <a-button v-if="$access('ENT_DIVISION_TEMPLATE_EDIT')" type="link" @click="editFunc(record)">修改</a-button>
            <a-button v-if="$access('ENT_DIVISION_TEMPLATE_DELETE')" type="link" style="color: red" @click="delFunc(record.templateId)">删除</a-button>
          </template>
        </template>
      </JeepayTable>
    </a-card>

    <!-- 新增 / 修改 页面组件  -->
    <InfoAddOrEdit ref="infoAddOrEdit" :callbackFunc="searchFunc" />
  </page-header-wrapper>
</template>
<script setup lang="ts">
import { API_URL_DIVISION_TEMPLATE, req } from '@/api/manage'
import InfoAddOrEdit from './AddOrEdit.vue'
import { useRoute } from 'vue-router'
import { reactive, onMounted, ref, getCurrentInstance } from 'vue'
const { $access,$infoBox } = getCurrentInstance()!.appContext.config.globalProperties

const tableColumns = reactive([
  { key: 'templateId', title: '模板ID', dataIndex: 'templateId' },
  { key: 'templateName', title: '模板名称', dataIndex: 'templateName'  },
  // { key: 'mchNo', title: '所属商户', dataIndex: 'mchNo'  },
  { key: 'ifCode', title: '所属渠道', dataIndex: 'ifCode' },
  { key: 'channelMchNo', title: '渠道商户号', dataIndex: 'channelMchNo' },
  { key: 'createdBy', title: '创建人', dataIndex: 'createdBy' },
  { key: 'createdAt', title: '创建时间', dataIndex: 'createdAt' },
  { key: 'op', title: '操作',  fixed: 'right', align: 'center' }
])

const infoAddOrEdit  =ref()
const infoTable = ref()
const vdata = reactive ({
  tableColumns: tableColumns,
  searchData: {} as any,
  btnLoading: false
})

    const queryFunc = () => {
      vdata.btnLoading = true
      infoTable.value.refTable(true)
    }

    onMounted(() => {
      vdata.searchData['mchNo'] = useRoute().query.mchNo
      queryFunc()
    })

    // 请求table接口数据
    function reqTableDataFunc(params){
      return req.list(API_URL_DIVISION_TEMPLATE, params)
    }
    function searchFunc () { // 点击【查询】按钮点击事件
      vdata.btnLoading = true // 打开查询按钮上的loading
      infoTable.value.refTable(true)
    }
    function addFunc() { // 业务通用【新增】 函数
      infoAddOrEdit.value.show()
    }
    function editFunc(record) { // 业务通用【修改】 函数
      infoAddOrEdit.value.show(record)
    }
    function detailFunc(recordId) { // 业务通用【详情】 函数
      
    }
    function delFunc (recordId) { // 业务通用【删除】 函数
     $infoBox.confirmDanger('确认删除？', '', () => {
        // 需要【按钮】loading 请返回 promise对象， 不需要请直接返回null
        return req.delById(API_URL_DIVISION_TEMPLATE, recordId).then(res => {
          $infoBox. message.success('删除成功！')
         infoTable.value.refTable(false)
        })
      })
    }
</script>
