import { createApp ,createVNode, render, ref} from 'vue'
import App from './App.vue'

// 引入 antd样式表， 否则没有message提示
// import { message } from 'ant-design-vue';
// import 'ant-design-vue/dist/antd.less'

import './global.less' // global style

// vue路由
import router from './router'
// antd css 文件
import 'ant-design-vue/dist/antd.variable.min.css'
// 使用 pinia 替换掉 vuex
import { createPinia } from 'pinia'

//引入bootstrap图标库
import 'bootstrap-icons/font/bootstrap-icons.css'

import { VueClipboard } from '@soerenmartius/vue3-clipboard' //复制插件 https://github.com/soerenmartius/vue3-clipboard

import icons from './icons'

import infoBox from '@/utils/infoBox'

import { setSiteInfos } from './oemconfig'

import { setGlobalApp } from '@/config/appConfig'

import { $isSipw,  $updateMchSipw } from './api/manage'

// 图片预览组件  https://mirari.cc/2021/05/31/Vue3%E5%9B%BE%E7%89%87%E6%B5%8F%E8%A7%88%E7%BB%84%E4%BB%B6v-viewer%EF%BC%8C%E6%94%AF%E6%8C%81%E6%97%8B%E8%BD%AC%E3%80%81%E7%BC%A9%E6%94%BE%E3%80%81%E7%BF%BB%E8%BD%AC%E7%AD%89%E6%93%8D%E4%BD%9C/
import 'viewerjs/dist/viewer.css'
import VueViewer from 'v-viewer'

// userStore
import { useUserStore } from '@/store/modules/user'

import JeepayCheckedPayPassword from './components/link/JeepayUIComponents/JeepayCheckedPayPassword/JeepayCheckedPayPassword.vue'

// @ts-ignore
import { SYS_NAME_MAP } from 'UIC/util/sysNameKit.js'
// @ts-ignore
import { getOriginIfCode } from 'UIC/util/jeepayComponentUtil.js'

const checkedPayPassworod = createVNode(JeepayCheckedPayPassword,{checkedReqFunc:$isSipw,settingReqFunc:$updateMchSipw})
render(checkedPayPassworod, document.body)
const checkPayPwd  = checkedPayPassworod.component?.exposed?.open

const app = createApp(App)

const store = createPinia()
const oem = createPinia()

// 添加响应式移动端检测
const isMobile = ref(false)

// 移动端检测方法
function updateMobileStatus() {
  const userAgent = navigator.userAgent
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i
  const isMobileAgent = mobileRegex.test(userAgent)
  const isSmallScreen = window.innerWidth <= 768
  
  isMobile.value = isMobileAgent || isSmallScreen
}
updateMobileStatus()
function mobileHandle () {
  return isMobile.value
}

// 先使用oem对象
app.use(oem)

setSiteInfos().then(() => {
  // @ts-ignore : 改变网站信息
  window.$CHANGE_INDEX_SITE_INFO()

  // 设置全局app对象
  setGlobalApp(app)

  app.config.globalProperties.$access = function (entId) {
    let accessList = useUserStore().userInfo.entIdList
    return accessList && accessList.indexOf(entId) >= 0
  }

  app.config.globalProperties.$hasAgentEnt = function () {
    return useUserStore().userInfo.isHasAgentEnt === true // undefined 也返回false
  }

  app.config.globalProperties.$hasMemberEnt = function () {
    return useUserStore().userInfo.isHasMemberEnt === true // undefined 也返回false
  }

  app.config.globalProperties.$mobile = mobileHandle

  app.config.globalProperties.$infoBox = infoBox
  
  app.config.globalProperties.$checkPayPwd = checkPayPwd
  app.config.globalProperties.$SYS_NAME_MAP = SYS_NAME_MAP

  app.config.globalProperties.$getOriginIfCode = getOriginIfCode

  app
    .use(store)
    .use(icons)
    .use(router)
    .use(VueViewer)
    .use(VueClipboard)
    .mount('#app')
})
