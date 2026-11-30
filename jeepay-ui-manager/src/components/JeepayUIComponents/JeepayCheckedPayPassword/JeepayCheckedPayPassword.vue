<template>
  <div ref="mod">
    <a-modal v-model:visible="visible" :get-container="() => $refs.mod" width="360px" :zIndex="9999" @ok="handleOk">
      <template #title>
        <question-circle-filled :style="{ color: '#FFAD33' }" />
        提示
      </template>
      <div class="tips">暂未设置支付密码，无法执行当前操作，如需继续，请先设置支付密码。</div>
      <template #footer>
        <div class="footer-wraper">
          <a-button block @click="visible = false">取消</a-button>
          <a-button type="primary" block @click="toSetting">前往设置</a-button>
        </div>
      </template>
    </a-modal>
  </div>
  <JeepaySettingPassword ref="refSetting" @cancel="openModel" />
</template>

<script setup>
import { ref, onMounted } from 'vue'
const props = defineProps({
    checkedReqFunc: {
        type: [Function, String],
        default: '',
    },
    settingReqFunc: {
        type: [Function, String],
        default: '',
    },
})

const open = () => {
    if (props.checkedReqFunc) {
        return props.checkedReqFunc().then((r) => {
            if (!r) {
                openModel()
                return Promise.reject('未设置支付密码')
            }
            return Promise.resolve()
        })
    }
}
const visible = ref(false)
const refSetting = ref(null)
const handleOk = () => {
    console.log('Clicked ok')
    visible.value = false
}
const toSetting = () => {
    return new Promise((res) => {
        visible.value = false
        setTimeout(() => {
            res()
        }, 300)
    }).then((r) => {
        refSetting.value.open(props.settingReqFunc)
    })
}
const openModel = () => {
    visible.value = true
}
defineExpose({ open })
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
</style>
