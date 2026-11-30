<template>
  <div ref="mod">
    <a-modal
      v-model:visible="visible"
      :get-container="() => $refs.mod"
      title="设置支付密码"
      width="360px"
      :zIndex="9999"
      @ok="handleOk"
      @cancel="cancel"
    >
      <JeepayPasswordInput v-if="!vdata.next" ref="refPwd" v-model:value="vdata.newPwd" label="请输入支付密码：" />
      <JeepayPasswordInput v-else ref="refNexPwd" v-model:value="vdata.confirmPwd" label="请再输入一次支付密码：" />
      <template #footer>
        <div class="footer-wraper">
          <template v-if="!vdata.next">
            <div style="flex: 0 0 50%" />
            <a-button type="primary" block @click="next">下一步</a-button>
          </template>
          <template v-else>
            <a-button block @click="reset">重设</a-button>
            <a-button type="primary" block @click="savePassowrd">保存 </a-button>
          </template>
        </div>
      </template>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick } from 'vue'
import { message } from 'ant-design-vue'
const emits = defineEmits(['cancel'])
const visible = ref(false)
const refNexPwd = ref(null)
const refPwd = ref(null)
const vdata = reactive({ next: false, newPwd: '', confirmPwd: '' })
const handleOk = () => {
    console.log('Clicked ok')
    visible.value = false
}
const open = (reqFunc) => {
    vdata.reqFunc = reqFunc
    visible.value = true
    nextTick(() => {
        refPwd.value.focusInput()
    })
}
defineExpose({
    open,
})
// 重置
const reset = () => {
    vdata.next = false
    vdata.newPwd = ''
    vdata.confirmPwd = ''
    nextTick(() => {
        refPwd.value.focusInput()
    })
}
// 下一步
const next = () => {
    if (vdata.newPwd.length < 6) return message.error('请设置6位支付密码。')
    vdata.next = true
    nextTick(() => {
        refNexPwd.value.focusInput()
    })
}
const savePassowrd = () => {
    if (vdata.newPwd !== vdata.confirmPwd) return message.error('两次输入的密码不一致')
    vdata.reqFunc('', vdata.confirmPwd).then((r) => {
        message.success('设置成功。')
        visible.value = false
    })
}
const cancel = () => {
    emits('cancel')
}
</script>

<style lang="less" scoped>
.tips {
    color: rgba(0, 0, 0, 0.7);
}
.footer-wraper {
    display: flex;
}
.ant-btn {
    height: 36px;
    border-radius: 6px;
}
:deep .ant-modal-content {
    border-radius: 12px;
}
:deep .ant-modal-header {
    border-radius: 12px;
}
:deep .ant-modal-body {
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
