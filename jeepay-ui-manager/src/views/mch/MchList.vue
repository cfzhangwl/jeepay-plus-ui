<template>
  <page-header-wrapper>
    <a-card class="table-card">
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="() => { vdata.searchData= {} }" searchConditionNum="6">
        <JeepaySearchInfoInput v-model:value="vdata.searchData['mchNo']" placeholder="商户号" :textUpStyle="true" :mchNoAndName="true" showType="MCH" />
        <jeepay-text-up v-if="$hasAgentEnt()" v-model:value="vdata.searchData['agentNo']" :placeholder="'代理商号'" />
        <jeepay-text-up v-model:value="vdata.searchData['isvNo']" :placeholder="'服务商号'" />
        <jeepay-text-up v-model:value="vdata.searchData['mchName']" :placeholder="'商户名称'" />
        <jeepay-text-up v-model:value="vdata.searchData['loginUsername']" :placeholder="'商户登录名'" />
        <jeepay-text-up v-model:value="vdata.searchData['contactTel']" :placeholder="'手机号'" />
        <JeepaySelect v-model:value="vdata.searchData['state']" placeholder="商户状态">
          <a-select-option value="">
            全部
          </a-select-option>
          <a-select-option value="0">
            禁用
          </a-select-option>
          <a-select-option value="1">
            启用
          </a-select-option>
        </JeepaySelect>
        <JeepaySelect v-model:value="vdata.searchData['type']" placeholder="商户类型">
          <a-select-option value="">
            全部
          </a-select-option>
          <a-select-option value="1">
            普通商户
          </a-select-option>
          <a-select-option value="2">
            特约商户
          </a-select-option>
        </JeepaySelect>
      </JeepaySearchForm>

      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :init-data="true"
        :req-table-data-func="reqTableDataFunc"
        :table-columns="tableColumns"
        :search-data="vdata.searchData"
        row-key="mchNo"
        @btnLoadClose="btnLoading=false"
      >
        <template #topBtnSlot>
          <a-button v-if="$access('ENT_MCH_INFO_ADD')" type="primary" @click="addFunc">
            <plus-outlined />新建
          </a-button>
        </template>

        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'mchName'">
            <a v-if="$access('ENT_MCH_INFO_VIEW')" @click="detailFunc(record.mchNo)"><b>{{ record.mchName }}</b></a>
            <b v-else>{{ record.mchName }}</b>
          </template>

          <template v-if="column.key === 'state'">
            <a-badge :status="record.state === 1?'processing':'error'" :text="record.state === 1?'启用':'禁用'" />
          </template>

          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 1 ? 'green' : 'orange'">
              {{ record.type === 1 ? '普通商户':'特约商户' }}
            </a-tag>
          </template>

          <template v-if="column.key === 'operation'">
            <!-- 操作列插槽 -->
            <JeepayTableColumns>
              <a-button v-if="$access('ENT_MCH_INFO_EDIT')" type="link" @click="editFunc(record.mchNo)">修改</a-button>
              <a-button v-if="$access('ENT_MCH_APP')" type="link" @click="mchAppConfig(record.mchNo)">应用配置</a-button>
              <a-button v-if="$access('ENT_MCH_CONFIG_PAGE')" type="link" @click="mchConfigFunc(record.mchNo)">高级功能配置</a-button>
              <a-button v-if="$access('ENT_MCH_APPLYMENT_LIST') && record.type == 2" type="link" @click="toMchApplymentPage(record.mchNo)">进件管理</a-button>
              <a-button v-if="$access('ENT_MCH_STORE_LIST')" type="link" @click="mchStoreConfig(record.mchNo)">门店管理</a-button>
              <dr-children v-if="$access('ENT_DEVICE_QRC_LIST') || $access('ENT_DEVICE_SPEAKER_DEVICE_LIST') || $access('ENT_DEVICE_PRINTER_DEVICE_LIST') || $access('ENT_DEVICE_POS_DEVICE_LIST') || $access('ENT_DEVICE_AUTO_POS_LIST') || $access('ENT_DEVICE_PLUGIN_CDKEY_LIST') " title="设备管理">
                <a-button v-if="$access('ENT_DEVICE_QRC_LIST')" type="link" @click="mchQrCodeConfig(record.mchNo)">码牌管理</a-button>
                <a-button v-if="$access('ENT_DEVICE_SPEAKER_DEVICE_LIST')" type="link" @click="speakerConfig(record.mchNo)">云喇叭管理</a-button>
                <a-button v-if="$access('ENT_DEVICE_PRINTER_DEVICE_LIST')" type="link" @click="printerConfig(record.mchNo)">云打印管理</a-button>
                <a-button v-if="$access('ENT_DEVICE_POS_DEVICE_LIST')" type="link" @click="posConfig(record.mchNo)">扫码POS管理</a-button>
                <a-button v-if="$access('ENT_DEVICE_AUTO_POS_LIST')" type="link" @click="autoPosConfig(record.mchNo)">收单设备管理</a-button>
                <a-button v-if="$access('ENT_DEVICE_PLUGIN_CDKEY_LIST')" type="link" @click="cdKeyConfig(record.mchNo)">激活码管理</a-button>
              </dr-children>
              <dr-children v-if="$access('ENT_DIVISION_RECEIVER_GROUP_LIST') || $access('ENT_DIVISION_RECEIVER_LIST') || $access('ENT_MCH_CHANNEL_ACCOUNT') " title="分账管理">
                <a-button v-if="$access('ENT_DIVISION_RECEIVER_LIST')" type="link" @click="mchReceiverConfig(record.mchNo)">账号管理</a-button>
                <a-button v-if="$access('ENT_MCH_CHANNEL_ACCOUNT')" type="link" @click="channelAccountConfig(record.mchNo)">三方账户管理</a-button>
              </dr-children>
              <a-button v-if="$access('ENT_MCH_ALIPAY_SP_OPERATION') && record.type == 2" type="link" @click="isvOperationAuth(record.mchNo)">支付宝代运营授权</a-button>
              <a-button v-if="$access('ENT_MCH_INFO_DEL')" type="link" style="color: red" @click="delFunc(record.mchNo)">删除</a-button>
            </JeepayTableColumns>
          </template>
        </template>
      </JeepayTable>
    </a-card>
    <!-- 新增页面组件  -->
    <InfoAddOrEdit ref="infoAddOrEdit" :callback-func="searchFunc" />
    <!-- 详情页面组件  -->
    <InfoDetail ref="infoDetail" :callback-func="searchFunc" />

    <!--商户配置  -->
    <MchConfig ref="mchConfigRef" />
    <!--支付宝代运营授权  -->
    <IsvOperationAuth ref="isvOperationAuthRef" />
  </page-header-wrapper>
</template>
<script setup lang="ts">

import { API_URL_MCH_LIST, req, reqLoad } from '@/api/manage'
import InfoAddOrEdit from './AddOrEdit.vue'
import MchConfig from './MchConfig.vue'
import IsvOperationAuth from './IsvOperationAuth.vue'
import InfoDetail from './Detail.vue'
import { ref, reactive, getCurrentInstance, onMounted } from 'vue'
import router from '@/router'
const { $infoBox,$access, $hasAgentEnt } = getCurrentInstance()!.appContext.config.globalProperties

const infoDetail = ref()
const infoAddOrEdit = ref()
const mchConfigRef = ref()
const isvOperationAuthRef = ref()
const infoTable = ref()
let tableColumns = reactive([
  { key: 'mchName', title: '商户名称'},
  { key: 'mchNo', title: '商户号', dataIndex: 'mchNo' },
  { key: 'contactTel', title: '手机号', dataIndex: 'contactTel' },
  { key: 'agentNo', title: '代理商号', dataIndex: 'agentNo', agentEntCol: true },
  { key: 'isvNo', title: '服务商号', dataIndex: 'isvNo' },
  { key: 'state', title: '状态' },
  { key: 'type', title: '商户类型'  },
  { key: 'createdAt', title: '创建时间', dataIndex: 'createdAt' },
  { key: 'operation', title: '操作',  fixed: 'right', align: 'center'}
])

  let btnLoading = ref(false)
  const vdata = reactive({
    searchData: {} as any
  })

  function queryFunc () {
    btnLoading.value = true
    infoTable.value.refTable(true)
  }
  // 请求table接口数据
  function reqTableDataFunc(params: any) {
    return req.list(API_URL_MCH_LIST, params)
  }
  function searchFunc () { // 点击【查询】按钮点击事件
    infoTable.value.refTable(true)
  }

  function addFunc () { // 业务通用【新增】 函数
    infoAddOrEdit.value.show()
  }
  function editFunc (recordId: any) { // 业务通用【修改】 函数
    infoAddOrEdit.value.show(recordId)
  }

  function mchConfigFunc (recordId: any) { // 配置 函数
    mchConfigRef.value.show(recordId)
  }

  function detailFunc (recordId: any) { // 商户详情页
    infoDetail.value.show(recordId)
  }
    // 删除商户
  function delFunc (recordId: any) {
    $infoBox.confirmDanger('确认删除？', '该操作将删除商户下所有配置及用户信息', () => {
        reqLoad.delById(API_URL_MCH_LIST, recordId).then((res: any) => {
            infoTable.value.refTable(true)
            $infoBox.message.success('删除成功')
          })
    })
  }
  function mchAppConfig (recordId: any) { // 应用配置
      router.push({
        path: '/apps',
        query: { mchNo: recordId }
      })
  }
  function mchStoreConfig (recordId: any) { // 门店管理
    router.push({
      path: '/store',
      query: { mchNo: recordId }
    })
  }

  function mchReceiverConfig (recordId: any) { // 账号管理
    router.push({
      path: '/divisionReceiver',
      query: { mchNo: recordId }
    })
  }
  function mchQrCodeConfig (recordId: any) { // 静态码管理
    router.push({
      path: '/qrc',
      query: { mchNo: recordId }
    })
  }
    function speakerConfig (recordId: any) { // 云喇叭管理
    router.push({
      path: '/speaker/device',
      query: { mchNo: recordId }
    })
  }
    function printerConfig (recordId: any) { // 云打印管理
    router.push({
      path: '/printer/device',
      query: { mchNo: recordId }
    })
  }
    function posConfig (recordId: any) { // pos管理
      router.push({
        path: '/pos/device',
        query: { mchNo: recordId }
      })
    }
    function autoPosConfig (recordId: any) { // 收单设备管理
      router.push({
        path: '/auto/pos',
        query: { mchNo: recordId }
      })
    }
    function cdKeyConfig (recordId: any) { // 收银插件管理
      router.push({
        path: '/plugin/cdkey',
        query: { mchNo: recordId }
      })
    }

  function toMchApplymentPage(recordId){
    router.push({
      path: '/applyments',
      query: { mchNo: recordId }
    })
  }
  
  function channelAccountConfig(recordId){
    router.push({
      path: '/channel/account',
      query: { mchNo: recordId }
    })
  }

  function isvOperationAuth(recordId){
    isvOperationAuthRef.value.show(recordId)
  }

</script>
