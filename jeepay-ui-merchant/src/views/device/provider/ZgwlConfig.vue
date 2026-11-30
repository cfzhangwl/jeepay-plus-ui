<template>
  <a-form v-if="vdata.currentConfig" ref="formRef" :model="vdata.currentConfig" layout="vertical" :rules="vdata.formRules">
    <a-divider orientation="left">
      <a-tag color="#FF4B33">设备参数配置</a-tag>
    </a-divider>
    <a-row justify="space-between" type="flex">
      <a-col :span="11">
        <a-form-item label="设备编号" name="deviceNo">
          <a-input v-model:value="vdata.currentConfig.deviceNo" placeholder="请输入" />
        </a-form-item>
      </a-col>
      <a-col v-if="vdata.deviceType == 2" :span="11">
        <a-form-item label="打印机模式" name="printMode">
          <a-radio-group v-model:value="vdata.currentConfig.printMode">
            <a-radio :value="1">仅打印</a-radio>
            <a-radio :value="2">仅播报</a-radio>
            <a-radio :value="3">打印并播报</a-radio>
          </a-radio-group>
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
    // 配置对象
    currentConfig: {} as any,
    deviceType: null, // 设备类型： 1-云喇叭, 2-云打印
    // 表单规则
    formRules: {
      deviceNo: [{ required: true, message: '请输入设备编号', trigger: 'blur' }],
      printMode: [{ required: true, type: 'number', message: '请选择打印机模式', trigger: 'blur' }]
    }
  })

  // 对外提供的页面的渲染函数 （ ifDefineArray = 接口的配置定义项数组，  currentConfig = 当前配置项 ）
function pageRender(currentConfig: any, deviceType: any){

  vdata.deviceType = deviceType
  if (currentConfig) {
    vdata.currentConfig = currentConfig
  }

  // 重置form验证
  if (formRef.value !== undefined && formRef.value !== null) {
    formRef.value.resetFields()
  }
}

// 对外提供的获取配置参数函数 （返回JSON类型）
function getConfigParams(){
  return formRef.value.validate().then( () => {
    return vdata.currentConfig
  })
}

defineExpose({ getConfigParams, pageRender })

</script>
