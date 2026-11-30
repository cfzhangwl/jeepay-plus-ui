<template>
  <div id="userLayout" :class="['user-layout-wrapper']">
    <div class="top">
      <div class="header">
        <img :src="oemSiteInfo.sysLogoUrl" style="height: 30px;">
      </div>

      <div class="to-login" @click="toLogin">
        <span>已有账号？</span>
        <a href="#" style="color: #1979ff">去登录</a>
        <img src="@/assets/login/arrow.svg" alt="">
      </div>
    </div>

    <div class="container" :style="[{background: 'url(' + oemSiteInfo.mch.loginPageBGImgUrl + ')'}, {backgroundSize:'cover' }, {backgroundPosition: 'center top'}, {backgroundRepeat:'no-repeat'}]">
      <div class="user-layout-lang" />
      <div class="user-layout-content">
        <!-- 错误提示信息 -->
        <!-- <a-alert v-if="vdata.showRegisterErrorInfo" type="error" showIcon style="margin-bottom: 15px;" :message="vdata.showRegisterErrorInfo" /> -->

        <div v-if="vdata.step === 'first' || vdata.step === 'second'" class="main">
          <!-- 第一步与第二部展示 -->
         
          <h1 class="text-left">注册商户</h1>
          <p v-if="vdata.step === 'first'" class="text-left grey">第一步： 填写注册手机号</p>
          <p v-if="vdata.step === 'second'" class="text-left grey">第二步： 验证手机号</p>

          <a-form
            ref="formRef"
            :hideRequiredMark="true" 
            style="margin-top: 30px;"
            :model="vdata.formState"
            name="basic"
            :label-col="{ span: 4, }"
            :wrapper-col="{ span: 15}"
            autocomplete="off"
            :rules="vdata.rules"
          >
            <a-form-item
              label="手机号"
              name="phone"
              labelAlign="left"
            >
              <a-input
                ref="phoneRef"
                :value="vdata.splitPhone"
                allowClear
                @update:value="onInput"
              />
              <p class="grey">请输入手机号，可用于登录，找回密码等</p>
            </a-form-item>

            <a-form-item
              v-if="vdata.step === 'second'"
              label="短信验证码"
              name="code"
              labelAlign="left"
              :rules="[{ required: true, message: '请输入短信验证码' }]"
            >
              <a-input
                ref="phoneRef"
                v-model:value="vdata.formState.code"
                allowClear
              />

              <!-- 读秒 -->
              <p v-if="vdata.countdownFlag" class="countdown">{{ vdata.countdown }}秒后可重新发送</p>
              <!-- 重新发送 -->
              <a-button v-else type="primary" class="countdown-btn" @click="countdownHandle">发送短信验证码</a-button>

              <p class="grey">您将收到一条验证短信，请回填短信中的数字验证码</p>
            </a-form-item>

            <a-form-item :wrapper-col="{ offset: 0, span: 24, md: { offset: 4, span: 15,} }">
              <p v-if="vdata.step === 'first'" class="grey">
                进入下一步，即代表您已阅读并同意我们的
                <a class="forge-password" @click.stop.prevent="serviceAgreement">《服务协议》</a>和
                <a class="forge-password" @click.stop.prevent="privacyPolicy">《隐私政策》</a>
              </p>

              <a-button v-if="vdata.step === 'first'" type="primary" style="padding: 0 50px" @click="nextHandel('first')">下一步</a-button>

              <a-button v-if="vdata.step === 'second'" type="primary" style="padding: 0 50px" @click="nextHandel('second')">继续</a-button>
            </a-form-item>
          </a-form>
        </div>

        <!-- 第三步组件 -->
        <Third v-if="vdata.step === 'third'" :data="vdata.formState" />

        <div class="footer" />
      </div>
    </div>
  </div>

  <JeepayCaptcha ref="jeepayCaptchaRef" />

  <!-- 服务协议/隐私政策弹窗 -->
  <a-modal v-model:visible="vdata.visible" :title="vdata.toastTitle" :footer="null" width="70%">
    <div style="height: 70vh; overflow: auto;" v-html="vdata.toastContent" />
  </a-modal>

  <!-- 已有账户提示弹窗 continue继续注册，直接进入第三步 -->
  <LoginUserInfoSelect ref="loginUserInfoSelectRef" type="register" @continue="vdata.step ='third'" />
</template>
<script setup lang="ts">
import { ref, reactive, onBeforeUnmount  } from 'vue'
import { sendSmsCode, register } from '@/api/login'
import { $getTreaty }from '@/api/manage'
import router from '@/router'
import { message } from 'ant-design-vue'
import { useOem } from '@/store/modules/oem'

import LoginUserInfoSelect from './components/LoginUserInfoSelect.vue' // 关联账户弹窗
import Third from './components/Third.vue' // 第三步 

// 获取网站信息
const oemSiteInfo = useOem().getSiteInfo()

const vdata:any = reactive({
  showRegisterErrorInfo: '', // 错误面板

  step: 'first', // 步骤， 新版注册流程分三步，每一步展示不同内容 ‘first'  'second' 'third'

  toastContent: '',
  toastTitle: '', // 弹窗标题
  visible: false, // 服务协议 隐私政策弹窗开关

  countdown: 60, // 读秒
  countdownTimer: null, // 读秒计时器
  countdownFlag: false, // 切换显示读秒与重新发送按钮

  splitPhone: '', // 以3 4 4 进行分割的手机号

  // 表单数据
  formState: {
    phone: '', // 手机号
    code: ''
  },

  // 表单校验
  rules: {
    phone: [
      { // 自定义校验规则
        validator: (_rule: any, value: any) => {
          const regex = /^[1][0-9]{10}$/ // 手机校验正则

          if (!value) {
            return Promise.reject('请输入手机号')
          } else if (!regex.test(value)) {
            return Promise.reject('请输入正确的手机号')
          } else {
            return Promise.resolve()
          }
        },
        trigger: ['blur']
      }
    ],
  }
})

/**
 * ref统一注册区
*/
const formRef = ref() // 表单组件
const phoneRef = ref() // 手机号输入框
const jeepayCaptchaRef = ref() // 安全验证弹窗
const loginUserInfoSelectRef = ref() // 多账号提示弹窗

// 过滤手机号 并以3 4 4进行分割
function onInput (value) {

  // 过滤掉非数字的内容
  let number = value.replace(/\D/g, '')  
  
  let formattedNumber = number

  // 3 4 4 分割
  if (number.length > 3 && number.length < 7) {
    formattedNumber = `${number.slice(0, 3)} ${number.slice(3, number.length)}`  
  } else if (number.length == 7) {
    formattedNumber = `${number.slice(0, 3)} ${number.slice(3, 7)}` 
  }else if (number.length > 7 && number.length < 11) {
    formattedNumber = `${number.slice(0, 3)} ${number.slice(3, 7)} ${number.slice(7)}` 
  } else if (number.length >= 11) {
    number = number.slice(0, 11)
    formattedNumber = `${number.slice(0, 3)} ${number.slice(3, 7)} ${number.slice(7)}` 
  }

  vdata.splitPhone = formattedNumber
  vdata.formState.phone = number
}

// 读秒倒计时
function countdownHandle () {

  // 重新读秒前 校验手机号
  const reg = /^[1][0-9]{10}$/

  if (!reg.test(vdata.formState.phone)) {
    return message.error('请输入正确的手机号！')
  }

  jeepayCaptchaRef.value.show().then(captcheCheckData => {
    
    // 安全验证通过，前往第二步
    vdata.step = 'second'

    // 调用发送短信接口
    sendSmsCode({phone: vdata.formState.phone, smsType: 'register', captcheCheckData}).then(res => {
      vdata.showRegisterErrorInfo = ''
      return message.success('验证短信，发送成功！')
    }).catch(err => {

      vdata.showRegisterErrorInfo = (err.msg || JSON.stringify(err))
      
      // 出错后停止计时
      setTimeout(() => {
        if (vdata.countdownTimer) {
          clearInterval(vdata.countdownTimer)
        }
        vdata.countdownTimer = null
        vdata.countdownFlag = false
      }, 500)
    })

    // 倒计时开始
    vdata.countdown = 60
    vdata.countdownFlag = true
    
    vdata.countdownTimer = setInterval(() => {
      vdata.countdown -= 1

      // 倒计时为0
      if (vdata.countdown === 0) {
        clearInterval(vdata.countdownTimer)
        vdata.countdownTimer = null
        vdata.countdownFlag = false
      }
    }, 1000)

  })
}

// 卸载组件时，清空定时器
onBeforeUnmount(() => {
  if (vdata.countdownTimer) {
    clearInterval(vdata.countdownTimer)
  }
})

// 进入下一步前，进行表单校验，参数是该阶段的名字 first secoud third
function nextHandel(step) {
  formRef.value.validate().then(() => {
    // 进入到第二步之前，安全验证弹窗
    if (step === 'first') {
      countdownHandle()
    }
    // 进入第三步之前，需要校验是否存在多账户
    if (step === 'second') {
      accounts()
    }
  })
}

// 校验是否存在多账户
function accounts() {

  const params: any = {
    phone: vdata.formState.phone,
    code: vdata.formState.code,
  }

  register(params).then((bizData) => {

    vdata.showRegisterErrorInfo = '' 

    if (bizData && bizData.hasAnyUser) {
      vdata.loginAnyUserInfo = bizData.userArr
      loginUserInfoSelectRef.value.show(vdata.loginAnyUserInfo, vdata.formState, 'messageLogin')
      return
    }

    // 没有其他账户，进入第三步
    vdata.step = 'third'
    
  }).catch((err) => {
    vdata.showRegisterErrorInfo = err.msg || JSON.stringify(err)
  })
}

// 跳转页面
function toLogin () {
  router.push({  path: '/login' })
}

// 服务协议
function serviceAgreement() {
  vdata.visible = true
  vdata.toastTitle = '服务协议'
  getTreaty('服务协议')
}

// 隐私政策
function privacyPolicy() {
  vdata.visible = true
  vdata.toastTitle = '隐私政策'
  getTreaty('隐私政策')
}

// 隐私协议与服务政策
const getTreaty = (name) => {
  $getTreaty().then(res => {
    name === '服务协议' ? vdata.toastContent = res.serviceAgreement 
                       : vdata.toastContent = res.privacyPolicy 
  })
}

</script>

<style lang="less" scoped>
#userLayout.user-layout-wrapper {
  height: 100%;
  .top {
    height: 80px;
    padding: 0 35px;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .header {
      height: 44px;
      line-height: 44px;
    }
    .mch-url {
      display: flex;
      align-items: center;
      color: #000;
      cursor: pointer;
      span{
        margin-right: 10px;
      }
      &:hover{
        color: steelblue;
        .bi{
          transform: translateX(10px);
        }
      }
    }
    .bi{
      font-size: 18px;
    }
  }
  .container {
    display: flex;
    justify-content: center;
    align-items: center; //修改这一项来决定登录对话框的水平位置，flex-start == left； center == center； flex-end == right
    flex-direction: column;
    box-sizing: border-box;
    padding: 0;
    width: 100%;
    height: calc(100vh - 80px);
    // background: #f0f2f5 url(/src/assets/svg/background.svg) no-repeat 50%;
    background-size: cover;
    //padding: 50px 0 84px;
    position: relative;
    transition: 0.3s ease;

    .user-layout-lang {
      width: 100%;
      // height: 40px;
      // line-height: 44px;
      height: 0;
      text-align: right;
    }

    .user-layout-content {
      width: 100%;
      height: 100%;
      transition: 0.3s ease;
      input {
        height: 40px !important;
      }

      .main {
        padding: 0 50px;
        padding-top: 100px;
        height: calc(100vh - 80px);
        border-radius: 0;
        width: 100%;
        box-shadow: 0 6px 12px rgb(140 152 164 / 8%);
        justify-content: flex-start;

        box-sizing: border-box;
    
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        background: #fff;
        // border-top: 1px solid #e7eaf3;
        align-items: flex-start;
        transition: all 0.3s , border 0s ease;
        .ant-form{
          width: 100%;
        }
        .desc {
          font-weight: bold;
          font-size: 20px;
          letter-spacing: 0.04em;
          color: #2691ff;
          margin-bottom: 20px;
          text-align: center;
        }
        .input-item {
          margin-bottom: 20px;
        }
      }

      .footer {
        // position: absolute;
        width: 100%;
        bottom: 0;
        padding: 0 16px;
        margin: 48px 0 24px;
        text-align: center;

        .links {
          margin-bottom: 8px;
          font-size: 14px;
          a {
            color: rgba(0, 0, 0, 0.45);
            transition: all 0.3s;
            &:not(:last-child) {
              margin-right: 40px;
            }
          }
        }
        .copyright {
          color: rgba(0, 0, 0, 0.45);
          font-size: 14px;
        }
      }
    }

    a {
      text-decoration: none;
    }

  }

  //登录页响应式的调整
  @media (max-width: 768px) {
    .container{
      .user-layout-content .main {
        height: 100%
      }
    }

    .to-login {
      flex-direction: column;
    }

    .countdown {
      position: initial;
      margin-top: 5px;
    }

    .countdown-btn {
      position: initial;
      margin-top: 5px;
    }
    .container {
      padding: 0;
      min-height: 700px;
      height: calc(100vh - 80px);
      align-items: center;
    }
  }

  @media screen and (min-width:769px) and (max-width:1024px){
    .container {
      padding: 0 100px;
      min-height: 700px;
      height: calc(100vh - 80px);
      align-items: center;
      .user-layout-content {
        width: 700px;
      }
    }

    .countdown {
      position: initial;
      margin-top: 5px;
    }

    .countdown-btn {
      position: initial;
      margin-top: 5px;
    }
  }
  @media screen and (min-width:1025px) and (max-width:1366px){
    .container {
      padding: 0 150px;
      min-height: 700px;
      height: calc(100vh - 80px);
      align-items: center;
      .user-layout-content {
        width: 860px;
      }
    }

    .countdown {
      position: initial;
      margin-top: 5px;
    }

    .countdown-btn {
      position: initial;
      margin-top: 5px;
    }
  }
  @media screen and (min-width:1367px) and (max-width:1600px){
    .container {
      padding: 0 250px;
      min-height: 700px;
      height: calc(100vh - 80px);
      align-items: center;
      .user-layout-content {
        width: 860px;
        height: 100%;
      }
    }
  }
  @media screen and (min-width:1601px){
    .container {
      padding: 0 500px;
      min-height: 700px;
      height: calc(100vh - 80px);
      align-items: center;
      .user-layout-content {
        width: 860px;
      }
    }
  }
}

</style>

<style lang="less" scoped>
.user-layout-login {

  label {
    font-size: 14px;
  }

}

.to-login {
  display: flex;
  align-items: center;
  transition: .3s;
  position: relative;
  padding-right: 10px;

  &:hover {
    cursor: pointer;
    img {
      right: -5px;
    }
  }

  img {
    position: absolute;
    top: 50%;
    right: 0;
    transform: translateY(-50%);

    transition: .3s;

    width: 12px;
    height: 12px;
  }
}

.text-left {
  text-align: left;
}

.grey {
  color: #8d8d8d;
}

.countdown {
  position: absolute;
  top: 5px;
  right: -125px;

  color: #1979ff;
}

.countdown-btn {
  position: absolute;
  top: 0;
  right: -135px;
}


</style>
