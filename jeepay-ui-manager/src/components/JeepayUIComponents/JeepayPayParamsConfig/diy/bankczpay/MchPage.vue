<template>
  <a-form ref="formRef" :model="vdata.currentConfig" layout="vertical" :rules="ifParamsRules">
    <a-row :gutter="16">
      <a-col span="12">
        <a-form-item label="商户号" name="merchantNo">
          <a-input v-model:value.trim="vdata.currentConfig['merchantNo']" placeholder="请输入商户号" />
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label=" ">
          <a-button type="primary" class="jeepay-m-btn" @click="infoExchangeFun()">
            <template #icon><setting-outlined /></template>
            异步通知配置
          </a-button>
          <span>(此设置需配置商户公钥)</span>
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="终端号" name="terminalCode">
          <a-input v-model:value.trim="vdata.currentConfig['terminalCode']" placeholder="请输入终端号" />
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="加密秘钥" name="encryptionKey">
          <a-input v-model:value.trim="vdata.currentConfig['encryptionKey']" :placeholder="vdata.encryptionField.encryptionKey?vdata.encryptionField.encryptionKey:'请输入加密秘钥'" />
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="商户公钥" name="terminalPublicKey">
          <a-textarea v-model:value.trim="vdata.currentConfig['terminalPublicKey']" :placeholder="vdata.encryptionField.terminalPublicKey?vdata.encryptionField.terminalPublicKey:'请输入商户公钥'" />
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="商户秘钥" name="terminalPrivateKey">
          <a-textarea v-model:value.trim="vdata.currentConfig['terminalPrivateKey']" :placeholder="vdata.encryptionField.terminalPrivateKey?vdata.encryptionField.terminalPrivateKey:'请输入终端秘钥'" />
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="平台公钥" name="publicKey">
          <a-textarea v-model:value.trim="vdata.currentConfig['publicKey']" :placeholder="vdata.encryptionField.publicKey?vdata.encryptionField.publicKey:'请输入平台公钥'" />
        </a-form-item>
      </a-col>
    </a-row>
  </a-form>
</template>
<script setup lang="ts">
import { upload, $channelApiService } from '@/api/manage'
import { ref, reactive, defineExpose, getCurrentInstance, inject } from 'vue'
const { $infoBox } = getCurrentInstance()!.appContext.config.globalProperties

const vdata: any = reactive ({
  isAdd: true,
  ifDefineArray: [], // 接口的配置定义项数组
  currentConfig: {} as any, // 当前配置项
  activeKey: ['1'], // 折叠默认展开
  action: upload.cert, // 上传文件地址
  encryptionField : { // 定义加密的字段
    // encryptionKey: '',
    // terminalPublicKey: '',
    // terminalPrivateKey: '',
    // publicKey: ''
  },
  mchParams: {
    encryptionKey: '',
    terminalPublicKey: '',
    terminalPrivateKey: '',
    publicKey: '',
    merchantNo: '',
  }

})

//表单规则
const ifParamsRules = reactive({
  merchantNo: [{ required: true, message: '请输入商户号', trigger: 'blur' }],
  encryptionKey: [{ required: true, message: '请输入加密秘钥', trigger: 'blur' }],
  terminalCode: [{ required: true, message: '请输入终端号', trigger: 'blur' }],
  terminalPublicKey: [{ required: true, message: '请输入商户公钥', trigger: 'blur' }],
  terminalPrivateKey: [{ required: true, message: '请输入终端秘钥', trigger: 'blur' }],
  publicKey: [{ required: true, message: '请输入平台公钥', trigger: 'blur' }],
})

// 当前的form
const formRef = ref()

// 获取上级注入的infoId
const injectInfoId = inject('infoId')

function getConfigParams(){
  return formRef.value.validate().then( () => {
    return convertEncryData()
  })

}

// 转换加密数据
function convertEncryData(){

  // 对象克隆
  let result = Object.assign({}, vdata.currentConfig)
  Object.keys(vdata.encryptionField).forEach(key => {
    // 加密数据 && 空串
    if (!result[key]) {
      delete result[key]
    }
  })

  return result
}

// 对外提供的页面的渲染函数 （ ifDefineArray = 接口的配置定义项数组，  currentConfig = 当前配置项,mchType=商户类型 ）
// 20230918 新增： isProcessStarField = true ( 是否处理 脱敏数据， 默认为 true  )
function pageRender(ifDefineArray, currentConfig, mchType, isProcessStarField = true){  
  // 赋值
  vdata.currentConfig = currentConfig
  vdata.mchParams = vdata.currentConfig

  // 处理加密数据字段
  if(isProcessStarField){
    Object.keys(vdata.encryptionField).forEach(key => {
      vdata.encryptionField[key] = vdata.currentConfig[key]
      
      delete vdata.currentConfig[key]
    })
  }

  // 重置form验证
  if (formRef.value !== undefined && formRef.value !== null) {
    formRef.value.resetFields()
  }

}

function infoExchangeFun(){
  return $channelApiService('bankczpay', 'bankczpay.branch.info.exchange', vdata.mchParams).then((res) => {
      if(res.channelState == 'CONFIRM_SUCCESS'){
         $infoBox.message.success('配置成功')
         return Promise.resolve()
      }
      $infoBox.modalError('接口请求失败：' + '[' + res.channelErrCode + ']' + res.channelErrMsg)
      return Promise.reject()
  })
}

// 消除参数空格
function changeFun(value) {
  if(vdata.currentConfig[value]) {
    vdata.currentConfig[value] = vdata.currentConfig[value].trim()
  }
}

defineExpose({ getConfigParams, pageRender })

</script>
