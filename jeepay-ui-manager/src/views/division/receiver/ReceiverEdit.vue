<template>
  <a-drawer
    v-model:visible="vdata.isShow"
    title="修改分账用户信息" 
    :width="$mobile() ? '80%' : '30%'"
    :maskClosable="false"
    @close="vdata.isShow = false"
  >
    <a-form ref="infoFormModel" :model="vdata.saveObject" :label-col="{span: 6}" :wrapper-col="{span: 15}" :rules="rules">
      <a-form-item label="账号别名：" name="receiverAlias">
        <a-input v-model:value="vdata.saveObject.receiverAlias" />
      </a-form-item>

      <a-form-item label="默认分账比例：" name="divisionProfit">
        <a-input-number
          v-model:value="vdata.saveObject.divisionProfit"
          style="width: 120px"
          :precision="2"
          :min="0.01"
          :max="100"
        >
          <template #addonAfter>%</template>
        </a-input-number>
      </a-form-item>

      <a-form-item label="状态" name="state">
        <a-radio-group v-model:value="vdata.saveObject.state">
          <a-radio :value="1">正常分账</a-radio>
          <a-radio :value="0">暂停分账</a-radio>
        </a-radio-group>
      </a-form-item>
    </a-form>

    <div class="drawer-btn-center">
      <a-button :style="{ marginRight: '8px' }" @click="vdata.isShow = false"><close-outlined />取消</a-button>
      <a-button type="primary" :loading="vdata.confirmLoading" @click="handleOkFunc"><check-outlined />保存</a-button>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
import { API_URL_DIVISION_RECEIVER, req } from '@/api/manage'
import { message } from 'ant-design-vue'
import { reactive, ref, getCurrentInstance } from 'vue'
const { $mobile } = getCurrentInstance()!.appContext.config.globalProperties


   const  props= defineProps ({
      callbackFunc: { type: Function,default:null }
   })

    const infoFormModel = ref()
    const vdata = reactive({
      confirmLoading: false, // 显示确定按钮loading图标
      isShow: false, // 是否显示弹层/抽屉
      saveObject: {state:''} as any, // 数据对象
      recordId: null, // 更新对象ID
      mchNo: '',
    })
    const rules= {
        receiverAlias: [{ required: true, message: '请输入别名', trigger: 'blur' }],
        divisionProfit: [{ required: true, message: '请录入默认分账比例', trigger: 'blur' }],
    }

 
  defineExpose({show})
  function show(recordId, mchNo) { // 弹层打开事件
      vdata.saveObject = {state:''} // 数据清空
      vdata.confirmLoading = false // 关闭loading
      if (infoFormModel.value !== undefined) {
        infoFormModel.value.resetFields()
      }
      vdata.recordId = recordId
      vdata.mchNo = mchNo

      // 查询账号信息
      req.getById(API_URL_DIVISION_RECEIVER, recordId).then(res => {
        res.divisionProfit = (res.divisionProfit * 100).toFixed(2)
        vdata.saveObject = res
      })
      vdata.isShow = true
  }
  function handleOkFunc() { // 点击【确认】按钮事件
      infoFormModel.value.validate().then(valid => {
          vdata.confirmLoading = true // 显示loading
          var reqObject = {
            mchNo: vdata.saveObject.mchNo,
            receiverAlias: vdata.saveObject.receiverAlias,
            divisionProfit: vdata.saveObject.divisionProfit,
            state: vdata.saveObject.state
          }
          console.log(vdata.saveObject)
          req.updateById(API_URL_DIVISION_RECEIVER, vdata.recordId, reqObject).then(res => {
            message.success('修改成功')
            vdata.isShow = false
            props.callbackFunc() // 刷新列表
          }).catch(res => { vdata.confirmLoading = false })
      })
  }

</script>
