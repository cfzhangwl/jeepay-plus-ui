<!-- 条码支付的弹层 -->
<template>
  <div>
    <a-modal
      v-model:visible="vdata.visible"
      title="条码支付"
      :footer="null"
      :width="350"
    >
      <div>
        <p>请输入用户条形码:</p>
        <div style="display:flex;flex-direction:row;margin-bottom:14px;">
          <a-input ref="barCodeInput" v-model:value="vdata.barCodeValue" @keyup.enter="handleOk" />
          <a-button type="primary" style="margin-left:10px;" :loading="vdata.loading" @click="handleOk">确认支付</a-button>
        </div>
        <p>或者使用(扫码枪/扫码盒)扫码:</p>
        <div style="text-align:center">
          <img src="@/assets/payTestImg/scan.svg" alt="">
        </div>
      </div>
    </a-modal>
  </div>
</template>
<script lang="ts" setup>
import {ref, onMounted, reactive, getCurrentInstance,nextTick} from 'vue'
// 获取全局函数
const { $infoBox,$access } = getCurrentInstance()!.appContext.config.globalProperties
    const barCodeInput  =ref()
    const emit = defineEmits(['barCodeValue','CodeAgainChange'])
    const vdata = reactive({
      visible: false,
      barCodeValue: '', // 条码的值
      loading: false // 按钮的loading状态
    })


defineExpose({showModal,getVisible,processCatch, closeVisible})
  function showModal () {
      vdata.loading = false
      vdata.barCodeValue = ''// 清空条码的值
      vdata.visible = true
      nextTick(() => { // 弹窗展示后，输入框默认展示焦点
        barCodeInput.value.focus()
      })
    }

    // 按钮的点击事件，当使用扫码设备扫码后，也会自动吊起该事件
  function  handleOk () {
      if (vdata.barCodeValue === '') {
        return
      }

      // 传递条码值给父组件
      vdata.loading = true
      emit('barCodeValue', vdata.barCodeValue)
    }
  function  getVisible () {
      return vdata.visible
    }
  function  processCatch () {
      vdata.loading = false
    }

function closeVisible(){
  vdata.visible = false
}

</script>
