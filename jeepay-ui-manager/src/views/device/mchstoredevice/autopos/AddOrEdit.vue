<template>
  <a-drawer
    v-model:visible="vdata.drawerVisible"
    :mask-closable="false"
    :title=" vdata.isAdd ? '新增设备' : '修改设备' "
    :body-style="{ paddingBottom: '80px' }"
    width="40%"
    class="drawer-width"
    @close="onClose"
  >
    <a-form v-if="vdata.drawerVisible" ref="infoFormModel" :model="vdata.saveObject" layout="horizontal" :rules="vdata.rules">
      <a-row v-if="vdata.isAdd" justify="space-between" type="flex">
        <a-col :span="24">
          <a-form-item label="选择支付接口" name="provider">
            <a-select v-model:value="vdata.saveObject.provider" :disabled="!vdata.isAdd" placeholder="请选择支付接口">
              <a-select-option v-for="d in vdata.ifCodeList" :key="d.ifCode" v-model:value="d.ifCode">
                {{ d.ifName }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="批次号" name="batchId">
            <a-input v-model:value="vdata.saveObject.batchId" placeholder="请输入批次号" />
          </a-form-item>
        </a-col>
      </a-row>

      <a-row v-else justify="space-between" type="flex">
        <a-col :span="16">
          <a-form-item label="设备名称" name="deviceName">
            <a-input v-model:value="vdata.saveObject.deviceName" placeholder="请输入设备名称" />
          </a-form-item>
        </a-col>
        <a-col v-if="vdata.saveObject.provider == 'sxyltpay'" :span="16" justify="space-between" type="flex">
          <a-form-item label="设备sn号" name="deviceNo">
            <a-input v-model:value="vdata.saveObject.deviceNo" placeholder="请输入设备sn号" />
          </a-form-item>
          <a-form-item label="设备链接" name="requestUrl">
            <a-textarea v-model:value="vdata.saveObject.requestUrl" style="height: 120px" placeholder="请输入设备链接" />
          </a-form-item>
          <a-form-item v-if="vdata.saveObject.requestUrl" label="链接码">
            <QrcodeVue style="font-size: 16px;margin-left: 10%;" :size="200" :value="vdata.saveObject.requestUrl" class="qrcode" />
          </a-form-item>
        </a-col>
        <a-col v-else :span="16" justify="space-between" type="flex">
          <a-form-item label="设备号" name="deviceNo">
            <a-input v-model:value="vdata.saveObject.deviceNo" placeholder="请输入设备号" />
          </a-form-item>
        </a-col>
      </a-row>

      <template v-if="vdata.isAdd">
        <a-col :span="24">
          <a-form-item label="">
            <a-radio-group v-model:value="vdata.deviceInputMode">
              <a-radio :value="1">逐条添加</a-radio>
              <a-radio :value="2">批量添加</a-radio>
            <!-- <a-radio :value="3">导入Excel</a-radio> -->
            </a-radio-group>
          </a-form-item>
          <a-row>
            <a-col :span="5">
              <a-form-item v-if="vdata.deviceInputMode == 2">
                <a-upload
                  v-model:fileList="fileList"
                  :maxCount="1"
                  :beforeUpload="beforeUpload"
                  accept=".xls,.xlsx"
                  list-type="text"
                  :headers="vdata.headers"
                  :data="vdata.formParams"
                  :action="API_URL_UPLOAD_EXCEL_FILE_URL"
                  @change="handleChange"
                >
                  <a-button>点击上传</a-button>
                </a-upload>
              </a-form-item>
            </a-col>
            <a-col :span="3">
              <a-form-item v-if="vdata.deviceInputMode == 2">
                <a-button type="primary" @click="excelExportFunc">
                  导出模版
                </a-button>
              </a-form-item>
            </a-col>
          </a-row>
        </a-col>

        <!-- 逐条输入 -->
        <template v-if="vdata.deviceInputMode == 1">
          <div v-if="vdata.saveObject.provider == 'sxyltpay'" style="justify-content: space-between; display: flex; align-items: center;">
            <a-alert type="warning" closable style="width: 100%; margin-bottom: 20px;">
              <template #message>
                <span style="font-size: large;">“设备号”和“收款码URL”的获取方法：</span><br>
                <span>1. 进入【服务商管理-更多-支付配置】，选择“首信易互联互通支付”渠道， 通过“渠道配置”查询。
                  <br>其中：sn号对应设备号，静码链接对应收款码URL。</span><br>
                <span>2. 联系渠道运营人员，下载设备excel文档获取。</span>
              </template>
            </a-alert>
          </div>
     
          <a-row v-for="(item, index) in vdata.saveObject.deviceList" :key="index" justify="start" type="flex">
            <a-col v-if="vdata.saveObject.provider == 'sxyltpay'" :span="20" style="margin-right: 15px;">
              <a-form-item
                layout="vertical"
                label="设备信息"
                :name="['deviceList', index, 'deviceNo']"
                :rules="{
                  required: true,
                  message: '设备信息不能为空',
                  trigger: 'blur',
                }"
              >
                <a-input v-model:value="item.deviceNo" placeholder="请输入：设备号_收款码URL" />
              </a-form-item>
            </a-col>
            <a-col v-else :span="10" style="margin-right: 15px;">
              <a-form-item
                layout="vertical"
                label="设备号"
                :name="['deviceList', index, 'deviceNo']"
                :rules="{
                  required: true,
                  message: '设备号不能为空',
                  trigger: 'blur',
                }"
              >
                <a-input v-model:value="item.deviceNo" placeholder="请输入" />
              </a-form-item>
            </a-col>
            <a-button v-if="index >= 1" danger type="link" @click="removeDomain(item)"><MinusCircleOutlined class="delete-button" /></a-button>
          </a-row>
          <a-col :span="24">
            <a-form-item>
              <a-button type="dashed" @click="addDomain"><PlusOutlined />新增</a-button>
            </a-form-item>
          </a-col>
        </template>

        <!-- 批量输入 -->
        <a-row v-if="vdata.deviceInputMode == 2" justify="start" type="flex">
          <a-col :span="24">
            <a-form-item label="设备信息">
              <a-textarea v-model:value="vdata.deviceTextarea" :rows="8" placeholder="请输入" />
              <div class="jeepay-tip-text" style="display: flex;flex-direction: column">
                <span v-if="vdata.saveObject.provider == 'sxyltpay'">多设备之间以英文逗号隔开（设备号_收款码URL,设备号_收款码URL），例如：IO91844810..._http://nucc.hkrt.com/...,IO91844810..._http://nucc.hkrt.com/...</span>
                <span v-else>多设备号之间以英文逗号隔开，例如：111,222,333;上传Excel条数限制,最多10000条</span>
              </div>
            </a-form-item>
          </a-col>
        </a-row>
      </template>
    </a-form>
    <div class="drawer-btn-center">
      <a-button :style="{ marginRight: '8px' }" style="margin-right:8px" @click="onClose"><close-outlined />取消</a-button>
      <a-button type="primary" :loading="vdata.btnLoading" @click="handleOkFunc"><check-outlined />保存</a-button>
    </div>
  </a-drawer>
</template>

<script lang="ts" setup>
import { API_URL_STORE_DEVICE, API_URL_IFDEFINES_LIST, req ,API_URL_UPLOAD_EXCEL_FILE_URL,$exportExcel } from '@/api/manage'
import { defineProps, getCurrentInstance, reactive, ref } from 'vue'
import QrcodeVue from 'qrcode.vue'
import axios from 'axios'
import appConfig from '@/config/appConfig'
import storage from '@/utils/jeepayStorageWrapper'
import fileDownload from 'js-file-download'
import { message } from 'ant-design-vue'

  const { $infoBox } = getCurrentInstance()!.appContext.config.globalProperties
 
  const props = defineProps({
    callbackFunc: { type: Function, default:null }
  })

  const infoFormModel = ref()

  const  vdata = reactive({
    ifCodeList: [] as any, // 支付接口列表
    storeList: [] as any, // 门店列表
    btnLoading: false,
    isAdd: true, // 新增 or 修改页面标志

    deviceInputMode: 1, // 设备号输入方式：1-逐条 2-批量
    deviceTextarea: '', // 批量输入设备号model

    saveObject: {} as any, // 数据对象
    recordId: null, // 更新对象ID
    drawerVisible: false, // 是否显示弹层/抽屉
    rules: {
      provider: [{ required: true, message: '请选择支付接口', trigger: 'blur' }],
      deviceNo: [{ required: true, message: '请输入设备号', trigger: 'blur' }],
      requestUrl: [{ required: true, message: '请输入设备链接', trigger: 'blur' }],
    },
    formParams: {}, // 上传参数
    headers: {}, // 放入token
  }) as any


  function show (record: any) { // 弹层打开事件
  
    vdata.isAdd = !record.deviceId

    vdata.saveObject = { 'state': 1, deviceList: [{ deviceNo: '' }] }
    vdata.saveObject.deviceType = record.deviceType
    if (infoFormModel.value != undefined) {
      infoFormModel.value.resetFields()
    }

    req.list(API_URL_IFDEFINES_LIST, { 'state': 1 }).then(res => { // 通道下拉选择列表
      vdata.ifCodeList = res.filter(r => r.wayCodes.some(s => s.wayCode == 'AUTO_POS' || s.wayCode == 'OUT_TRADE'))
    })
    
    if (!vdata.isAdd) { // 修改信息 延迟展示弹层
      vdata.recordId = record.deviceId

      req.getById(API_URL_STORE_DEVICE, vdata.recordId).then((res: any) => {
        vdata.saveObject = res
        if (vdata.saveObject.deviceType == 8) {
          vdata.saveObject.requestUrl = JSON.parse(res.deviceParams).requestUrl
        }
      })
    }

    vdata.drawerVisible = true // 立马展示弹层信息
  }

   // 保存
  function  handleOkFunc () {
    infoFormModel.value.validate().then((valid: any) =>{
      vdata.btnLoading = true

    //   vdata.saveObject.deviceType = 4 // 智能POS类型

    //   if (vdata.saveObject.provider == 'sxyltpay') {
    //     vdata.saveObject.deviceType = 8 // 收款码类型
    //   }

      // 请求接口
      if (vdata.isAdd) {

        // 设备号赋值，以 , 隔开的字符串
        vdata.saveObject.deviceNoParams = vdata.deviceTextarea
        if (vdata.deviceInputMode == 1) {
          vdata.saveObject.deviceNoParams = vdata.saveObject.deviceList.map((item) => {
            return item.deviceNo
          }).join(',')
        }

        req.add(API_URL_STORE_DEVICE, vdata.saveObject).then((res: any) => {
          successFunc('保存成功')
          vdata.deviceTextarea = ''
        }).catch((err: any) => {
          vdata.btnLoading = false
        })

      } else {
        let { deviceNo, deviceName, provider, requestUrl } = vdata.saveObject

        if (provider == 'sxyltpay') {
          deviceNo = deviceNo + '_' + requestUrl
        }
        req.updateById(API_URL_STORE_DEVICE, vdata.recordId, { deviceNo, deviceName }).then((res: any) => {
          successFunc('修改成功')
        }).catch((err: any) => {
          vdata.btnLoading = false
        })
      }
    })
  }

  function successFunc(e: string) { // 新增/更新成功
    vdata.btnLoading = false
    $infoBox.message.success(e)
    props.callbackFunc()
    vdata.drawerVisible = false
  }

  function  onClose () { // 关闭抽屉
    vdata.drawerVisible = false
    vdata.deviceTextarea = ''
  }

  function addDomain() {
  vdata.saveObject.deviceList.push({
    deviceNo: ''
  })
}

function removeDomain(item) {
  const index = vdata.saveObject.deviceList.indexOf(item)
  if (index != -1) {
    vdata.saveObject.deviceList.splice(index, 1)
  }
}
// 显示二维码图片
function showQrImgFunc(record){
  if (record.deviceParams) {
    const deviceJson = JSON.parse(record.deviceParams)
    if (deviceJson.requestUrl) {
      return deviceJson.requestUrl
    }
  }
}

const fileList = ref([])
// 限制文件格式
const beforeUpload = (file: File) => {
const isExcel = file.type === 'application/vnd.ms-excel' || 
                file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  if (!isExcel) {
    message.error('只允许上传Excel文件')
    return false  // 返回false将阻止文件上传 
  }
  return true 
}
const handleChange = (info) => {
  if (info.file.status == 'done') {
    vdata.deviceTextarea = info.file.response.data
  }
}


// 本地上传的方式，需要设置的form和header等信息
function localUploadResetInfo() {
  //action
  vdata.action = API_URL_UPLOAD_EXCEL_FILE_URL

  // token
  vdata.headers[appConfig.ACCESS_TOKEN_NAME] = storage.getToken()

  // params
  vdata.formParams = {}
}
localUploadResetInfo()

// 导出模版
function excelExportFunc(){
  return $exportExcel('/api/store/device/exportExcel', {'pageSize': -1}).then(res => {
      fileDownload(res.data, '设备号.xlsx')
  }).catch ((error) =>{console.log(error)} )
}

defineExpose({
  show
})
</script>
