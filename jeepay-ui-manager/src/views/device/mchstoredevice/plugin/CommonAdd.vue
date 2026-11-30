<template>
  <a-form ref="commonAddFormRef" :model="vdata.currentConfig" layout="horizontal">
    <a-divider orientation="left"><a-tag color="#FF4B33">设备编号配置</a-tag></a-divider>

    <a-col :span="24">
      <a-form-item label="输入方式" name="deviceInputMode" :rules="{ required: true, message: '请选择输入方式', trigger: 'blur' }">
        <a-radio-group v-model:value="vdata.currentConfig.deviceInputMode">
          <a-radio :value="1">逐条输入</a-radio>
          <a-radio :value="2">批量输入</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-row>
        <a-col :span="5">
          <a-form-item v-if="vdata.currentConfig.deviceInputMode == 2">
            <a-upload
              v-model:fileList="fileList"
              :maxCount="1"
              :beforeUpload="beforeUpload"
              accept=".xls,.xlsx"
              list-type="text"
              :headers="vdata.headers"
              :data="vdata.formParams"
              :action="API_URL_UPLOAD_EXCEL_CDKEY_URL"
              @change="handleChange"
            >
              <a-button>点击上传</a-button>
            </a-upload>
          </a-form-item>
        </a-col>
        <a-col :span="3">
          <a-form-item v-if="vdata.currentConfig.deviceInputMode == 2">
            <a-button type="primary" @click="excelExportFunc">
              导出模版
            </a-button>
          </a-form-item>
        </a-col>
      </a-row>
    </a-col>

    <!-- 逐条输入 -->
    <template v-if="vdata.currentConfig.deviceInputMode == 1">
      <a-row v-for="(item, index) in vdata.currentConfig.deviceList" :key="index" justify="start" type="flex">
        <a-col :span="11">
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
    <a-row v-if="vdata.currentConfig.deviceInputMode == 2" justify="start" type="flex">
      <a-col :span="11">
        <a-form-item label="设备号" name="deviceTextarea" :rules="{ required: true, message: '请输入设备号', trigger: 'blur' }">
          <a-textarea v-model:value="vdata.currentConfig.deviceTextarea" :rows="8" placeholder="请输入" />
          <div class="jeepay-tip-text" style="display: flex;flex-direction: column">
            <span>多个时，回车下一行继续输入，例如：</span>
            <span>111</span>
            <span>222</span>
            <span>上传Excel条数限制,最多10000条</span>
          </div>
        </a-form-item>
      </a-col>
    </a-row>

    <!-- <template v-else>
      <a-row justify="start" type="flex">
        <a-col :span="10" style="margin-right: 15px;">
          <a-form-item
            label="设备号"
            :name="['deviceNo']"
            :rules="{
              required: true,
              message: '设备号不能为空',
              trigger: 'blur',
            }"
          >
            <a-input v-model:value="vdata.currentConfig.deviceNo" placeholder="请输入" />
          </a-form-item>
        </a-col>
        <a-col :span="10">
          <a-form-item label="码牌ID">
            <a-input v-model:value="vdata.currentConfig.bindQrcId" placeholder="请输入" />
          </a-form-item>
        </a-col>
      </a-row>
    </template> -->
  </a-form>
</template>

<script lang="ts" setup>
import { reactive, ref, defineExpose, defineProps, getCurrentInstance} from 'vue'
import appConfig from '@/config/appConfig'
import storage from '@/utils/jeepayStorageWrapper'
import fileDownload from 'js-file-download'
import { message } from 'ant-design-vue'
import {req,$exportExcel,API_URL_UPLOAD_EXCEL_CDKEY_URL} from '@/api/manage'

const { $infoBox } = getCurrentInstance()!.appContext.config.globalProperties

const props:any = defineProps({
  callbackFunc: { type: Function, default:null },
  currentConfig: { type: Array, default: () => [] },
})
 
// 当前的form
const commonAddFormRef = ref()

const  vdata = reactive({
  currentConfig: {
    deviceList: [{ deviceNo: '' }],
    deviceInputMode: 1
  } as any, // 配置对象

  isAdd: true, // 新增 or 修改页面标志
  formParams: {}, // 上传参数
  headers: {}, // 放入token
}) as any

  // 对外提供的页面的渲染函数 （ ifDefineArray = 接口的配置定义项数组，  currentConfig = 当前配置项 ）
/* function pageRender(currentConfig: any, deviceType: any, isAdd:boolean){

  vdata.isAdd = isAdd
  
  // 赋值
  if (currentConfig) {
    vdata.currentConfig = currentConfig
  }

  // 重置form验证
  if (formRef.value !== undefined && formRef.value !== null) {
    formRef.value.resetFields()
  }
} */

// 对外提供的获取配置参数函数 （返回JSON类型）
function getConfigParams(){
  let newItems:any = []

  if (vdata.currentConfig.deviceInputMode == 2) {
    const arr = vdata.currentConfig.deviceTextarea.split(/[\s\n]/)
    arr.forEach(item => {
      newItems.push({
        deviceNo: item
      })
    })
    
  }else if (vdata.currentConfig.deviceInputMode == 1) {
    vdata.currentConfig.deviceList.forEach(r => {
      newItems.push({
        deviceNo: r.deviceNo
      })
    })
  }

  return newItems
}

function addDomain() {
  vdata.currentConfig.deviceList.push({
    deviceNo: ''
  })
}

function removeDomain(item) {
  const index = vdata.currentConfig.deviceList.indexOf(item)
  if (index != -1) {
    vdata.currentConfig.deviceList.splice(index, 1)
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
    vdata.currentConfig.deviceTextarea = info.file.response.data
  }
}

// 本地上传的方式，需要设置的form和header等信息
function localUploadResetInfo() {
  //action
  vdata.action = API_URL_UPLOAD_EXCEL_CDKEY_URL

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


defineExpose({ getConfigParams, commonAddFormRef })

</script>
<style>
.delete-button {
  cursor: pointer;
  position: relative;
  font-size: 24px;
  transition: all 0.3s;
}
</style>
