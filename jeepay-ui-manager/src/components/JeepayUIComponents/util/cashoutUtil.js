/**
 * 提现账户  渠道账号解析工具
 *
 * @author yr
 * @site https://www.jeepay.vip
 * @date 2025/12/10 13:45
 */

// getOriginIfCode 判断支付接口是否为当前渠道的克隆接口， 返回原始支付接口的ifCode
import { getOriginIfCode } from './jeepayComponentUtil.js'


/* 查询提现账户结算记录，渠道处理，不支持的渠道返回null */
export function checkSettleRecordIfCode(ifCode) {
  if (!ifCode) {
    return null
  }
  const originIfCode = getOriginIfCode(ifCode)

  // 匹配：易宝等支付接口（含克隆接口）
  if (['yeepay'].includes(originIfCode)) {
    return originIfCode
  }

  return null
}


