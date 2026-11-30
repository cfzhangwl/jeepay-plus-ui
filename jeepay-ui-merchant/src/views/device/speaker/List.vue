<template>
  <page-header-wrapper>
    <a-card class="table-card">
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="onReset">
        <jeepay-text-up v-model:value="searchData['storeId']" :placeholder="'门店ID'" />
        <!-- <jeepay-text-up v-model:value="searchData['deviceId']" :placeholder="'设备ID'" /> -->
        <jeepay-text-up v-model:value="searchData['deviceNo']" :placeholder="'设备号'" />
        <jeepay-text-up v-model:value="searchData['deviceName']" :placeholder="'设备名称'" />
        <JeepaySelect v-model:value="searchData['provider']" placeholder="所属厂商">
          <a-select-option value="">全部</a-select-option>
          <a-select-option v-for="item in speakerList" :key="item.dictValue" :value="item.dictValue">{{ item.dictName }}</a-select-option>
        </JeepaySelect>
        <JeepaySelect v-model:value="searchData['state']" placeholder="状态">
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
        :search-data="searchData"
        row-key="deviceId"
        @btnLoadClose="btnLoading=false"
      >
        <template #topBtnSlot>
          <a-button v-if="$access('ENT_DEVICE_SPEAKER_ADD')" type="primary" @click="addFunc"><plus-outlined />新建</a-button>
        </template>

        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'bindType'">
            <a-tag v-if="record.bindType == 0" color="green">门店</a-tag>
            <a-tag v-if="record.bindType == 1" color="purple">码牌</a-tag>
          </template>
          
          <template v-if="column.key === 'state'">
            <JeepayTableColState :state="record.state" :showSwitchType="$access('ENT_DEVICE_SPEAKER_EDIT')" :onChange="(state) => { return updateState(record.deviceId, state)}" />
          </template>

          <template v-if="column.key === 'provider'">
            <a-tag :key="record.provider" color="processing">
              {{ (speakerList.length > 0 && speakerList.find(item => item.dictValue == record.provider) as any).dictName || '其他' }}
            </a-tag>
          </template>

          <template v-if="column.key === 'operation'">
            <JeepayTableColumns>
              <a-button v-if="$access('ENT_DEVICE_SPEAKER_EDIT')" type="link" @click="editFunc(record)">修改</a-button>
              <a-button v-if="$access('ENT_DEVICE_SPEAKER_TEST')" type="link" @click="speak(record.deviceId)">播报测试</a-button>
              <a-button v-if="$access('ENT_DEVICE_SPEAKER_UNBIND') && (userStore.userInfo['userType'] != '11' && userStore.userInfo['userType'] != '12')" type="link" style="color: red" @click="unBindFunc(record.deviceId)">解绑</a-button>
            </JeepayTableColumns>
          </template>
        </template>
      </JeepayTable>
    </a-card>
    <!-- 新增页面组件  -->
    <InfoAddOrEdit ref="infoAddOrEdit" :callbackFunc="searchFunc" :providerList="speakerList" />
    <!-- 测试设备组件  -->
    <TestDevice ref="testDevice" :callbackFunc="searchFunc" />
  </page-header-wrapper>
</template>

<script lang="ts">
export default {
  name: 'SpeakerList',
}
</script>

<script setup lang="ts">

import { API_URL_STORE_DEVICE, req, reqLoad, $unbindDevice, $getDictsByDictType } from '@/api/manage'
import InfoAddOrEdit from './AddOrEdit.vue'
import TestDevice from '../TestDevice.vue'
import {ref, reactive, getCurrentInstance, onMounted} from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/store/modules/user'

let speakerList = ref([]) as any

const { $infoBox, $access } = getCurrentInstance()!.appContext.config.globalProperties

const userStore = useUserStore()
const infoAddOrEdit = ref()
const testDevice = ref()
const infoTable = ref()
const deviceType = ref(1)

let tableColumns = reactive([
//   { title: '设备ID', fixed: 'left', dataIndex: 'deviceId' },
  { title: '设备号', dataIndex: 'deviceNo' },
  { key: 'provider', title: '设备厂商', },
  { title: '设备名称', dataIndex: 'deviceName', },
  { title: '门店编号', dataIndex: 'storeId',},
  { key: 'bindType', title: '绑定类型',},
  { key: 'state', title: '状态', },
  { dataIndex: 'createdAt', title: '创建时间',},
  { key: 'operation', title: '操作',  fixed: 'right', align: 'center'}
])

  let btnLoading = ref(false)
  let searchData = ref({})

  onMounted(() => {
    $getDictsByDictType('speaker').then((res) => {
      speakerList.value = res
    })

    searchData.value['deviceId'] = useRoute().query.deviceId
    searchFunc()
  })

  function reqTableDataFunc(params: any) { // 请求table接口数据
    return req.list(API_URL_STORE_DEVICE, Object.assign({ deviceType: deviceType.value }, params))
  }
  function searchFunc () { // 点击【查询】按钮点击事件
    btnLoading.value = true
    infoTable.value.refTable(true)
  }
  function addFunc () { // 业务通用【新增】 函数
    infoAddOrEdit.value.show({ deviceType: deviceType.value })
  }
  function editFunc (record: any) { // 业务通用【修改】 函数
    infoAddOrEdit.value.show(record)
  }
  function onReset(){ //重置搜索内容
    searchData.value = {}
  }
  function speak(recordId){ //重置搜索内容
    testDevice.value.show(recordId, 1)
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
  function unBindFunc(recordId) {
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
