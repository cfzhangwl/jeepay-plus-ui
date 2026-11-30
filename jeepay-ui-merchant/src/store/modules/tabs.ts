import { defineStore } from 'pinia'
import { nextTick } from 'vue'

// 不需要被加入到页签的页面， 如404 主页等...
const notFind = ['notFoundRouter', 'ENT_MCH_MAIN', 'redirect']

export const useTabs = defineStore('tabs', {

  state: ():any => ({
    // 页签在 sessionStorage 中缓存一份，防止在刷新后丢失
    tabsList: JSON.parse(sessionStorage.getItem('tabsList') as string) || [],
    keepAliveNames: [], // keep-alive需要的name数组
  }),

  actions: {
    // 设置缓存
    setStorage () {
      sessionStorage.setItem('tabsList', JSON.stringify(this.tabsList))
      this.keepAliveNames =(this.tabsList.map(item => item.meta.pageName)) // 去重
    },

    // 增加路由
    addRoute (routeInfo: any) {

      // 没名字的
      if (!routeInfo.name) return

      // 不需要被加入页签的 如404
      if (notFind.includes(routeInfo.name)) return
      
      this.tabsList.push(routeInfo)

      this.setStorage()
    },

    // 更新路由信息
    updateRoute(index: number, routeInfo: any) {

      try {
        // 转为字符串判断一下参数是否发生变化
        const newRoute = JSON.stringify(routeInfo)
        const oldRoute = JSON.stringify(this.tabsList[index])

        if (newRoute !== oldRoute) {

          this.tabsList[index] = routeInfo // 对应的位置，保存新的路由信息（主要params和query需要更新）
          
          // 先将其从keepAliveNames 中删除
          this.refreshRoute(routeInfo.meta.pageName)
        }

        // 重新设置缓存的时候， 也会将name信息重新写入
        nextTick(() => this.setStorage())

      } catch (e) {
        console.error(e + 'store/tsbs.ts, updateRoute异常')
      }
    },

    // 刷新方法, 原理：将对应的name从keepAliveNames删除， 在进入页面后再添加回去
    refreshRoute (name) {
      const indexRes = this.keepAliveNames.findIndex(item => item === name)
      if (indexRes >= 0) {
        this.keepAliveNames.splice(indexRes, 1)
      }
    },

    // 关闭当前路由
    closeSelf (index: number) {
      this.tabsList.splice(index, 1)
      this.setStorage()
    },

    // 根据页面权限名字（例：ENT_MCH_INFO ） 关闭路由
    closeByEntName(name: string) {
      let index = this.tabsList.findIndex((item) => item.name === name)

      if (index >= 0) {
        this.tabsList.splice(index, 1)
        this.setStorage()
      }
    },

    // 关闭左侧路由
    closeLeftRoute (index: number) {
      this.tabsList.splice(0, index)
      this.setStorage()
    },

    // 关闭右侧路由
    closeRightRoute (index: number) {
      this.tabsList.splice(index + 1)
      this.setStorage()
    },

    // 关闭其他路由
    closeOtherRoute (index: number) {

      // 保存当前页签
      const currentRoute = JSON.parse(JSON.stringify(this.tabsList[index]))
      
      // 如果当前页签是首页 则清除所有页签，  否则将会保存当前页签
      if (currentRoute.name === 'ENT_MCH_MAIN') {
        this.tabsList = []
      } else {
        this.tabsList = [currentRoute]
      }
      this.setStorage()
    },

    // 关闭全部路由
    closeAllRoute () {
      this.tabsList = []
      this.setStorage()
    }

  }
})