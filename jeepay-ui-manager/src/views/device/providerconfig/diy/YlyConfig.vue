<template>
  <a-form v-if="vdata.currentConfig" ref="formRef" :model="vdata.currentConfig" layout="vertical" :rules="vdata.formRules">
    <a-divider orientation="left">
      <a-tag color="#FF4B33">易联云设备参数配置</a-tag>
    </a-divider>
    <a-row justify="space-between" type="flex">
      <a-col :span="12">
        <a-form-item label="clientId" name="clientId">
          <a-input v-model:value.trim="vdata.currentConfig.clientId" placeholder="请输入" />
        </a-form-item>
      </a-col>
    </a-row>
    <a-row justify="space-between" type="flex">
      <a-col :span="12">
        <a-form-item label="clientSecret" name="clientSecret">
          <a-input v-model:value.trim="vdata.currentConfig.clientSecret" :placeholder="vdata.configDataDesen.clientSecret || '请输入'" />
        </a-form-item>
      </a-col>
    </a-row>
 
    <a-row justify="start">
      <a-col :span="12">
        <a-form-item label="accessToken" name="accessToken">
          <a-input v-model:value.trim="vdata.currentConfig.accessToken" :placeholder="vdata.configDataDesen.accessToken || '请输入'" />
        </a-form-item>
      </a-col>
      <a-col :span="2" style="margin-top: 30px;margin-left: 15px;">
        <a-button type="primary" :loading="vdata.btnLoading" @click="queryAccessToken">查询Token</a-button>
      </a-col>
    </a-row>
    <a-row justify="space-between" type="flex">
      <a-col :span="24">
        <a-form-item label="推送应用公钥" name="pushPublicKey">
          <a-input v-model:value.trim="vdata.currentConfig.pushPublicKey" :placeholder="vdata.configDataDesen.pushPublicKey || '请输入'" />
        </a-form-item>
      </a-col>
      <a-col :span="24">
        <a-form-item label="易联云公钥" name="platPublicKey">
          <a-textarea v-model:value.trim="vdata.currentConfig.platPublicKey" :placeholder="vdata.configDataDesen.platPublicKey || '请输入'" />
        </a-form-item>
      </a-col>
      <a-alert :message="vdata.ylyPushUrlMsg" type="warning" />
      <a-alert v-if="!vdata.recordId" style="margin-top: 10px;" message="新建后进入修改页面，可查看完整推送地址。" type="warning" />
    </a-row>
  </a-form>
</template>

<script lang="ts" setup>
import { $getqrCodePaySiteUrl, $getYlyToken } from '@/api/manage'
import {reactive, ref, defineExpose, getCurrentInstance} from 'vue'
const { $infoBox } = getCurrentInstance()!.appContext.config.globalProperties

  // 当前的form
  const formRef = ref()

  const vdata = reactive({
    // 配置对象
    currentConfig: {} as any,
    deviceType: null, // 设备类型： 1-云喇叭, 2-云打印
    isAdd: true, // 新增 or 修改页面标志
    customContentSuffix: '${amount}元', // 自定义语音播报内容后缀
    btnLoading: false,  // 查询Token按钮loading
    payHostUrl: '', // 支付系统域名
    ylyPushUrlMsg: '易联云推送地址配置：支付域名+/api/yly/pay/+厂商配置ID（创建后列表参数）',
    recordId: '', // ID
    configDataDesen: {
      clientId: '',
      clientSecret: '',
      accessToken: '',
      pushPublicKey: '',
      platPublicKey: ''
    },
    // 表单规则
    formRules: {
      clientId: [{ required: true, message: '请输入clientId', trigger: 'blur' }],
      clientSecret: [{ required: false, trigger: 'blur' }, {
        validator: (rule, value) => {
          if (!vdata.configDataDesen.clientSecret && !value) {
            return Promise.reject('请输入clientSecret')
          }
          return Promise.resolve()
        }
      }],
      accessToken: [{ required: false, trigger: 'blur' }, {
        validator: (rule, value) => {
          if (!vdata.configDataDesen.accessToken && !value) {
            return Promise.reject('请输入accessToken')
          }
          return Promise.resolve()
        }
      }],
    }
  })

// 对外提供的页面的渲染函数 （ currentConfig = 当前配置项 ）
function pageRender(currentConfig: any, isAdd, recordId){
  if (recordId) {
    vdata.recordId = recordId
  }
  // 赋值
  if (currentConfig) {
    vdata.currentConfig = currentConfig
  }

  vdata.configDataDesen.clientId = vdata.currentConfig.clientId

  vdata.configDataDesen.clientSecret = vdata.currentConfig.clientSecret
  vdata.currentConfig.clientSecret = ''

  vdata.configDataDesen.accessToken = vdata.currentConfig.accessToken
  vdata.currentConfig.accessToken = ''

  vdata.configDataDesen.pushPublicKey = vdata.currentConfig.pushPublicKey
  vdata.currentConfig.pushPublicKey = ''

  vdata.configDataDesen.platPublicKey = vdata.currentConfig.platPublicKey
  vdata.currentConfig.platPublicKey = ''

  // 重置form验证
  if (formRef.value !== undefined && formRef.value !== null) {
    formRef.value.resetFields()
  }
}

// 对外提供的获取配置参数函数 （返回JSON类型）
function getConfigParams(){
  return formRef.value.validate().then( () => {

    // 处理加密数据字段
    Object.keys(vdata.configDataDesen).forEach(key => {
      // 加密数据 && 空串
      if (!vdata.currentConfig[key]) {
        delete vdata.currentConfig[key]
      }
    })

    return vdata.currentConfig
  })
}

// 点击获取accessToken
function queryAccessToken() {
  if (!vdata.currentConfig.clientId) {
    return $infoBox.message.error('请先填写：clientId')
  }
  if (!vdata.currentConfig.clientSecret) {
    return $infoBox.message.error('请先填写：clientSecret')
  }

  $getYlyToken(vdata.payHostUrl, {clientId: vdata.currentConfig.clientId, clientSecret: vdata.currentConfig.clientSecret}).then(res => {
    if (res) {
      res = JSON.parse(res)
      let resJson = res.body
      // 成功获取到TOKEN
      if (resJson && resJson.access_token) {
        // token赋值
        vdata.currentConfig.accessToken = resJson.access_token
        $infoBox.message.success('accessToken 获取成功')
      }
    }else{
      $infoBox.message.error('accessToken 获取失败')
      vdata.btnLoading = false
    }
  
  }).finally( () => {
    vdata.btnLoading = false
  })
}

// 查询支付系统的URL
$getqrCodePaySiteUrl().then(res => {
  // 支付请求域名
  vdata.payHostUrl = res

  // 推送配置地址
  vdata.ylyPushUrlMsg = '易联云推送地址配置：'+vdata.payHostUrl+'/api/yly/pay/'
  if (vdata.recordId) {
    vdata.ylyPushUrlMsg = vdata.ylyPushUrlMsg + vdata.recordId
  }else{
    vdata.ylyPushUrlMsg = vdata.ylyPushUrlMsg + '+厂商配置ID（创建后列表参数）'
  }
})

defineExpose({ getConfigParams, pageRender })

</script>
