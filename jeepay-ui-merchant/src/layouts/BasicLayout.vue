<template>
  <jeepayLayout
    v-model:openKeys="vdata.openKeys"
    v-model:selectedKeys="vdata.selectedKeys"
    v-model:collapsed="proLayoutObject.collapsed"
    layout="side"
    isMobile="true"
    :active-name="$route.path"
    :nav-theme="vdata.theme"
    :sider-width="260"
    :menu-data="vdata.menuData"
    :collapsed-button-render="false"
    :collapsed-width="80"
    @broken="(e) => vdata.broken = e"
  >
    <router-view v-slot="{ Component, route }" :proLayoutObject="proLayoutObject">
      <keep-alive :include="[...useTabs().keepAliveNames, vdata.mainPage]">
        <component :is="Component" :key="route.path" />
      </keep-alive>
    </router-view>

    <!-- 菜单头部渲染插槽 -->
    <template #menuHeaderRender>
      <router-link
        :to="{ path: '/' }"
        style="display: flex; align-items: center"
      >
        <div v-if="!proLayoutObject.collapsed">
          <img
            v-if="vdata.theme === 'light'"
            :src="oemSiteInfo.sysLogoUrl"
            style="height: 30px"
          >
          <img
            v-else
            :src="
              oemSiteInfo.darkSysLogoUrl
                ? oemSiteInfo.darkSysLogoUrl
                : oemSiteInfo.sysLogoUrl
            "
            style="height: 30px"
          >
        </div>
        <div v-else>
          <img
            v-if="vdata.theme === 'light'"
            :src="oemSiteInfo.sysMinLogoUrl"
            style="height: 30px"
          >
          <img
            v-else
            :src="
              oemSiteInfo.darkSysMinLogoUrl
                ? oemSiteInfo.darkSysMinLogoUrl
                : oemSiteInfo.sysMinLogoUrl
            "
            style="height: 30px"
          >
        </div>
      </router-link>
    </template>

    <!-- 菜单底部换色按钮 -->
    <template #menuFooterRender>
      <div>
        <div
          class="menu-footer"
          :class="{ 'menu-footer-dark': vdata.theme === 'dark' }"
          :style="{
            margin: proLayoutObject.collapsed ? '15px 15px 0' : '20px 25px 0'
          }"
          @click="vdata.theme = vdata.theme === 'dark' ? 'light' : 'dark'"
        >
          <i class="bi bi-circle-half" />
          <span v-if="!proLayoutObject.collapsed">
            切换至{{ vdata.theme === 'dark' ? '亮色' : '暗色' }}</span>
        </div>

        <div class="version" :style="{color: vdata.theme === 'dark' ? '#a6adb4' : '#000'}" style="cursor: pointer" @click="openVersionLink">
          <span v-if="!proLayoutObject.collapsed">Jeepay Plus V{{ packageJSON.version }}</span>
          <span v-else>V{{ packageJSON.version }}</span>
        </div>
      </div>
    </template>

    <!-- 自定义顶部内容， 包括刷新按钮，面包屑 -->
    <template #headerContentRender>
      <div
        class="customhead"
        :style="{width: `calc(100vw - ${vdata.broken ? '0px' : proLayoutObject.collapsed ? '90px' : '270px'})`}"
      >
        <div class="refash">
          <!-- 收起菜单栏 -->
          <MenuUnfoldOutlined v-if="proLayoutObject.collapsed" class="icon-style" @click="proLayoutObject.collapsed = false" />
          <!-- 展开菜单栏 -->
          <MenuFoldOutlined v-else class="icon-style" @click="proLayoutObject.collapsed = true" />
          <!-- 刷新按钮 -->
          <ReloadOutlined :class="{ 'icon-rotate': vdata.isRouterAlive }" class="icon-style " @click="routeReload" />
          <!-- 回到首页 -->
          <homeOutlined
            key="layout-main"
            :style="{ color: route.name === 'ENT_MCH_MAIN' ? '#409eff' : '#36454d'}"
            class="icon-style icon-main"
            @click="toMain"
          />
        </div>

        <!-- 多页签  -->
        <JeepayTabs v-if="userStore.userInfo.userPageUIConfigTabType === 'MULTIPLE'" class="tabs" />

        <!-- 面包屑部分。数组第一项固定为首页，可以点击跳转，其他面包屑，不允许进行跳转 -->
        <!-- <a-breadcrumb style="margin-left: 10px">
          <a-breadcrumb-item>
            <router-link :to="breadcrumb[0].path">
              {{ breadcrumb[0].breadcrumbName }}
            </router-link>
          </a-breadcrumb-item>
          <a-breadcrumb-item
            v-for="(item, index) in breadcrumb"
            v-show="item.path !== '/'"
            :key="index"
          >
            {{ item.breadcrumbName }}
          </a-breadcrumb-item>
        </a-breadcrumb> -->

        <div>
          <a-dropdown>
            <template #overlay>
              <a-menu>
                <a-menu-item
                  v-if="$access('ENT_C_USERINFO')"
                  @click="userInfo"
                >
                  <setting-outlined style="margin-right: 10px" /><span
                    style="cursor: hand"
                  >个人信息</span>
                </a-menu-item>
                <a-menu-item @click="logout">
                  <LogoutOutlined style="margin-right: 10px" /><span
                    style="cursor: hand"
                  >退出登录</span>
                </a-menu-item>
              </a-menu>
            </template>
            <div class="self-info">
              <a-avatar
                shape="square"
                style="margin-right: 5px; width: 30px; height: 30px; border-radius: 50%"
                :src="userStore.userInfo.avatarUrl"
              />
              <span>{{ userStore.userInfo['realname'] }}</span>
              <caret-down-outlined style="margin-left: 5px" />
            </div>
          </a-dropdown>
        </div>
      </div>
    </template>
  </jeepayLayout>
</template>

<script setup lang="ts">
import { useRouter, useRoute, createRouterMatcher } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import {
  reactive,
  watchEffect,
  getCurrentInstance
} from 'vue'
import { useOem } from '@/store/modules/oem' // OEM信息
import packageJSON from '../../package.json'
import { throttle } from '@/utils/throttle'
import { useTabs } from '@/store/modules/tabs'
import { generatorDynamicRouter } from '@/router/generator-routers'

// 导入全局函数
const { $infoBox,  $access } = getCurrentInstance()!.appContext.config.globalProperties

// 获取登出确认框

// 获取网站信息
const oemSiteInfo = useOem().getSiteInfo()
const tabsStore = useTabs()

// 响应式数据
const vdata:any = reactive({
  openKeys: [] as any,
  selectedKeys: [] as any,
  theme: 'light', //light or dark

  isRouterAlive: false, // 刷新按钮开关
  matchList: [], // 面包屑信息
  routeName: '',

  mainPage: 'Analysis',

  routerMatch: '', // 用于构建面包屑信息
  menuData: [], // 菜单

  broken: false, // 页面宽度是否小于992 true小屏   false大屏
})

// proLayout对象
const proLayoutObject = reactive({
  collapsed: false
})

// 获取到路由对象
const router = useRouter() //这是全部路由
const route = useRoute() //这是当前页面的路由
// vdata.selectedKeys.push(route.path) //为selectedKeys赋值当前页面路由
// vdata.openKeys.push(route.matched[1].path) //为openKeys赋值当前路由所属菜单的展开项

//如果存在多级路由嵌套
if (route.matched.length > 3) {
  for (let i = 2; i < route.matched.length - 1; i++) {
    vdata.openKeys.push(route.matched[i].path)
  }
}

// store对象
const userStore = useUserStore()

// menu对象信息
generatorDynamicRouter().then((resRouter:any) => {
  vdata.menuData = resRouter

  /**
   * 为了keep-alive能正常缓存三级及以下路由，改为了拍平为二级路由的格式进行注册，访问三级路由时，直接通过route获取的面包屑信息会不正确
   * createRouterMatcher方法：构建正常的，存在三级的路由的，面包屑信息
   * 是vue-router内部方法，如果vue-router后续版本不在对外暴露，可以直接从源码中获取，和router核心方法已解耦， 获取后可直接用
  */
  vdata.routerMatch = createRouterMatcher(resRouter, {})
})

// 递归面包屑对象，获取面包屑数组
const matchHandle = (currentMatch) => {
  vdata.matchList.unshift(currentMatch.record)

  if (currentMatch.parent) {
    matchHandle(currentMatch.parent)
  }
}

watchEffect(() => {
  if (vdata.routerMatch) {

    // 根据当前路由的name 获取整体面包屑对象
    vdata.matchList = []
    
    if (vdata.routerMatch.getRecordMatcher) {
      const currentMatch = vdata.routerMatch.getRecordMatcher(route.name)

      // 递归面包屑对象，获取面包屑数组
      if (currentMatch) {
        matchHandle(currentMatch)
      }
    }

    // 获取当前访问的路由，用于左侧菜单列表的展示
    if (vdata.matchList.length > 0) {
      vdata.selectedKeys = vdata.matchList.map((r) => r.path)
      vdata.openKeys = vdata.matchList.map((r) => r.path)
    }
  }
 
  vdata.routeName = route.meta.title
})
// 刷新页面函数
const routeReload = throttle(function() {

  // icon 旋转
  vdata.isRouterAlive = true
  setTimeout(() => {vdata.isRouterAlive = false} , 300)

  // 单独针对首页刷新
  if (route.path == '/main') {
    vdata.mainPage = ''
    
    setTimeout(() => {
      vdata.mainPage = 'Analysis'
    })
  } else {
    // 其他页面刷新（先将当前页面从 keep-alive 缓存中清除）
    tabsStore.refreshRoute(route.meta.pageName)
  }

  // 跳转至中转页
  router.push('/redirect' + route.fullPath)
}, 300)

// 回主页
function toMain() {
  router.push({
    path: '/'
  })
}

// 登出函数
function logout() {
  $infoBox.confirmDanger(
    '是否退出登录？',
    `你好${userStore.userInfo['realname']}确认退出登录吗？`,
    () => {
      userStore.logout()
      tabsStore.closeAllRoute() // 清空全部标签页
    }
  )
}
//个人信息页
function userInfo() {
  router.push({
    path: '/current/userinfo'
  })
}

// 打开版本链接
function openVersionLink() {
  window.open('https://www.jeequan.com/product/jeepay4plus.html', '_blank')
}
</script>

<style scoped lang="less">
#collapsed {
  background: #000;
}
.test {
  width: 79px;
  height: 40px;
  background: #dddddd;
  border-radius: 12px;
  margin-top: 5px;
}
.refash {
  display: flex;
  align-items: center;
  justify-self: center;
  height: 100%;

  .icon-style {
    flex: 1;

    line-height: 56px;
    display: inline-block;
    height: 100%;
    font-size: 16px;
    color: rgba(0, 0, 0, 0.65);
    padding: 0 20px;

    &:hover {
      color: #000 !important; 
    }
  }

  .icon-main {
    border-right: 1px solid #e0e3e9;
    border-left: 1px solid #e0e3e9;
  }
}
.customhead {
  background-color: #fff;
  z-index: 9;

  transition: .3s;

  position: fixed;
  top: 0;
  right: 10px;

  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e0e3e9;
  height: 56px;

  // 页签， 撑满剩余部分
  .tabs {
    flex: 1;

    display: flex;
    justify-content: flex-start;
  }
}

// 刷新图标旋转
.icon-rotate {
  animation: rotateAnimation 0.3s linear; /* 动画名称、时长和速度曲线 */  
}
/* 定义旋转动画 */  
@keyframes rotateAnimation {  
  from {  
    transform: rotate(0deg);  
  }  
  to {  
    transform: rotate(360deg);  
  }  
}


// 个人信息
.self-info {
  display: flex;
  align-items: center;
  align-items: center;

  height: 56px;
  padding: 0 20px;
  border-left: 1px solid #eee;

  &:hover {
    cursor: pointer;
  }

  .square {
    margin-right: 10px;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    &:hover {
      cursor: pointer;
    }
  }
}

.version {
  display: flex;
  flex-direction: row;
  justify-content: space-around;
  margin: 10px  0px ;
}
</style>

<style lang="less">
.ant-menu {
  background: transparent !important;
}

.ant-layout-sider-children {
  //导航整体的右侧新增一条border
  border-right: 1px solid #08174212;
  background: transparent;
  padding-bottom: 30px;
}
.ant-layout-sider-light {
  //亮色模式下整体的背景色
  background: @background-color;
}
.ant-pro-sider-light {
  //取消导航栏投影
  box-shadow: none !important;
}
.ant-pro-sider-logo {
  // 顶部logo的padding
  padding: 25px !important;
}
.ant-pro-sider-menu {
  //导航内容区域两边新增padding，并去掉了右侧的border
  padding: 0 15px !important;
  border: none !important;
}
.ant-menu-inline-collapsed {
  //收起状态下，导航内容区域两侧的padding变小
  padding: 0 10px !important;
}
.ant-menu-submenu-title {
  //使导航在收起状态下，带有子item的一级菜单的图标居中
  margin: 0 auto;
}
.ant-menu-item {
  margin: 0 auto !important; //使导航在收起状态下，没有子item的一级菜单图标居中
  border-radius: 3px;
  &:hover {
    background: @primary-glass; //导航item的hover样式
  }
}
.ant-menu-sub.ant-menu-inline > .ant-menu-item {
  //二级导航item的上下边距
  margin: 5px 0 !important;
}
.ant-menu-vertical.ant-menu-sub {
  //收起状态下，子菜单的容器padding
  padding: 5px;
}
.ant-menu-dark .ant-menu-inline.ant-menu-sub {
  //暗色模式下，子菜单背景颜色调整
  background: #001529;
}
.ant-menu-sub.ant-menu-inline {
  //亮色模式下，子菜单背景颜色调整
  background-color: @background-color;
}
.ant-pro-sider-light .ant-layout-sider-children ::-webkit-scrollbar-track {
  //亮色状态下，去掉滚动条轨道颜色
  background: transparent;
}
.ant-pro-sider-dark .ant-layout-sider-children ::-webkit-scrollbar-track {
  //暗色状态下，去掉滚动条轨道颜色
  background: transparent;
}
.ant-pro-sider .ant-layout-sider-children ::-webkit-scrollbar-track {
  //去掉滚动条轨道的内阴影
  box-shadow: none;
}
.ant-menu:not(.ant-menu-horizontal) .ant-menu-item-selected {
  //选中状态下的item的样式
  background-color: var(--ant-primary-color) !important;
  color: #fff !important;
  border-radius: 3px;
  & a:hover {
    color: #fff !important;
  }
}
.ant-menu-item-selected a {
  //选中状态下的文字颜色继承父元素
  color: inherit !important;
}
.ant-menu-item .ant-menu-item-icon + span {
  //去掉文字变色的延迟动画效果
  transition: 0s;
}
.ant-menu-vertical .ant-menu-item::after,
.ant-menu-vertical-left .ant-menu-item::after,
.ant-menu-vertical-right .ant-menu-item::after,
.ant-menu-inline .ant-menu-item::after {
  //取消选中状态下item右侧的蓝色方条
  content: none;
}

//header样式
.ant-layout-header {
  background-color: transparent;
  height: auto !important;
  width: 100%;
  padding: 25px 0 !important;
  line-height: inherit !important;
}
.ant-pro-global-header {
  padding: 0 30px !important;
  background-color: transparent;
  box-shadow: none;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

aside {
  max-width: 300px;
}

aside::before {
  // content: '';
  position: absolute;
  background-color: @jee-theme;
  width: 10px;
  height: 100vh;
  left: 0;
  top: 0;
  z-index: 99;
}
.ant-pro-basicLayout-content {
  position: relative;
  margin: 0 15px;
}

// 菜单底部按钮
.menu-footer {
  cursor: pointer;
  height: 36px;
  margin: 0 25px;
  border-radius: 3px;
  background: rgba(235, 238, 242, 0);
  border: 1px dashed #d2d3d9;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #7a8a99;
  transition: 0.3s ease;
  &:hover {
    border: 1px dashed var(--ant-primary-color);
    color: var(--ant-primary-color);
    background: @primary-glass;
  }
  .bi-circle-half {
    transform: rotate(45deg);
    transition: 0.2s ease;
  }
  span {
    font-weight: normal;
    font-size: 14px;
    letter-spacing: 0.05em;
    text-align: left;
    margin-left: 7px;
    transition: 0.2s ease;
  }
}

.menu-footer-dark {
  height: 36px;
  border-radius: 3px;
  background: rgba(235, 238, 242, 0);
  border: 1px dashed #4d5c6a;
  color: #fff;
  .bi-circle-half {
    transform: rotate(225deg);
  }
}
</style>
<style>
.ant-pro-sider-menu {
  background-color: transparent !important;
  overflow: hidden !important;
}
.ant-pro-menu-item:hover {
  color: var(--ant-primary-color) !important;
}
.ant-layout-header {
  background-color: transparent !important;
  padding: 0 !important;
}
.ant-pro-global-header-layout-side {
  background-color: transparent !important;
  box-shadow: none !important;
  padding: 25px 25px !important;
}
.ant-pro-sider .ant-layout-sider-children {
  height: 100vh !important;
}
.ant-layout-content {
   padding: 92px 50px 20px !important;
}
.ant-layout:first-child .ant-layout {
  height: 100vh !important;
  overflow-y: scroll !important;
}
</style>
