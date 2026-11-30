<template>
  <div class="tabs-box">
    <a-tabs v-model:activeKey="vdata.activeKey" hide-add type="editable-card">
      <a-tab-pane
        v-for="(item, index) in tabs" 
        :key="item.key"
      >
        <!-- 自定义显示内容，为了右键菜单 -->
        <template #tab>
          <div
            @click.stop="linkHandle(item)"
            @contextmenu.prevent.stop="(e) => handleOpenContext(e, item, index)"
          >
            {{ item.meta.title || '' }}
          </div>
        </template>

        <!-- 删除图标 -->
        <template #closeIcon>
          <close-outlined @click="closeSelf(item, index)" />
        </template>
      </a-tab-pane>
    </a-tabs>
  </div>

  <!-- 邮件点击弹窗 -->
  <ul
    v-if="contentVisible"
    class="context-menu"
    :style="{ left: `${vdata.left}px`,top: `${vdata.top}px`}"
  >  
    <li @click="refresh(tabs[vdata.currentIndex])"><reload-outlined />刷新</li>
    <li @click="closeSelf(tabs[vdata.currentIndex], vdata.currentIndex)"><close-outlined />关闭</li>
    <li @click="closeOtherRoute"><close-circle-outlined />关闭其他</li>

    <!-- 不能是第一个 -->
    <li v-if="vdata.currentIndex !== 0" key="left" @click="closeLeft(vdata.currentIndex)"><arrow-left-outlined />关闭左侧</li>

    <!-- 不能是最后一个 -->
    <li v-if="vdata.currentIndex !== tabs.length - 1" key="right" @click="closeRight(vdata.currentIndex)"><arrow-right-outlined />关闭右侧</li>

    <li @click="closeAllRoute"><close-circle-outlined />关闭所有</li>
  </ul>
</template>

<script lang="ts" setup>
  import { reactive, ref, watch, computed, nextTick } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useTabs } from '@/store/modules/tabs'
  
  const route = useRoute()
  const router = useRouter()
  const store = useTabs()

  const tabs = computed(() => store.tabsList)

  const contentVisible = ref(false) // 右键菜单ref

  const vdata: any = reactive({
    showLeft: false, // 是否显示关闭左侧
    showRight: false, // 是否显示关闭右侧

    activeKey: '',
    left: 0,
    top: 0,
    currentIndex: 0
  })

  // 点击跳转
  const linkHandle = item => {
    router.push({
      name: item.name,
      params: item.params,
      query: item.query
    })
  }

  /** 监听路由改变获取路由信息 */
  watch(() => route.name, () => {

    // 更新ant-tabs的key
    vdata.activeKey = route.name

    // 获取当前路由所在tabs的下标
    const index:number = tabs.value.findIndex(item => item.name === route.name)

    // 验证当前路由是否重复不存在新增
    const { name, path, query, params, meta } = route 

    if (index < 0 ) {
      // console.log(name, path, query, params, meta)
      // 新增的这个key, 用于ant-tabs的key使用
      store.addRoute({ name, path, query, params, meta, key: name })
    } else {
      // 重复的路由，调更新方法
      store.updateRoute(index, { name, path, query, params, meta, key: name })
    }
  }, {
    immediate: true,
  })

  // 保存一个当前路由的名字
  const currentRouteName = computed(() => {
    return route.name
  })

  // 刷新当前页面
  const refresh = (item: any): void => {
    // 先将当前页面从 keep-alive 缓存中清除
    store.refreshRoute(item.meta.pageName)

    // 跳转至中转页
    router.push('/redirect' + route.fullPath)
  }

  // 关闭其他页签
  const closeOtherRoute = () => {
    // 如果当前路由与右键点击的页签路由不一致，则跳转至右键点击的页签的路由
    if (currentRouteName.value !== tabs.value[vdata.currentIndex].name) {
      router.push({
        name: tabs.value[vdata.currentIndex].name,
        query: tabs.value[vdata.currentIndex].query,
        params: tabs.value[vdata.currentIndex].params,
      })
    }
    store.closeOtherRoute(vdata.currentIndex)
  }

  // 关闭全部页签
  const closeAllRoute = () => {
    router.push({ path: '/' })
    store.closeAllRoute()
  }

  // 关闭左侧所有页面
  const closeLeft = (index: number): void => {

    // 当前页面在tabs中的index小于 参数中的index, 则关闭了当前页面
    const routeIndex = tabs.value.findIndex(item => item.name === route.name)
    const isCurrentRoute = routeIndex < index

    store.closeLeftRoute(index)
    isCurrentRoute && closeCurrent()
    // console.log(`${isCurrentRoute ? '左侧包含自己' : ''}`)
  }

  // 关闭右侧所有页面
  const closeRight = (index: number): void => {

    // 当前页面在tabs中的index大于 参数中的index, 则关闭了当前页面
    const routeIndex = tabs.value.findIndex(item => item.name === route.name)
    const isCurrentRoute = routeIndex > index
    
    store.closeRightRoute(index)
    
    isCurrentRoute && closeCurrent()
    // console.log(`${isCurrentRoute ? '右侧包含自己' : ''}`)
  }

  // 关闭当前页签
  const closeSelf = (item: any, index: number) => {
    store.closeSelf(index)

    // 关闭的标签，是否为当前路由页面
    const isCurrentRoute = item.name === currentRouteName.value
    
    // 是当前页面，或者包含当前页面，进行额外处理
    isCurrentRoute && closeCurrent()
  }

  /**
   * 关闭的页签，是当前路由页面，或者包含当前路由页面
   * 如果不存在其他路由，则跳转到首页
   * 存在其他路由，则跳转到tabs的最后一个路由
  */
  const closeCurrent = (): void => {
    console.log(tabs.value, tabs.value)

    if (tabs.value.length === 0) {
      router.push({ path: '/' })
    } else {
      const { name, query, params } = tabs.value[tabs.value.length - 1]
      router.push({ name, query, params })
    }
  } 

  // 右键点击弹出的页签
  const handleOpenContext = (e: any, item: any, index: number) => {
    vdata.currentIndex = index

    contentVisible.value = true
    vdata.left = e.x
    vdata.top = e.y
  }

  watch(contentVisible, (val: any) => {
    if (val) {
      window.addEventListener('click', () => contentVisible.value = false )
    } else {
      window.removeEventListener('click', () => contentVisible.value = false)
    }
  })

</script>

<style lang="less" scoped>
/*
  ant-tas 样式覆盖
*/
.tabs-box {

  :deep(.ant-tabs){
    color: rgba(0, 0, 0, 0.65);
  }

  :deep(.ant-tabs-card) {
    width: 100%;

    .ant-tabs-tab {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      padding-right: 5px;
      margin-left: 0 !important;

      border: 1px solid #e0e3e9;
      border-left: 0;
      border-top: none;

      &:hover {
        color: #000
      }

      .ant-tabs-tab-btn {
        transition: all 0s;
      }
    }
    .ant-tabs-tab-remove {
      height: 100%;
      margin: 0;
    }
    .ant-tabs-nav {
      margin-bottom: 0;
    }

    .ant-tabs-nav-list {
      margin-left: 0;
    }
    .ant-tabs-tab-btn {
      height: 100%;
      line-height: 56px;
      padding-left: 10px;
    }
  }
}

.tabs-box {
  flex: 1;

  display: flex;
  overflow-x: auto;

  .box-item {
    margin-left: 10px;
    white-space: nowrap; // 禁止文字换行
  }
}

.context-menu {
  position: fixed;
  left: 0;
  top: 0;
  background: #fff;
  z-index: 1100;
  text-align: center;
  border-bottom: none;
  padding: 0;
  border-radius: 5px;
  overflow: hidden;
  box-shadow: 2px 2px 10px 0 rgba(0,0,0,0.5);  

  li {
    padding: 0 15px;
    height: 35px;
    cursor: pointer;
    line-height: 35px;
    list-style: none;
    border-bottom: 1px solid #eee;
    text-align: left;

    &:hover {
      background-color: #f5f5f5;
    }
  }
}


.ant-tabs-dropdown-menu-item {
  span {
    display: flex;
    justify-content: space-between;
  }
}
.ant-tabs-dropdown {
  .ant-tabs-dropdown-menu {
    padding: 0px;
  }
}

// 图标增加间隔
.context-menu .anticon {
  margin-right: 5px;
}

:deep(.ant-tabs-card>.ant-tabs-nav .ant-tabs-tab) {
  background: #fafafa
}
 
:deep(.ant-tabs-card.ant-tabs-top>.ant-tabs-nav .ant-tabs-tab-active) {
  border-bottom-color: #fff;
  background-color: #fff;
}

:deep(.ant-tabs-top>.ant-tabs-nav:before) {
  border-bottom-color: #e0e3e9;
}

</style>

<style lang="less">

.ant-tabs-dropdown-menu-item {
  span {
    display: flex;
    justify-content: space-between;
  }
}
.ant-tabs-dropdown {
  .ant-tabs-dropdown-menu {
    padding: 0px;
  }
}
</style>