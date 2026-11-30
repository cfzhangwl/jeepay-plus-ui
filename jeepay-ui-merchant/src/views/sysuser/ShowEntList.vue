<template>
  <a-drawer
    v-model:visible="vdata.isShow"
    title="查询权限"
    width="30%"
    :maskClosable="false" 
    @close="vdata.isShow = false"
  >
    <!-- 角色权限分配 -->
    <RoleDist ref="roleDist" :readonly="true" />
  </a-drawer>
</template>

<script lang="ts" setup>
import RoleDist from '../role/RoleDist.vue'
import {ref, reactive, getCurrentInstance,nextTick} from 'vue'
// 获取全局函数
const { $infoBox,$access } = getCurrentInstance()!.appContext.config.globalProperties
const  props = defineProps({
  callbackFunc: { type: Function,default:null }
})
const roleDist = ref()
const vdata = reactive({
  confirmLoading: false, // 显示确定按钮loading图标
  isAdd: true, // 新增 or 修改页面标识
  isShow: false, // 是否显示弹层/抽屉
  saveObject: {} as any, // 数据对象
  recordId: null, // 更新对象ID
})
defineExpose({show})
function show(recordId) { // 弹层打开事件
  vdata.isAdd = !recordId    
  vdata.saveObject = {} // 数据清空
 

  if (!vdata.isAdd) { // 修改信息 延迟展示弹层
    vdata.recordId = recordId
    vdata.isShow = true
  } else {
    vdata.isShow = true // 立马展示弹层信息
  }
   // 初始化角色权限分配功能
  nextTick(() => {
    if(roleDist.value !== undefined){
      roleDist.value.initTree(recordId)
    }
  })
}

</script>
