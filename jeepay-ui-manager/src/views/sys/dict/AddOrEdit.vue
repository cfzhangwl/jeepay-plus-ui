<template>
  <a-drawer
    :visible="vdata.visible"
    :title=" vdata.isAdd ? '新增字典类型' : '修改字典类型'"
    width="40%"
    :maskClosable="false"
    @close="onClose"
  >
    <a-form ref="infoFormModel" :model="vdata.saveObject" layout="vertical" :rules="vdata.rules">
      <a-row :gutter="16">
        <a-col :span="16">
          <a-form-item label="字典名称" name="dictName">
            <a-input v-model:value="vdata.saveObject.dictName" placeholder="请输入" />
          </a-form-item>
        </a-col>
        <a-col :span="16">
          <a-form-item label="字典类型" name="dictType">
            <a-input v-model:value="vdata.saveObject.dictType" placeholder="请输入" :disabled="!vdata.isEditDictType" />
          </a-form-item>
        </a-col>
        <a-col v-if="!vdata.isEditDictType" :span="16">
          <a-form-item label="字典键值" name="dictValue">
            <a-input v-model:value="vdata.saveObject.dictValue" placeholder="请输入" />
          </a-form-item>
        </a-col>
        <a-col :span="16">
          <a-form-item label="状态" name="state">
            <a-radio-group v-model:value="vdata.saveObject.state">
              <a-radio :value="1">启用</a-radio>
              <a-radio :value="0">停用</a-radio>
            </a-radio-group>
          </a-form-item>
        </a-col>
        <a-col :span="16">
          <a-form-item label="备注" name="remark">
            <a-textarea v-model:value="vdata.saveObject.remark" placeholder="请输入" />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>

    <div class="drawer-btn-center">
      <a-button @click="onClose"><close-outlined />取消</a-button>
      <a-button type="primary" :loading="vdata.btnLoading" @click="onSubmit"><check-outlined />保存</a-button>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
import { API_URL_SYS_DICT, req } from '@/api/manage'
import { ref, reactive } from 'vue'

const props = defineProps({
  callbackFunc: { type: Function, default: () => () => ({}) }
})
  
const vdata : any =  reactive({
  isAdd: true, // 新增 or 修改
  isEditDictType: false, // false-新增字典键值  true-新增字典类型
  visible: false, // 抽屉开关
  recordId: '', // 记录ID
  saveObject: {}, // 数据对象
  btnLoading:false,
  rules: {
    dictName: [{ required: true, message: '请输入字典名称', trigger: 'blur' }],
    dictType: [{ required: true, message: '请输入字典类型', trigger: 'blur' }],
    dictValue: [{ required: true, message: '请输入字典键值', trigger: 'blur' }],
  }
})

// 表单组件
const infoFormModel = ref()

// 抽屉显示
const show = (recordId, dictType) => {
  vdata.isAdd = !recordId
  vdata.isEditDictType = !dictType

  // 数据清空
  vdata.saveObject = { 'state': 1 }

  if (infoFormModel.value !== undefined) {
    infoFormModel.value.resetFields()
  }

  if (!vdata.isAdd) { // 修改信息 延迟展示弹层
    vdata.recordId = recordId
    // 拉取详情
    req.getById(API_URL_SYS_DICT, recordId).then(res => {
      vdata.saveObject = res
    })

    vdata.visible = true
  } else {

    if (dictType) {
      vdata.saveObject.dictType = dictType
    }

    vdata.visible = true // 展示弹层信息
  }

}
// 表单提交
const onSubmit = () => {

  infoFormModel.value.validate().then(() => {

    vdata.btnLoading = true
    let reqObject = Object.assign({}, vdata.saveObject) // 请求数据

    const reqUrl = vdata.isAdd && !vdata.isEditDictType ? API_URL_SYS_DICT + '/addSubDict' : API_URL_SYS_DICT
  
    req.addOrUpdate(vdata.isAdd ? null : vdata.recordId, reqUrl, reqObject).then(res => {
        vdata.visible = false
        props.callbackFunc() // 刷新列表
    }).finally(() => {
        vdata.btnLoading = false
    })
  })
}

const onClose = () => {
  vdata.visible = false
}

defineExpose({ show })
</script>

