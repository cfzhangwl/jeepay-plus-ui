<template>
  <a-form ref="formRef" :model="vdata.currentConfig" layout="vertical" :rules="ifParamsRules">
    <a-row v-if="vdata.mchType === 1" :gutter="16">
      <a-col span="24">
        <a-form-item label="环境配置" name="sandbox">
          <a-radio-group v-model:value="vdata.currentConfig.sandbox">
            <a-radio :value="1">沙箱环境</a-radio>
            <a-radio :value="0">生产环境</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="渠道商编" name="merchantNo">
          <a-input v-model:value.trim="vdata.currentConfig.merchantNo" placeholder="请输入渠道商编" @change="changeFun('merchantNo')" />
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label=" ">
          <a-button type="primary" class="jeepay-m-btn" @click="infoExchangeFun()">
            <template #icon><setting-outlined /></template>
            获取SM4秘钥
          </a-button>
          <span style="margin-left: 5px;">(此操作需配置商编、SM2私钥、SM3秘钥)</span>
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="门店号" name="storeNo">
          <a-input v-model:value.trim="vdata.currentConfig.storeNo" placeholder="请输入门店号" @change="changeFun('storeNo')" />
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="机具号" name="termNo">
          <a-input v-model:value.trim="vdata.currentConfig.termNo" placeholder="请输入机具号" @change="changeFun('termNo')" />
        </a-form-item>
      </a-col>
      <a-col span="24">
        <a-form-item label="SM2公钥（非必填）" name="sm2PublicKey">
          <a-textarea v-model:value="vdata.currentConfig.sm2PublicKey" :placeholder="vdata.encryptionField.sm2PublicKey || '请输入SM2公钥'" type="textarea" @change="changeFun('sm2PublicKey')" />
        </a-form-item>
      </a-col>
      <a-col span="24">
        <a-form-item label="SM2私钥（获取SM4秘钥）" name="sm2PrivateKey">
          <a-textarea v-model:value="vdata.currentConfig.sm2PrivateKey" :placeholder="vdata.encryptionField.sm2PrivateKey || '请输入SM2私钥'" type="textarea" @change="changeFun('sm2PrivateKey')" />
        </a-form-item>
      </a-col>
      <a-col span="24">
        <a-form-item label="签名SM3秘钥（获取SM4秘钥&请求签名&同步验签）" name="sm3PrivateKey">
          <a-textarea v-model:value="vdata.currentConfig.sm3PrivateKey" :placeholder="vdata.encryptionField.sm3PrivateKey || '请输入签名SM3秘钥'" type="textarea" @change="changeFun('sm3PrivateKey')" />
        </a-form-item>
      </a-col>
      <a-col span="24">
        <a-form-item label="SM4秘钥（请求加密&异步解密）" name="sm4Key">
          <a-textarea v-model:value="vdata.currentConfig.sm4Key" :placeholder="vdata.encryptionField.sm4Key || '请输入SM4秘钥'" type="textarea" @change="changeFun('sm4Key')" />
        </a-form-item>
      </a-col>
    </a-row>
    <a-row v-else-if="vdata.mchType === 2" :gutter="16">
      <a-col span="24">
        <a-form-item label="环境配置">
          <a-radio-group v-model:value="vdata.currentConfig.sandbox">
            <a-radio :value="1">沙箱环境</a-radio>
            <a-radio :value="0">生产环境</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="渠道商编" name="merchantNo">
          <a-input v-model:value.trim="vdata.currentConfig.merchantNo" placeholder="请输入渠道商编" @change="changeFun('merchantNo')" />
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label=" ">
          <a-button type="primary" class="jeepay-m-btn" @click="infoExchangeFun()">
            <template #icon><setting-outlined /></template>
            获取SM4秘钥
          </a-button>
          <span style="margin-left: 5px;">(此操作需配置商编、SM2公钥、SM3秘钥；若沙箱环境请直接配置SM4秘钥。)</span>
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="门店号" name="storeNo">
          <a-input v-model:value.trim="vdata.currentConfig.storeNo" placeholder="请输入门店号" @change="changeFun('storeNo')" />
        </a-form-item>
      </a-col>
      <a-col span="12">
        <a-form-item label="机具号" name="termNo">
          <a-input v-model:value.trim="vdata.currentConfig.termNo" placeholder="请输入机具号" @change="changeFun('termNo')" />
        </a-form-item>
      </a-col>
      <a-col span="24">
        <a-form-item label="SM2公钥（获取SM4秘钥）" name="sm2PublicKey">
          <a-textarea v-model:value="vdata.currentConfig.sm2PublicKey" :placeholder="vdata.encryptionField.sm2PublicKey || '请输入SM2公钥'" type="textarea" @change="changeFun('sm2PublicKey')" />
        </a-form-item>
      </a-col>
      <a-col span="24">
        <a-form-item label="SM2私钥（非必填）" name="sm2PrivateKey">
          <a-textarea v-model:value="vdata.currentConfig.sm2PrivateKey" :placeholder="vdata.encryptionField.sm2PrivateKey || '请输入SM2私钥'" type="textarea" @change="changeFun('sm2PrivateKey')" />
        </a-form-item>
      </a-col>
      <a-col span="24">
        <a-form-item label="签名SM3秘钥（获取SM4秘钥&请求签名&同步验签）" name="sm3PrivateKey">
          <a-textarea v-model:value="vdata.currentConfig.sm3PrivateKey" :placeholder="vdata.encryptionField.sm3PrivateKey || '请输入签名SM3秘钥'" type="textarea" @change="changeFun('sm3PrivateKey')" />
        </a-form-item>
      </a-col>
      <a-col span="24">
        <a-form-item label="SM4秘钥（请求加密&异步解密）" name="sm4Key">
          <a-textarea v-model:value="vdata.currentConfig.sm4Key" :placeholder="vdata.encryptionField.sm4Key || '请输入SM4秘钥'" type="textarea" @change="changeFun('sm4Key')" />
        </a-form-item>
      </a-col>
    </a-row>
  </a-form>
</template>
<script setup lang="ts">
import { upload, $channelApiService } from '@/api/manage'
import { ref, reactive, defineExpose, inject, getCurrentInstance } from 'vue'
const { $infoBox } = getCurrentInstance()!.appContext.config.globalProperties

const vdata = reactive ({
  mchType: 1, //商户类型
  isAdd: true,
  ifDefineArray: [], // 接口的配置定义项数组
  currentConfig: {} as any, // 当前配置项
  liteConfig: {} as any, // 小程序配置项
  activeKey: ['1'], // 折叠默认展开
  action: upload.cert, // 上传文件地址
  encryptionField : { // 定义加密的字段
    sm2PublicKey: '',
    sm2PrivateKey: '',
    sm3PrivateKey: '',
    sm4Key: '',
  },
  mchParams: {
    merchantNo: '',
    sm2PrivateKey: '',
    sm3PrivateKey: '',
    sm4Type: '',
    sandbox: 0,
  }
})

// 获取上级注入的infoId
const injectInfoId = inject('infoId')

// 获取上级注入的func
const initPageFunc : any = inject('initPageFunc')

//表单规则
const ifParamsRules = reactive({
      merchantNo: [{required: true, message: '请输入渠道商编号', trigger: 'blur'}],
      storeNo: [{required: true, message: '请输入渠道商编号', trigger: 'blur'}],
      channelNo: [{required: true, message: '请输入渠道商编号', trigger: 'blur'}],
      sandbox: [{required: true, type: 'number', message: '请选择环境', trigger: 'blur'}],
      // sm2PublicKey: [{
      //   trigger: 'blur', validator: (rule, value) => {
      //     if (!vdata.encryptionField[rule.field] && !value) {
      //       return Promise.reject(new Error('请输入SM2公钥'))
      //     }
      //     return Promise.resolve()
      //   }
      // }],
      sm2PrivateKey: [{
        trigger: 'blur', validator: (rule, value) => {
          if (!vdata.encryptionField[rule.field] && !value) {
            return Promise.reject(new Error('请输入SM2私钥'))
          }
          return Promise.resolve()
        }
      }],
      sm3PrivateKey: [{
        trigger: 'blur', validator: (rule, value) => {
          if (!vdata.encryptionField[rule.field] && !value) {
            return Promise.reject(new Error('请输入签名SM3秘钥'))
          }
          return Promise.resolve()
        }
      }],
      sm4Key: [{
        trigger: 'blur', validator: (rule, value) => {
          if (!vdata.encryptionField[rule.field] && !value) {
            return Promise.reject(new Error('请输入SM4秘钥'))
          }
          return Promise.resolve()
        }
      }],
      })

// 当前的form
const formRef = ref()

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
  vdata.mchType = mchType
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

// 消除参数空格
function changeFun(value) {
  if(vdata.currentConfig[value]) {
    vdata.currentConfig[value] = vdata.currentConfig[value].trim()
  }
}


function infoExchangeFun(){
  vdata.mchParams.sm4Type = 'pay'
  vdata.mchParams.sandbox = vdata.currentConfig.sandbox
  console.log(vdata.mchParams)
  
  return $channelApiService('lzccbpay', 'lzccbpay.getsm4key', vdata.mchParams).then((res) => {
    console.log(res)
    
      if(res.channelState == 'CONFIRM_SUCCESS'){
         vdata.currentConfig.sm4Key = res.channelOrderId

         $infoBox.message.success('获取成功')
         return Promise.resolve()
      }
      if (res.channelErrMsg) {
        $infoBox.modalError('接口请求失败：' + res.channelErrMsg)
      }
      return Promise.reject()
  })
}
defineExpose({ getConfigParams, pageRender })

</script>
