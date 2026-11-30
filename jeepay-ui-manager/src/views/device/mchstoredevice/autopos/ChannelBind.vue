
<template>
  <div>
    <a-drawer
      v-model:visible="vdata.isShow" 
      title="报备管理"
      width="60%"
      :mask-closable="false"
      @close="vdata.isShow = false"
    >
      <!-- <a-checkbox style="margin-left:30px" @change="(e) => batchChecked(e.target.checked)">全选</a-checkbox> -->
      <!-- <a-button type="primary" @click="batchSend(1)">批量报备</a-button> &nbsp; -->
      <!-- <a-button type="primary" @click="batchSend(0)">批量注销</a-button> &nbsp; -->
      <!-- <br><br> -->
      <div style="justify-content: space-between;display: flex;align-items: center;margin-left: 30px;">
        <a-alert v-if="vdata.messageShow" type="warning" closable :after-close="handleClose" style="width: 80%;">
          <template #message>
            <span style="font-size: large;color: red;">请先绑定设备，再进行报备，提示报备成功即可。</span><br>
            <span>操作说明：</span><br>
            <span><span style="color: red;">绑定</span>：设备将与当前商户、应用；sxyltpay支付公司商户号进行绑定。注：无法与支付公司侧解绑！</span><br>
            <span><span style="color: red;">报备</span>：设备位置信息以当前绑定的门店位置信息为准进行配置！</span><br>
            <span><span style="color: red;">修改</span>：修改当前商户经纬度，次数限制，请谨慎修改！！！</span>
          </template>
        </a-alert>
      </div>
      <br>
      <a-table :dataSource="vdata.tableDataSource" :columns="tableColumns" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'batch'"><a-checkbox v-model:checked="record.checked" /></template>
          <template v-if="column.key === 'ifCode'">{{ record.ifName }}({{ record.ifCode }})</template>
          <template v-if="column.key === 'state'">
            <a-badge v-if="record.channelBindInfo.state == 0" status="default" text="未操作" /> 
            <a-badge v-if="record.channelBindInfo.state == 1" status="success" text="绑定成功" />
            <a-badge v-if="record.channelBindInfo.state == 2" status="error" text="绑定失败" /> 
            <a-tooltip v-if="record.channelBindInfo.state == 2" :title="record.channelBindInfo.errInfo">
              <info-circle-outlined />
            </a-tooltip>
          </template>

          <template v-if="column.key === 'info'">
            {{ record.channelBindInfo.channelTrmNo }}
          </template>

          <template v-if="column.key === 'op'">
            <a-button v-if="record.channelBindInfo.state == 0 || record.channelBindInfo.state == 2" type="link" @click="sendup(record.ifCode, 1)">绑定</a-button>
            <a-button v-if="record.channelBindInfo.state == 1" type="link" @click="sendup(record.ifCode, 2)">报备</a-button>
            <a-button v-if="record.channelBindInfo.state == 1" type="link" @click="sendup(record.ifCode, 3)">修改</a-button>
            <a-button type="link" @click="showDiyDiv(record.ifCode, record.channelBindInfo)">自定义</a-button>
          </template>
        </template>
      </a-table>
    </a-drawer>

    <a-modal v-model:visible="vdata.isShowDiyDiv" title="自定义" :confirmLoading="vdata.confirmLoading" @ok="handleOkFunc">
      <a-form ref="infoDiyFormModel">
        <a-form-item label="状态">
          <a-radio-group v-model:value="vdata.diyModel.state">
            <a-radio :value="0">未操作</a-radio> <a-radio :value="1">报备成功</a-radio>  <a-radio :value="2">报备失败</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="参数">
          <a-textarea v-model:value="vdata.diyModel.channelTrmNo" />
        </a-form-item>
        <hr>
        <p style="color: indianred">注意: 若填写错误将有可能导致下单异常！ </p>
      </a-form>
    </a-modal>
  </div>
</template>
<script lang="ts" setup>
import { req, reqLoad, API_URL_STORE_DEVICE }from '@/api/manage'
import { reactive, ref, nextTick, getCurrentInstance } from 'vue'

const { $infoBox, $access } = getCurrentInstance()!.appContext.config.globalProperties

const tableColumns = [
  {key: 'batch', title: '选择', width: '70px' },
  {key: 'ifCode', title: '渠道', width: '270px'  },
  {key: 'state', title: '状态', width: '270px'  },
  // {key: 'info', title: '渠道信息', width: '270px' },
  {key: 'op', title: '操作', width: '260px' },
          
]

const props = defineProps({
  callbackFunc: { type: Function, default: () => ({}) }
})

const vdata : any = reactive({

  isShow: false,
  isShowDiyDiv: false,
  confirmLoading: false, // 显示确定按钮loading图标
  deviceId: null, // 更新对象ID
  tableDataSource: [],
  diyModel: {}, //自定义状态model 
  record: {}, // 信息
  ifCode: '',
  messageShow: true,
})

/** 报备 */
function sendup(ifCode, reqType, refFlag = true){

  let title = reqType==1?'确认绑定设备至当前渠道商户号下？':reqType==2?'确认报备当前设备位置信息？':'确认更新当前商户位置信息？'

  let message = reqType==1?'设备将与当前商户号：' + vdata.record.mchNo + '应用ID：' + vdata.record.appId + ' 渠道：' + ifCode + '支付公司商户号进行绑定。注：无法与支付公司侧解绑！'
  :reqType==2?'设备位置信息以当前绑定的门店位置信息为准进行配置！'
  :'修改当前商户经纬度，次数限制，请谨慎修改！！！'

  $infoBox.confirmDanger(title, message, () => {
    return reqLoad.add(API_URL_STORE_DEVICE + '/channelSendup/' + vdata.deviceId, { ifCode: vdata.ifCode, reqType: reqType }).then(res => {

    if(res && res.channelState && res.channelState == 'CONFIRM_FAIL') {
      $infoBox.message.error(res.channelErrCode + ' ' + res.channelErrMsg)
    }else {
      $infoBox.message.success(ifCode + ': 操作成功')
    }
    if(refFlag){
      getTableDataSource()
    }
    }).catch(err => console.log(err))

  })
}

function handleOkFunc(){
   return reqLoad.add(API_URL_STORE_DEVICE + '/channelBindInfos/' + vdata.deviceId, vdata.diyModel).then(res => {
    $infoBox.message.success('操作成功')
    show(vdata.record) // 刷新页面
    vdata.isShowDiyDiv = false

  }).catch(err => console.log(err))
  
}

function showDiyDiv(ifCode, model){
  vdata.diyModel = {ifCode: ifCode, state: model.state, channelTrmNo: model.channelTrmNo}
  vdata.isShowDiyDiv = true
}


// 显示 & 初始化地图
function show (record) { // 弹层打开事件
  vdata.record = record
  vdata.deviceId = record.deviceId
  vdata.ifCode = record.provider

  getTableDataSource()
}

function getTableDataSource() {
  return reqLoad.getById(API_URL_STORE_DEVICE + '/channelBindInfos', vdata.deviceId, { ifCode: vdata.ifCode }).then(res => {
    vdata.tableDataSource = res
    vdata.isShow = true // 立马展示弹层信息
  }).catch(err => console.log(err))
}

function handleClose() {
  vdata.messageShow = false
}
defineExpose({show})
</script>
