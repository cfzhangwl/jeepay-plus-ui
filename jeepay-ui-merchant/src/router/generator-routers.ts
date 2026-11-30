import { BasicLayout, BlankLayout, PageView, RouteView } from '@/layouts'
import { useUserStore } from '@/store/modules/user'
import { asyncRouteDefine } from '@/config/appConfig'

// 前端路由表 = 基础定义 + 动态组件
const constantRouterComponents = Object.assign({
      // 基础页面 layout 必须引入
      BasicLayout: { component: BasicLayout },
      BlankLayout: { component: BlankLayout },
      RouteView: { component: RouteView },
      PageView: { component: PageView },
      '403': () => import('@/views/exception/403.vue'),
      '404': () => import('@/views/exception/404.vue'),
      '500': () => import('@/views/exception/500.vue')
    }, asyncRouteDefine)

// 前端未找到页面路由
const notFoundRouter = {
  name: 'notFoundRouter',
  children: [],
  meta: { title: '404', hideInMenu: true, },
  path: '/:catchAll(.*)', 
  component: () => import('@/views/exception/404.vue')
}

// 中转菜单， 加入标签页后， 用于只刷新当前页面, 作为静态路由直接加入到系统通用菜单下
const redirect = {
  name: 'redirectParent',
  path: '/redirect',
  component: BasicLayout,
  meta: {
      hideInMenu: true,
      title: 'redirectbox'
  },
  children: [{
      name: 'redirect',
      path: '/redirect/:path*',
      component: () => import('@/views/redirect/index.vue'),
      meta: {
          hideInMenu: true,
          title: 'redirect'
      },
  }],
}


/**
 * 动态生成菜单
 * @param token
 * @returns {Promise<Router>}
 */
export const generatorDynamicRouter = () => {
  return new Promise((resolve, reject) => {

    const allMenuRouteTree = useUserStore().userInfo.allMenuRouteTree

    // 给一级路由打个标记，后续要将他的component 替换为 BasicLayout
    allMenuRouteTree.forEach(item => {
      if (item.entId != 'ENT_MCH_MAIN') {
        item.firstRoute = true
      }
    })
    
    // 构建完整路由
    resolve([ ...generator(allMenuRouteTree), redirect, notFoundRouter])
  })
}

/**
 * 格式化树形结构数据 生成 vue-router 层级路由表
 *
 * @param routerMap
 * @returns {*}
 */
export const generator = (allMenuRouteTreeArray) => {
  const menuResult:any = []

  // 遍历map
  allMenuRouteTreeArray.map(item => {
    const defComponent = constantRouterComponents[item.componentName || item.entId]

    // 找不到组件 || 其他菜单
    if (!defComponent) {
      return
    }

    // 跳转uri
    let path = item.menuUri || defComponent.defaultPath

    // 没有配置path, 如果为目录则允许为空， 否则不在加载此配置
    if (!path) {
      if (item.children && item.children.length > 0) {
        path = `/${item.entId}`
      } else {
        return // 不再加载此配置项
      }
    }

    // 处理keeplive缓存需要的name, 如果当前页面设置pageName就直接用， 没有设置pageName的，通过引入时的路径解析出来
    let pageName = defComponent.pageName || ''
    if (!pageName && typeof defComponent.component === 'function') {   

      // 开发环境
      if (process.env.NODE_ENV !== 'production') {
        try {
          // defComponent.component 转为字符串
          const str = defComponent.component.toString()
          const allName = str.split('.vue')[0]
          const lastSlashIndex = allName.lastIndexOf('/')
          pageName = lastSlashIndex === -1 ? allName : allName.slice(lastSlashIndex + 1)
        } catch (error) {
          console.error('generator-routers匹配路径错误', error)
        } 
      } else if (process.env.NODE_ENV == 'production') {
        // 生产环境
        try {
          const str = defComponent.component.toString()
          const allName = str.split('./')[1]
          pageName = allName.split('.')[0]
        } catch (error) {
          console.error('generator-routers匹配路径错误', error)
        } 
      }
              
    }

    const currentRouter:any = {
      // 如果路由设置了 path，则作为默认 path，否则 路由地址 为默认配置
      path: path,
      // 路由名称，建议唯一
      name: item.entId,
      // 该路由对应页面的 组件 :方案2 (动态加载)
      component: ((defComponent && defComponent.component) || (() => import(`@/views/${item.componentName}`))),
      // meta: 页面标题, 菜单图标, 页面权限(供指令权限用，可去掉)
      meta: {
        pageName: pageName, // 用于被 keep-alive 缓存起来的名字
        title: item.entName,
        icon: item.menuIcon + '-outlined', // 图标使用outlined 样式；
        keepAlive: false,
        hideInMenu: item.entType === 'MO' // 当其他菜单时需要隐藏显示
      },
    }

    // 替换一级路由的 component 为 BasicLayout
    if (item.firstRoute) {
      currentRouter.component = BasicLayout
    }

    // 是否有子菜单，并递归处理
    if (item.children && item.children.length > 0) {
      // Recursion
      currentRouter.children = generator(item.children)
    }
    menuResult.push(currentRouter)
  })

  return menuResult
}
