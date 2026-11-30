<template>
  <div class="main">
    <h1 class="text-left" style="margin-bottom: 0">注册商户</h1>
    <p class="text-left grey" style="margin-bottom: 20px">即将完成，请完善以下必要信息</p>

    <a-form
      ref="formRegister"
      class="user-layout-login"
      :model="formState" 
      :rules="vdata.rules"
      :label-col="{ span: 5 }"
      :wrapper-col="{ span: 19 }"
      @submit="handleSubmit"
      @validate="validateHandle"
    >
      <a-form-item name="mchName" label="商户全称" labelAlign="left" class="form-item" help="">
        <a-input v-model:value="formState.mchName" type="text" autocomplete="off" allowClear />
        <!-- 
          help="" 清除表单校验自动生成的提示文字
          当表单校验未通过时，将该提示文字设置为红色
        -->
        <p class="grey" :class="{ red: !tipTextState.mchName }">请填写商户名称全称</p>
      </a-form-item>

      <a-form-item name="mchShortName" label="商户简称" labelAlign="left" class="form-item" help="">
        <a-input v-model:value="formState.mchShortName" type="text" autocomplete="off" allowClear />
        <p class="grey" :class="{ red: !tipTextState.mchShortName }">请填写商户名称简称</p>
      </a-form-item>

      <a-form-item name="contactName" label="联系人姓名" labelAlign="left" class="form-item" help="">
        <a-input v-model:value="formState.contactName" type="text" autocomplete="off" allowClear />
        <p class="grey" :class="{ red: !tipTextState.contactName }">请填写商户联系人姓名</p>
      </a-form-item>

      <a-form-item label="邀请码" labelAlign="left" class="form-item" style="margin-bottom: 20px">
        <a-input v-model:value="formState.inviteCode" type="text" autocomplete="off" allowClear />
        <p class="grey">您可填写邀请码，以注册在对应的代理商下</p>
      </a-form-item>

      <a-form-item name="loginUserName" label="登录名" labelAlign="left" class="form-item" help="">
        <a-input v-model:value="formState.loginUserName" type="text" autocomplete="off" allowClear @update:value="loginUserNameHandle" />

        <!-- 请求接口，验证登录名是否已被注册 -->
        <p v-if="vdata.isConform" style="margin-bottom: 0;">
          <span v-if="vdata.isUsed" style="color: #cc2929 ">此登录名已存在，请重新输入</span>
          <span v-else style="color: #00a653">验证通过, 此登录名可用<check-outlined /></span>
        </p>

        <!-- 以下几个字段，拥有额外的校验提示文字 -->
        <p class="grey" :class="{ red: !tipTextState.loginUserName }">
          <span v-if="tipTextState.loginUserName">请填写字母+数字组合的登录名，最少6位，可用于登录</span>
          <span v-else>{{ tipTextState.loginUserNameText }}</span>
        </p>
      </a-form-item>

      <a-form-item name="pwd" label="登录密码" labelAlign="left" class="form-item" help="">
        <a-input-password v-model:value="formState.pwd" isPassword="password" autocomplete="new-password" allowClear />
        <p class="grey" :class="{ red: !tipTextState.pwd }">
          <span v-if="tipTextState.pwd">请填写登录密码</span>
          <span v-else>{{ tipTextState.pwdText }}</span>
        </p>
      </a-form-item>
      <a-form-item name="confirmPwd" label="确认登录密码" labelAlign="left" class="form-item" help="">
        <a-input-password v-model:value="formState.confirmPwd" isPassword="password" autocomplete="new-password" allowClear />
        <p class="grey" :class="{ red: !tipTextState.confirmPwd }">
          <span v-if="tipTextState.confirmPwd">请填写登录密码</span>
          <span v-else>{{ tipTextState.confirmPwdText }}</span>
        </p>
      </a-form-item>

      <a-form-item :wrapper-col="{ offset: 5, span: 19 }" style="margin-bottom: 0"> 
        <a-button
          size="large"
          type="primary"
          htmlType="submit"
          style="padding: 0 50px"
          :loading="vdata.loginBtnLoadingFlag"
          @click="handleSubmit"
        >
          确认注册
        </a-button>
      </a-form-item>
    </a-form>
  </div>
</template>
<script setup lang="ts">
import { register } from '@/api/login'
import { $getPasswordRules }from '@/api/manage'
import router from '@/router'
import { message } from 'ant-design-vue'
import { ref, reactive, onMounted, } from 'vue'
import { debounce } from '@/utils/throttle'
import { checkLoginUserName } from '@/api/login'
import { useRoute } from 'vue-router'

const route = useRoute()

const props = defineProps({
  // 包含 phone、code 等字段，用于表单提交
  data: { type: Object, default: () => {} }
})


let formRegister = ref()

let formState: any = reactive({
  mchName: '', // 商户全称
  mchShortName: '', // 商户简称
  contactName: '', // 联系人姓名

  inviteCode: '', // 邀请码
  loginUserName: '', // 登录名

  phone: '', 
  code: '',

  pwd: '',
  confirmPwd: '',
})

const vdata = reactive({
  loginBtnLoadingFlag: false, // 登录按钮是否显示 加载状态

  showRegisterErrorInfo: '', // 错误信息

  isConform: false, // 当前登录名是否符合规则
  isUsed: false, // 当前登录名是否可用 false可用   true重复

  passwordRules: /^$/, //密码规则
  passwordRulesText: '', //密码规则提示文字
  rules: {
    mchName: [{ required: true, trigger: 'blur' }],
    mchShortName: [{ required: true, message: '请填写商户名称简称', trigger: 'blur' }],
    contactName: [{ required: true, message: '请填写商户联系人姓名', trigger: 'blur' }],
    loginUserName: [
      {
        required: true,
        validator: (rule, value) => {
          const passwordReg = /^[a-zA-Z][a-zA-Z0-9]{5,17}$/
          if (!passwordReg.test(value)) {
            return Promise.reject('请填写字母+数字组合的登录名，最少6位')
          } else return Promise.resolve()
        }
      }
    ],
    
    pwd: [
      { 
        required: true,
        validator: (rule, value) => {
          if (!value) {
            return Promise.reject('请填写登录密码')
          } else if (!vdata.passwordRules.test(value)) {
            return Promise.reject(vdata.passwordRulesText)
          } else return Promise.resolve()
          //  else if(formState.pwd !== formState.confirmPwd) {
          //   return Promise.reject('新密码与确认新密码不一致')
          // }
        }
      }
    ],
    confirmPwd: [
      {
        required: true,
        validator: (rule, value) => {
          if (!value) {
            return Promise.reject('请再次填写登录密码')
          } else if (!vdata.passwordRules.test(value)) {
            return Promise.reject(vdata.passwordRulesText)
          } else if(formState.pwd !== formState.confirmPwd) {
            return Promise.reject('登录密码与确认登录密码不一致')
          } else return Promise.resolve()
        }
      }],
  }
})

// 登录名校验，防抖
const loginUserNameHandle = debounce((e) => {

  const passwordReg = /^[a-zA-Z][a-zA-Z0-9]{5,17}$/
  vdata.isConform = passwordReg.test(e)

  if (passwordReg.test(e)) {
    // 符合规则后请求（字母加数组6~18位）
    checkLoginUserName({ loginUserName: formState.loginUserName }).then(bizData => {
      vdata.isUsed = bizData.isUsed
    })
  }

}, 500)

onMounted(() => {
  getPasswordRules()

  // 携带邀请码则回显
  if (route.query.c) {
    formState.inviteCode = route.query.c
  }
})

function getPasswordRules () { // 获取密码规则
  $getPasswordRules().then(res => {
    console.log(res, 'res')

    vdata.passwordRules = new RegExp(res.regexpRules)
    vdata.passwordRulesText = res.errTips
  })
}

// 与 validateHandle 配合, 切换灰色提示文字的显示
const tipTextState: any = reactive({
  mchName: true, // 商户全称
  mchShortName: true, // 商户简称
  contactName: true, // 联系人姓名
  loginUserName: true, // 登录名
  pwd: true,
  confirmPwd: true,

  // 以下三个字段拥有其他的提示文字
  loginUserNameText: '', // 登录名
  pwdText: '',
  confirmPwdText: '',
})

/**
 * 任意一个表单项被校验后触发
 * 在每个表单下面会有一行灰色的提示文字，当表单校验未通过后， 隐藏该提示文字，展示校验失败文字
*/
function validateHandle(name, status, errorMsgs) {

  // 设置对应的提示状态为true，此时表单项底部的灰色文字将变成红色
  tipTextState[name] = status

  // 以下几个字段拥有额外的提示文字
  if (['loginUserName', 'pwd', 'confirmPwd'].includes(name)) {
    tipTextState[name + 'Text'] = errorMsgs[0]
  }
}

// handler
function handleSubmit (){
  formRegister.value.validate().then(valid =>{
    let params: any = {
      mchName: formState.mchName,
      mchShortName: formState.mchShortName,
      loginUserName: formState.loginUserName,
      contactName: formState.contactName,
      inviteCode: formState.inviteCode,

      confirmPwd: formState.confirmPwd,
      phone: props.data.phone,
      code: props.data.code,
    }
    vdata.loginBtnLoadingFlag = true

    register(params).then(() => {
      message.success('注册成功，即将前往登录页')
      vdata.loginBtnLoadingFlag = false
      setTimeout(() => {
        router.push({ path: '/login' }) // 校验成功，返回登录页
      }, 1000)
    }).catch(err => {
      vdata.showRegisterErrorInfo = (err.msg || JSON.stringify(err))
      vdata.loginBtnLoadingFlag = false
    })
  })
}

</script>

<style lang="less" scoped>

.main {
  padding-top: 20px !important;
  overflow-y: auto;
  overflow-x: hidden;
}

.user-layout-login { 
  width: 100%;
  label {
    font-size: 14px;
  }

  .forge-password {
    font-size: 14px;
    color: @jee-theme;
  }

  .user-login-other {
    text-align: left;
    margin-top: 24px;
    line-height: 22px;

    .item-icon {
      font-size: 24px;
      color: rgba(0, 0, 0, 0.2);
      margin-left: 16px;
      vertical-align: middle;
      cursor: pointer;
      transition: color 0.3s;

      &:hover {
        color: #1890ff;
      }
    }

    .register {
      float: right;
    }
  }
}

.grey {
  color: #8d8d8d;
}
.red {
  color: #ff4d4f;
}

.user-layout-login .grey {
  transition: .3s;
}

.form-item {
  margin-bottom: 0px;
}
</style>
