<template>
  <page-header-wrapper>
    <a-card class="table-card">
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="onReset">
        <jeepay-text-up v-model:value="vdata.searchData.storeId" :placeholder="'门店ID'" />
        <jeepay-text-up v-model:value="vdata.searchData.deviceNo" :placeholder="'设备号'" />
        <jeepay-text-up v-model:value="vdata.searchData.deviceName" :placeholder="'设备名称'" />
        <JeepaySelect v-model:value="vdata.searchData.provider" placeholder="设备厂商">
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="wxpayQWPro">微信青蛙pro</a-select-option>
          <a-select-option value="alipayQT">支付宝蜻蜓</a-select-option>
        </JeepaySelect>
        <JeepaySelect v-model:value="vdata.searchData.state" placeholder="状态">
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="0">禁用</a-select-option>
          <a-select-option value="1">启用</a-select-option>
        </JeepaySelect>
      </JeepaySearchForm>
      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :init-data="false"
        :req-table-data-func="reqTableDataFunc"
        :table-columns="tableColumns"
        :search-data="vdata.searchData"
        row-key="deviceId"
        @btnLoadClose="btnLoading=false"
      >
        <template #topBtnSlot>
          <a-button v-if="$access('ENT_DEVICE_FACE_APP_ADD')" type="primary" @click="addFunc"><plus-outlined />新建</a-button>
        </template>

        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'bindState'">
            <template v-if="record.bindState == 0"><exclamation-circle-outlined />未绑定</template>
            <template v-else>已绑定商户: {{ record.mchNo }} ({{ record.mchName }})<br>应用： {{ record.appId }}<br>门店： {{ record.storeId }} ({{ record.storeName }})</template>
          </template>
          
          <template v-if="column.key === 'state'">
            <JeepayTableColState :state="record.state" :showSwitchType="$access('ENT_DEVICE_AUTO_POS_EDIT')" :onChange="(state) => { return updateState(record.deviceId, state)}" />
          </template>

          <template v-if="column.key === 'provider'">
            <a-tag :color="record.provider == 'wxpayQWPro' ? 'green' : 'blue'">
              {{ record.provider == 'wxpayQWPro' ? '微信青蛙pro':'支付宝蜻蜓' }}
            </a-tag>
          </template>
 
          <template v-if="column.key === 'operation'">
            <!-- 操作列插槽 -->
            <JeepayTableColumns>
              <a-button v-if="$access('ENT_DEVICE_FACE_APP_EDIT')" type="link" @click="editFunc(record)">修改</a-button>
              <a-button
                v-if="$access('ENT_DEVICE_FACE_APP_UNBIND') && (userStore.userInfo['userType'] != '11' && userStore.userInfo['userType'] != '12')" 
                type="link" 
                style="color: red" 
                @click="deBindFunc(record.deviceId)"
              >
                解绑
              </a-button>
            </JeepayTableColumns>
          </template>
        </template>
      </JeepayTable>
    </a-card>

    <!-- 新增页面组件  -->
    <InfoAddOrEdit ref="infoAddOrEdit" :callbackFunc="searchFunc" />
  </page-header-wrapper>
</template>
<script setup lang="ts">
import { API_URL_STORE_DEVICE, req, reqLoad, $unbindDevice } from '@/api/manage'
import InfoAddOrEdit from '../CommonAddOrEdit.vue'
import { ref, reactive, getCurrentInstance, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/store/modules/user'

const { $infoBox, $access, $hasAgentEnt } = getCurrentInstance()!.appContext.config.globalProperties

const userStore = useUserStore()
const infoAddOrEdit = ref()
const infoTable = ref()

const deviceType = 6

let tableColumns = reactive([
  { title: '设备号', fixed: 'left', dataIndex: 'deviceNo', },
  { key: 'provider', title: '设备厂商', dataIndex: 'provider', },
  { title: '设备名称', dataIndex: 'deviceName',  },
  { title: '门店编号', dataIndex: 'storeId',},
  { key: 'appId', dataIndex: 'appId', title: '应用ID', },
  { key: 'state', title: '状态', },
  { dataIndex: 'createdAt', title: '创建时间',},
  { key: 'operation', title: '操作', fixed: 'right',  align: 'center'}
])

  let btnLoading = ref(false)
  const vdata = reactive({
    allotByBatchIdVisible: false, // 批次划拨设备弹窗
    searchData: {} as any,
    allotObject: {
      agentNo: null, // 划拨代理商号
      allotType: null, // 划拨类型：select-勾选划拨  batch-批次划拨
      batchId: null, // 批次号，划拨类型为 batch-批次划拨 时必填
      allotDeviceIds: [] as any, // 要划拨的设备ID，划拨类型为 select-勾选划拨 时必填
    } as any, // 划拨设备对象
    allotDeviceIdList: [] as any, // 要划拨的设备ID，划拨类型为 select-勾选划拨 时必填
    allotRules: {
      batchId: [{ required: true, message: '请输入批次号', trigger: 'blur' }]
    }
  }) as any

  onMounted(() => {
    vdata.searchData.mchNo = useRoute().query.mchNo
    searchFunc()
  })

  function reqTableDataFunc(params: any) { // 请求table接口数据
    return req.list(API_URL_STORE_DEVICE, Object.assign({ deviceType: deviceType }, params))
  }
  function searchFunc () { // 点击【查询】按钮点击事件
    btnLoading.value = true
    infoTable.value.refTable(true)
  }
  function addFunc () { // 业务通用【新增】 函数
    infoAddOrEdit.value.show({ deviceType: deviceType })
  }
  function editFunc (record: any) { // 业务通用【修改】 函数
    infoAddOrEdit.value.show(record)
  }
  function onReset(){ //重置搜索内容
    vdata.searchData = {}
  }
  function updateState (recordId, state) { // 【更新状态】
      const title = state ? '确认启用？' : '确认禁用？'
      const content = state ? '' : '禁用后该设备将无法使用！'
      return new Promise<void>((resolve, reject) => {
        $infoBox.confirmDanger(title, content, () => {
          return reqLoad.updateById(API_URL_STORE_DEVICE, recordId, { state: state }).then(res => {
            searchFunc()
            resolve()
          }).catch(err => reject(err))
        },
          () => {
          reject(new Error())
        })
      })
    }

  // 解绑设备
  function deBindFunc(recordId) {
    const title = '确认解绑？'
    const content = '解绑后商户将无法使用该设备！'
    $infoBox.confirmDanger(title, content, () => {
      return $unbindDevice(recordId).then(res => {
        infoTable.value.refTable(true)
        $infoBox.message.success('解绑成功')
      })
    })
  }
</script>
