import { createRouter, createWebHistory } from 'vue-router'
import Login from './views/user/Login.vue'
import Register from './views/user/Register.vue'
import Forget from './views/user/Forget.vue'
import H5MchApplyment from './views/user/H5MchApplyment.vue'
import H5MchApplymentOption from './views/user/H5MchApplymentOption.vue'
import NProgress from 'nprogress' // progress bar
import '@/components/NProgress/nprogress.less' // progress bar custom style
import { useUserStore } from '@/store/modules/user'
import jeepayStorageWrapper from '@/utils/jeepayStorageWrapper'
import { generatorDynamicRouter } from '@/router/generator-routers'
import { setRouter } from '@/utils/routerUtils.js'
import { BasicLayout } from '@/layouts'

NProgress.configure({ showSpinner: false })


const rootRoute: any = [
    { name: 'login', path: '/login', component: Login },
    { name: 'register', path: '/register', component: Register },
    { name: 'forget', path: '/forget', component: Forget },
    { name: 'h5MchApplyment', path: '/h5MchApplyment', component: H5MchApplyment },
    { name: 'h5MchApplymentOption', path: '/h5MchApplymentOption', component: H5MchApplymentOption }
  ]

 function redirectFunc () {
  let mainPageUri = ''
  useUserStore().userInfo.allMenuRouteTree.forEach((item: any) => {
    if (item.entId === 'ENT_MCH_MAIN') { // 当前用户是否拥有主页权限， 如果有直接跳转到该路径
      mainPageUri = item.menuUri
      return false
    }
  })

  if (mainPageUri) {
    return mainPageUri
  }

  return getOneUri(useUserStore().userInfo.allMenuRouteTree)
} 

function getOneUri (item) {
  let result = ''
  for (let i = 0; i < item.length; i++) {
    if (item[i].menuUri && item[i].entType === 'ML') {
      return item[i].menuUri
    }

    if (item[i].children) {
      result = getOneUri(item[i].children)
      if (result) {
        return result
      }
    }
  }
  return result
}

// 根级菜单
const indexRouter:any = {
  name: 'index',
  path: '/',
  component: BasicLayout,
  redirect: redirectFunc, // 根页面【/】默认跳转 地址
  children: [],
  meta: { title: '主页' }
}

const router = createRouter({
  history: createWebHistory(process.env.VITE_APP_ROUTER_BASE),
  routes: rootRoute
})

// 路由守卫
const allowList = ['login', 'register', 'registerResult', 'forget', 'h5MchApplyment', 'h5MchApplymentOption'] // no redirect allowList
const loginRoutePath = '/login'

// 路由守卫 // eslint-disable-next-line @typescript-eslint/no-explicit-any
router.beforeEach((to: any, from, next) => {
  NProgress.start()
  // 如果在免登录页面则直接放行
  if (allowList.includes(to.name)) {
    // 在免登录名单，直接进入
    next()
    NProgress.done()
    return false
  }

  // 不包含Token 则直接跳转到登录页面
  if (!jeepayStorageWrapper.getToken()) {
    next({ path: loginRoutePath, query: { redirect: to.fullPath } })
    NProgress.done()
    return false
  }

  // 以下为包含Token的情况
  // 如果用户信息不存在， 则重新获取 [用户登录成功 & 强制刷新浏览器时 会执行该函数]

  const userStore = useUserStore()
  if (!userStore.userInfo.sysUserId) {
    userStore.refUserInfo().then(() => {
      
      // 构建完整路由数
      generatorDynamicRouter().then((resRouter: any) => {

        // 额外处理首页，将main 填充为根级菜单的children 
        const routeIndex:any = resRouter.findIndex(item => item.name === 'ENT_MCH_MAIN')
        if (routeIndex > 0) {
          indexRouter.children = [resRouter[routeIndex]]
          resRouter[routeIndex] = indexRouter
        } else {
          resRouter.push(indexRouter)
        }
        
        /**
         * 直接采用 keep-alive 缓存三级路由会出现很多复杂问题(比如需要处理两个 router-view ，三级路由页面会多次请求接口等问题)，此处采用将三级路由拍平，转为二级路由的方法处理，但此时面包屑会出错，可以通过 createRouterMatcher 方法获取正确的面包屑
        */

        resRouter.forEach(secondRoute => {
          secondRoute.children && secondRoute.children.forEach(thirdRoute => {

            // 存在三级路由的，转为二级路由
            if (thirdRoute.children) {
              secondRoute.children.push(...thirdRoute.children)
              thirdRoute.children = null
            }
          })
        })

        resRouter.forEach(item => {
          router.addRoute(item)
        })

        // https://ask.csdn.net/questions/7419202, 解决跳转白屏的问题
        if (to.matched.length == 0) {

          router.push(to.path)
        
        }
      })
      

    })

  } else {
    next()
    return false
  }
})

// 之后处理
router.afterEach(() => {
  NProgress.done()
})


setRouter(router)

export default router
