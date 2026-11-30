<template>
  <page-header-wrapper>
    <a-card class="table-card">
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="onReset">
        <jeepay-text-up v-model:value="vdata.searchData.storeId" :placeholder="'门店ID'" />
        <jeepay-text-up v-model:value="vdata.searchData.deviceNo" :placeholder="'设备号'" />
        <JeepaySelect v-model:value="vdata.searchData.provider" placeholder="所属支付接口">
          <a-select-option value="">全部</a-select-option>
          <a-select-option v-for="item in vdata.ifCodeList" :key="item.ifCode" :value="item.ifCode">{{ item.ifName }}</a-select-option>
        </JeepaySelect>
        <JeepaySelect v-model:value="vdata.searchData.deviceType" placeholder="设备类型">
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="4">智能POS</a-select-option>
          <a-select-option value="8">收款码</a-select-option>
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
          <a-button v-if="$access('ENT_DEVICE_AUTO_POS_ADD')" type="primary" @click="addFunc"><plus-outlined />新建</a-button>
        </template>

        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'deviceNo'">
            <QrcodeOutlined v-if="isShowQr(record)" style="font-size: 16px" @click="showQrImgFunc(record)" />
            {{ record.deviceNo }}
          </template>

          <template v-if="column.key === 'state'">
            <JeepayTableColState :state="record.state" :showSwitchType="$access('ENT_DEVICE_AUTO_POS_EDIT')" :onChange="(state) => { return updateState(record.deviceId, state)}" />
          </template>

          <template v-if="column.key === 'provider'">
            <a-tag :key="record.provider" color="processing">
              {{ (vdata.ifCodeList.find(item => item.ifCode == record.provider) as any)?.ifName || '其他' }}
            </a-tag>
          </template>

          <template v-if="column.key === 'deviceType'">
            <template v-if="record.deviceType == 4">智能POS</template>
            <template v-if="record.deviceType == 8">收款码</template>
          </template>
 
          <template v-if="column.key === 'operation'">
            <!-- 操作列插槽 -->
            <JeepayTableColumns>
              <a-button v-if="$access('ENT_DEVICE_AUTO_POS_EDIT') && record.deviceType == 4" type="link" @click="editFunc(record)">修改</a-button>
              <a-button 
                v-if="$access('ENT_DEVICE_AUTO_POS_UNBIND') && (userStore.userInfo['userType'] != '11' && userStore.userInfo['userType'] != '12') && record.deviceType == 4"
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
import { API_URL_STORE_DEVICE, API_URL_IFDEFINES_LIST, req, reqLoad, $unbindDevice } from '@/api/manage'
import InfoAddOrEdit from '../CommonAddOrEdit.vue'
import { ref, reactive, getCurrentInstance, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import qrCode from '@/utils/qrCode.js'

const { $infoBox, $access, $viewerApi } = getCurrentInstance()!.appContext.config.globalProperties

const infoAddOrEdit = ref()
const bind = ref()
const infoTable = ref()
const userStore = useUserStore()

const deviceType = 4

let tableColumns = reactive([
  { title: '设备号', fixed: 'left', key: 'deviceNo', dataIndex: 'deviceNo' },
  { key: 'provider', title: '所属支付接口', dataIndex: 'provider', },
  { key: 'deviceType', title: '设备类型', dataIndex: 'deviceType', },
  { title: '门店编号', dataIndex: 'storeId',},
  { key: 'appId', dataIndex: 'appId', title: '应用ID', },
  { key: 'state', title: '状态', },
  { dataIndex: 'createdAt', title: '创建时间',},
  { key: 'operation', title: '操作', fixed: 'right',  align: 'center'}
])

  let btnLoading = ref(false)
  const vdata = reactive({
    ifCodeList: [], // 通道列表
    searchData: {} as any
  }) as any

  onMounted(() => {
    vdata.searchData.mchNo = useRoute().query.mchNo
    searchFunc()

    req.list(API_URL_IFDEFINES_LIST, { 'state': 1 }).then(res => { // 通道下拉选择列表
      vdata.ifCodeList = res.filter(r => r.wayCodes.some(s => s.wayCode == 'AUTO_POS' || s.wayCode == 'OUT_TRADE'))
    })
  })

  function reqTableDataFunc(params: any) { // 请求table接口数据
    // 默认查询智能POS和收款码类型设备
    params.unionDeviceType = '4,8'
    return req.list(API_URL_STORE_DEVICE, params)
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
  function bindFunc (record: any) { // 绑定设备函数
    bind.value.show(record)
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

// 是否展示二维码
function isShowQr(record) {
  if (record && record.deviceType == 8 && record.deviceParams) {
    let recordJson = JSON.parse(record.deviceParams)
    if (recordJson && recordJson.requestUrl) {
      return recordJson.requestUrl
    }
  }
}

// 显示二维码图片
function showQrImgFunc(record){
  // 设备信息不为空
  if (record && record.deviceParams) {
    let recordJson = JSON.parse(record.deviceParams)
    // 设备url不为空
    if (recordJson && recordJson.requestUrl) {
      // 获取
      let qrInfo = qrCode.drawImg(recordJson.requestUrl)
      $viewerApi({images: [qrInfo]})
    }
  }
}
</script>
