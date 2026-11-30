<template>
  <a-form v-if="vdata.currentConfig" ref="formRef" :model="vdata.currentConfig" layout="vertical" :rules="vdata.formRules">
    <a-divider orientation="left">
      <a-tag color="#FF4B33">品生云喇叭参数配置</a-tag>
    </a-divider>
    <a-row justify="space-between" type="flex">
      <a-col :span="16">
        <a-form-item label="支付成功语音播报内容" name="customContent">
          <a-input v-model:value.trim="vdata.currentConfig.customContent" placeholder="请输入" :suffix="vdata.customContentSuffix" />
          <span class="jeepay-tip-text">1、播报语音自动拼接`${amount}元`，播报时`${amount}`将替换为订单金额<br>
            2、为空将使用默认播报内容，如：微信收款xxx元</span>
        </a-form-item>
      </a-col>
      <a-col :span="11">
        <a-form-item label="帐号" name="username">
          <a-input v-model:value.trim="vdata.currentConfig.username" placeholder="请输入帐号" />
        </a-form-item>
      </a-col>
      <a-col :span="11">
        <a-form-item label="密码" name="password">
          <a-input v-model:value.trim="vdata.currentConfig.password" :placeholder="vdata.configDataDesen.password || '请输入密码'" />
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
    customContentSuffix: '${amount}元', // 自定义语音播报内容后缀
    // 配置对象
    currentConfig: {} as any,
    configDataDesen: {
      password: ''
    },
    // 表单规则
    formRules: {
      username: [{ required: true, message: '请输入帐号', trigger: 'blur' }],
      password: [{ required: false, trigger: 'blur' }, {
        validator: (rule, value) => {
          if (!vdata.configDataDesen.password && !value) {
            return Promise.reject('请输入密码')
          }
          return Promise.resolve()
        }
      }]
    }
  })

  // 对外提供的页面的渲染函数 （ ifDefineArray = 接口的配置定义项数组，  currentConfig = 当前配置项 ）
function pageRender(currentConfig: any){
  // 赋值
  if (currentConfig) {
    vdata.currentConfig = currentConfig
  }

  vdata.configDataDesen.password = vdata.currentConfig.password
  vdata.currentConfig.password = ''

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
