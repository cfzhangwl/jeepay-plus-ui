<!--
分账配置

  @author zx
  @site https://www.jeequan.com
  @date 2022/04/06 10:14
-->
<template>
  <a-form ref="divisionFormRef" :model="vdata.divisionObject" layout="vertical" :rules="vdata.divisionFormRules">
    <!-- 服务商分账配置 -->
    <a-row v-if="vdata.configMode == 'mgrIsv' && vdata.isSupportBalanceDivision" :gutter="24">
      <a-col :span="8">
        <a-form-item label="是否开启余额分账" name="isOpenIsvBalanceDivision">
          <a-radio-group v-model:value="vdata.divisionObject.isOpenIsvBalanceDivision">
            <a-radio :value="1">开启</a-radio>
            <a-radio :value="0">关闭</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-col>
      <a-col :span="8">
        <a-form-item label="分账手续费退分规则" name="divisionRefundFeeRule">
          <a-radio-group v-model:value="vdata.divisionObject.divisionRefundFeeRule">
            <a-radio :value="1">退分时退回手续费</a-radio>
            <a-radio :value="0">退分时不退手续费</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-col>
    </a-row>
  </a-form>
</template>
<script setup lang="ts">
import { ref, reactive, defineExpose } from 'vue'

// 当前的form
const divisionFormRef = ref()

const vdata = reactive({
  isSupportBalanceDivision: 0, // 支付接口是否支持余额分账
  divisionObject: {}, // 当前配置项
  configMode: {}, // 模式
  divisionFormRules: {
    isOpenIsvBalanceDivision:  [{ type: 'number',  required: true, trigger: 'blur', message: '请选择是否开启余额分账' }],
    divisionRefundFeeRule:  [{ type: 'number',  required: true, trigger: 'blur', message: '请选择分账手续费退分规则' }],
  }, //表单规则
}) as any

// 对外提供的页面的渲染函数 （ configMode，divisionObject = 当前配置项 ）
function pageRender(isSupportBalanceDivision, configMode, divisionObject){
  console.log(isSupportBalanceDivision,'**********');
  
  // 重置form验证
  if (divisionFormRef.value !== undefined && divisionFormRef.value !== null) {
    divisionFormRef.value.resetFields()
  }

  // 赋值
  vdata.isSupportBalanceDivision = isSupportBalanceDivision
  vdata.configMode = configMode
  vdata.divisionObject = divisionObject || {}
}


// 对外提供的获取配置参数函数 （返回JSON类型）  || vdata.configMode == 'agentSelf'
function getConfigParams(){
  return divisionFormRef.value.validate().then( () => {
    if (vdata.configMode == 'mgrIsv') {
      return vdata.divisionObject
    }else {
      return {}
    }
  })
}

defineExpose({ getConfigParams, pageRender })

</script>
