<template>
  <div>
    <a-form ref="pwdFormModel" :model="vdata" :label-col="{ span: 9 }" :wrapper-col="{ span: 10 }" :rules="rulesPass">
      <a-form-item v-if="vdata.isSipw" name="originalPwd">
        <JeepayPasswordInput v-model:value="vdata.originalPwd" label="请输入原支付密码：" />
      </a-form-item>
      <a-form-item name="newPwd">
        <JeepayPasswordInput v-model:value="vdata.newPwd" label="请输入新支付密码：" />
      </a-form-item>
      <a-form-item name="confirmPwd">
        <JeepayPasswordInput v-model:value="vdata.confirmPwd" label="请再次输入新支付密码：" />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" @click="submitPwdForm">保存</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { $isSipw, $checkPayPassword, $updateMchSipw } from '@/api/manage'
import { message } from 'ant-design-vue'
onMounted(() => {
    isSipw()
})
const vdata = reactive({})
const pwdFormModel = ref(null)
const rulesPass = {
    originalPwd: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
    newPwd: [
        { required: false, trigger: 'blur' },
        {
            validator: (rule, value) => {
                if (vdata.newPwd.length < 6) return Promise.reject('支付密码长度不能小于6位')
                if (vdata.newPwd !== vdata.confirmPwd) {
                    return Promise.reject('新密码与确认新密码不一致')
                } else return Promise.resolve()
            },
        },
    ],
    confirmPwd: [
        { required: false, trigger: 'blur' },
        {
            validator: (rule, value) => {
                if (vdata.confirmPwd.length < 6) {
                    return Promise.reject('支付密码长度不能小于6位')
                } else if (vdata.newPwd !== vdata.confirmPwd) {
                    return Promise.reject('新密码与确认新密码不一致')
                } else return Promise.resolve()
            },
        },
    ],
}
// 查询是否设置了支付密码
const isSipw = async () => {
    const res = await $isSipw()
    vdata.isSipw = res
    if (!res) {
        vdata.originalPwd = ''
        delete rulesPass.originalPwd
    }else{
        rulesPass.originalPwd = [{ required: true, message: '请输入原密码', trigger: 'blur' }]
    }
}
const submitPwdForm = () => {
    pwdFormModel.value.validate().then((r) => {
        if (!vdata.isSipw) return upDataPayPassWord()
        return checkPayPassword()
    })
}

const upDataPayPassWord = async () => {
    $updateMchSipw(vdata.originalPwd, vdata.confirmPwd).then((res) => {
        message.success('保存成功')
        vdata.originalPwd = ''
        vdata.newPwd = ''
        vdata.confirmPwd = ''
        isSipw()
    })
}
const checkPayPassword = () => {
    $checkPayPassword(vdata.originalPwd).then((res) => {
        upDataPayPassWord()
    })
}
</script>

<style lang="scss" scoped></style>
