<template>
  <div>
    <a-modal
      ref="modalRef"
      v-model:visible="vdata.visible"
      :wrap-style="{ overflow: 'hidden' }"
      keyboard="true"
      maskClosable="false"
      @ok="handleOkFunc"
    >
      <a-list class="list-wrap" item-layout="horizontal" :data-source="vdata.record" size="middle" :split="false">
        <template #renderItem="{ item }">
          <a-list-item>
            <div
              style="width: 100%; border: 1px; "
              :loading="vdata.loginBtnLoadingFlag"
              @click="handleOkFunc(item)"
            >
              <div class="div-box-show">
                <img style="width: 36px; height: 36px; border-radius: 50%" :src="item.avatarUrl">

                <div class="info-box-show">
                  <div class="div-txt-line common-text">
                    <div class="user-name-show" style="">{{ item.realName }}</div>
                    <div>
                      <a-tag v-if="item.initUser" color="blue">初始用户</a-tag>
                      <a-tag v-else :color="item.userType == 1?'#108ee9':item.userType == 2?'#87d068':item.userType == 3?'purple':item.userType == 11?'pink':item.userType == 12?'orange':''">
                        {{ item.userType == 1 ? '超管' : item.userType == 2 ? '普通用户' : item.userType == 3 ? '拓展员' : item.userType == 11 ? '店长' : item.userType == 12 ? '店员' : '其他' }}
                      </a-tag>
                    </div>
                  </div>
                  <div style="display: flex; flex-direction: column;">
                    <div class="div-txt-line">
                      <div class="show-text-info-title">所属商户：</div>
                      <div class="show-text-info">{{ item.infoName }}</div>
                      <div style="margin: 0 8px;width: 1px; background: rgba(0, 0, 0, 0.15)" />
                      <div class="show-text-info">{{ item.infoNo }}</div>
                    </div>

                    <!-- 只有店员存在 -->
                    <div v-if="item.userType == 12" class="div-txt-line">
                      <div class="show-text-info-title">所属门店：</div>
                      <div class="show-text-info">{{ item.storeName }}</div>
                      <div style="margin: 0 8px;width: 1px; background: rgba(0, 0, 0, 0.15)" />
                      <div class="show-text-info">{{ item.storeId }}</div>
                    </div>

                    <div class="div-txt-line">
                      <div class="show-text-info-title">注册日期：</div>
                      <div class="show-text-info">{{ item.createdAt }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </a-list-item>
        </template>
      </a-list>
      <template #title>
        <div v-if="type === 'login'" ref="modalTitleRef" style="width: 100%; cursor: move;color: #000;">
          当前手机号已关联以下账户，请选择账户：
        </div>

        <div v-if="type === 'register'">
          <p style="font-weight: 600;">当前手机号已关联以下账户，是否继续注册？</p>
          <p>如果继续注册，该手机号将同时关联已有账户和新注册的账户。</p>
        </div>
      </template>

      <template #footer>
        <!-- 只有注册流程存在 -->
        <div v-if="type === 'register'" class="footer-btn">
          <a-button class="register-btn" @click="vdata.visible = false">取消注册</a-button>
          <a-button type="primary" class="register-btn" @click="continueHandle">继续注册</a-button>
        </div>
      </template>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { sendSmsCode, phoneLogin, $getUploadImgSize, retrieve } from '@/api/login'
import router from '@/router'
import { timeFix } from '@/utils/util'
import { useUserStore } from '@/store/modules/user'
import { req } from '@/api/manage'
import { Base64 } from 'js-base64'
import { message } from 'ant-design-vue'
import { defineProps, reactive, ref, getCurrentInstance, h } from 'vue'

// 获取全局函数
const { $infoBox, $SYS_NAME_MAP } = getCurrentInstance()!.appContext.config.globalProperties

const props = defineProps({

  // 2024-08-19 新增类型，该组件默认给登录页使用， 后续需要配置给注册页面使用， 此时二者头部和底部显示内容不一致， 且注册页面不可选择账户
  type: { type: String, default: 'login' },

  callbackFunc: { type: Function, default: null }
})

/**
 * continue  注册页使用（关闭弹窗，进行下一步）
 * userIdBack 找回密码页面使用（关闭弹窗，返回userId）
*/
const emit = defineEmits(['continue', 'userIdBack'])

const infoFormModel = ref()
const infoTable = ref()
const userStore = useUserStore()

const vdata: any = reactive({
  btnLoading: false,
  isAdd: true, // 新增 or 修改页面标志
  record: {}, // 数据对象
  visible: false, // 是否显示弹层/抽屉
  loginData: '', // 登录验证码'
  loginBtnLoadingFlag: false, // 登录按钮是否正在加载中
  confirmType: '', // 打开页面类型
})
function show(record, loginData, confirmType) { // 弹层打开事件
  vdata.record = {}
  vdata.confirmType = confirmType
  vdata.record = record
  vdata.loginData = loginData
  vdata.visible = true
}

// 继续注册
function continueHandle() {
  vdata.visible = false
  emit('continue')
}

function handleOkFunc(item) { // 点击【确认】按钮事件

  // 注册页面禁止点击
  if (props.type === 'register') {
    return
  }

  // 短信验证码登录
  if ('messageLogin' == vdata.confirmType) {
  let loginParams = {
    phone: vdata.loginData.phone,
    code: vdata.loginData.code,
    userId: item.userId
  }
  vdata.loginBtnLoadingFlag = true
  phoneLogin(loginParams)
    .then((bizData) => {
      vdata.loginBtnLoadingFlag = false
      userStore.putToken(bizData['iToken'])
      $getUploadImgSize().then(res => {
        localStorage.setItem('uploadImgSize', res.applymentImgUploadSize)
      })
      router.push({ path: '/main' })
      // 延迟 1 秒显示欢迎信息
      setTimeout(() => {
        let lastLoginTimeStr = bizData['lastLoginTime']
          ? '上次登录时间：' + bizData['lastLoginTime']
          : ''
        $infoBox.notification.success({
          message: '欢迎',
          description: [
            h('p', `${timeFix()}，欢迎回来`),
            h('p', lastLoginTimeStr)
          ]
        })
      }, 1000)
      vdata.showLoginErrorInfo = ''
    })
    .catch((err) => {
      vdata.loginBtnLoadingFlag = false
      vdata.showLoginErrorInfo = err.msg || JSON.stringify(err)
    }).finally(() => {
      vdata.visible = false
    })
  }else if ('forgetPassword' == vdata.confirmType) {

    // 之前重置密码是一步操作， 现在要改成两步， 所以下面的方法暂时不走了，目前只需要把 userid返回
    vdata.visible = false
    console.log(item)
    emit('userIdBack', item.userId)

    // let params = {
    //   phone: vdata.loginData.phone,
    //   code: vdata.loginData.code,
    //   newPwd: vdata.loginData.newPwd,
    //   userId: item.userId
    // }
    // retrieve(params).then((res) => {
    //   vdata.visible = false
    //   message.success('修改成功')
    //   router.push({ path: '/login' }) // 校验成功，返回登录页
    // }).catch(err => {
    //   vdata.showLoginErrorInfo = (err.msg || JSON.stringify(err))
    //   vdata.loginBtnLoadingFlag = false
    // })
  }
  
}
function onClose() {
  vdata.visible = false
}

defineExpose({
  show
})
</script>
<style lang="less" scoped>

.ant-modal-content :deep(.ant-modal-body) {
  padding-bottom: 15px;
}

.list-wrap {
  padding: 0 5px;
  max-height: 60vh;
  overflow-y: auto;
}

.show-text-info {
  max-width: 23%;
  white-space: nowrap; 
  overflow: hidden;
  text-overflow: ellipsis;
  color: rgba(0, 0, 0, 0.80);
  .common-text
}

.show-text-info-title {
  color: rgba(0, 0, 0, 0.38);
  .common-text
}

.user-name-show {
  color: black;
  font-size: 14px;
  margin-right: 10px;
  .common-text
}

.common-text {
  font-size: 13px;
  font-family: MiSans;
  font-weight: 400;
  word-wrap: break-word
}

.div-box-show {

  &:hover {
    cursor: pointer;
  }

  width: 100%;
  height: 100%;
  padding: 15px;
  margin-bottom: 10px;
  // background: white; 
  border-radius: 6px;
  border: 2px rgba(0, 0, 0, 0.12) dotted;
  overflow: hidden;
  
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
}

.info-box-show {
  margin-left: 10px;
  flex: 1;

  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  // align-items: flex-start; 
}

.div-txt-line {
  margin-top: 5px;
  display: flex
}
.ant-list-item{
  padding: 0px;
}
.footer-btn {
  padding: 10px 0;
  .register-btn {
    padding: 0 35px;
  }
}
</style>

<style lang="less">
//登录页响应式的调整
@media (max-width: 768px) {
  .ant-modal{
    top: 0 !important;

    .list-wrap{
      max-height: 45vh;
    }
  }
}
</style>
