import dayjs from 'dayjs'

export function timeFix () {
  const time = new Date()
  const hour = time.getHours()
  return hour < 9 ? '早上好' : hour <= 11 ? '上午好' : hour <= 13 ? '中午好' : hour < 20 ? '下午好' : '晚上好'
}

export function isIE () {
  const bw = window.navigator.userAgent
  const compare = (s) => bw.indexOf(s) >= 0
  const ie11 = (() => 'ActiveXObject' in window)()
  return compare('MSIE') || ie11
}

// 定义全局自增ID
let atomicLong = 1
/** 生成自增序列号（不重复） **/
export function genRowKey () {
  return new Date().getTime() + '_' + (atomicLong++)
}


/** 生成自增序列号（不重复） **/
export function getCurrentDatetime () {
  return dayjs().format('YYYYMMDDHHmmssSSS')
}

/** 格式化 **/
export function formatDate (format) {
  return dayjs().format(format)
}

/* 深拷贝 返回对象 */
export function deepClone(obj) {  
  if (obj === null) return null // null 的情况  
  let objClone =  Array.isArray(obj) ? [] : {}
  if (obj && typeof obj === 'object') {
    for(let key in obj){
      if (obj[key] && typeof obj[key] === 'object'){
        objClone[key] = deepClone(obj[key])
      }else{
        objClone[key] = obj[key]
      }
    }
  }
  return objClone
}