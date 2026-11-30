<template>
  <a-form v-if="vdata.currentConfig" ref="formRef" :model="vdata.currentConfig" layout="vertical" :rules="vdata.formRules">
    <a-divider orientation="left">
      <a-tag color="#FF4B33">传盛语智设备参数配置</a-tag>
    </a-divider>
    <a-row justify="space-between" type="flex">
      <a-col :span="16">
        <a-form-item label="支付成功语音播报内容" name="customContent">
          <a-input v-model:value.trim="vdata.currentConfig.customContent" placeholder="请输入" :suffix="vdata.customContentSuffix" />
          <span class="jeepay-tip-text">1、播报语音自动拼接`${amount}元`，播报时`${amount}`将替换为订单金额<br>
            2、为空将使用默认播报内容，如：微信收款xxx元</span>
        </a-form-item>
      </a-col>
      <a-col :span="10">
        <a-form-item label="参数类型" name="paramsType">
          <a-radio-group v-model:value="vdata.currentConfig.paramsType">
            <a-radio :value="'0'">
              HTTP请求
            </a-radio>
            <a-radio :value="'1'">
              MQTT请求
            </a-radio>
          </a-radio-group>
        </a-form-item>
      </a-col>
    </a-row>
    <a-row v-if="vdata.currentConfig.paramsType === '1'" justify="space-between" type="flex">
      <a-col :span="11">
        <a-form-item label="accessKey" name="accessKey">
          <a-input v-model:value.trim="vdata.currentConfig.accessKey" placeholder="请输入" />
        </a-form-item>
      </a-col>
      <a-col :span="11">
        <a-form-item label="accessSecret" name="accessSecret">
          <a-input v-model:value.trim="vdata.currentConfig.accessSecret" :placeholder="vdata.configDataDesen.accessSecret || '请输入'" />
        </a-form-item>
      </a-col>
      <a-col :span="11">
        <a-form-item label="des3Code" name="des3Code">
          <a-input v-model:value.trim="vdata.currentConfig.des3Code" placeholder="请输入" />
        </a-form-item>
      </a-col>
      <a-col :span="11">
        <a-form-item label="实例ID" name="iotInstanceId">
          <a-input v-model:value.trim="vdata.currentConfig.iotInstanceId" placeholder="请输入" />
        </a-form-item>
      </a-col>
      <a-col :span="11">
        <a-form-item label="产品ID" name="productKey">
          <a-input v-model:value.trim="vdata.currentConfig.productKey" placeholder="请输入" />
        </a-form-item>
      </a-col>
    </a-row>
    <a-row v-else justify="space-between" type="flex">
      <a-col :span="11">
        <a-form-item label="accessKeyId" name="accessKeyId">
          <a-input v-model:value.trim="vdata.currentConfig.accessKeyId" placeholder="请输入" />
        </a-form-item>
      </a-col>
      <a-col :span="11">
        <a-form-item label="accessKeySecret" name="accessKeySecret">
          <a-input v-model:value.trim="vdata.currentConfig.accessKeySecret" :placeholder="vdata.configDataDesen.accessKeySecret || '请输入'" />
        </a-form-item>
      </a-col>
    </a-row>
  </a-form>
</template>

<script lang="ts" setup>
import {reactive, ref, defineExpose} from 'vue'
 
  // 当前的form
  const formRef = ref()

  const  vdata = reactive({
    isAdd: false,
    // 配置对象
    currentConfig: {paramsType: 0} as any,
    customContentSuffix: '${amount}元', // 自定义语音播报内容后缀
    configDataDesen: {
      accessSecret: '',
      accessKeySecret: ''
    },
    // 表单规则
    formRules: {
      paramsType: [{ required: true, message: '请选择参数类型', trigger: 'blur' }],
      accessKey: [{ required: true, message: '请输入accessKey', trigger: 'blur' }],
      accessSecret: [{ required: false, trigger: 'blur' }, {
        validator: (rule, value) => {
          if (!vdata.configDataDesen.accessSecret && !value) {
            return Promise.reject('请输入accessSecret')
          }
          return Promise.resolve()
        }
      }],
      des3Code: [{ required: true, message: '请输入des3Code', trigger: 'blur' }],
      iotInstanceId: [{ required: true, message: '请输入实例ID', trigger: 'blur' }],
      productKey: [{ required: true, message: '请输入产品ID', trigger: 'blur' }],

      accessKeyId: [{ required: true, message: '请输入accessKeyId', trigger: 'blur' }],
      accessKeySecret: [{ required: false, trigger: 'blur' }, {
        validator: (rule, value) => {
          if (!vdata.configDataDesen.accessKeySecret && !value) {
            return Promise.reject('请输入accessKeySecret')
          }
          return Promise.resolve()
        }
      }],
    }
  })

  // 对外提供的页面的渲染函数 （ currentConfig = 当前配置项 ）
function pageRender(currentConfig: any){
  // 赋值
  if (currentConfig) {
    vdata.currentConfig = currentConfig
  }

  vdata.configDataDesen.accessSecret = vdata.currentConfig.accessSecret
  vdata.configDataDesen.accessKeySecret = vdata.currentConfig.accessKeySecret
  vdata.currentConfig.accessSecret = ''
  vdata.currentConfig.accessKeySecret = ''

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

defineExpose({ getConfigParams, pageRender })

</script>
