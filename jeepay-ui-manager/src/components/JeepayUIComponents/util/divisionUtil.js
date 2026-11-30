/**
 * 分账接收方  渠道账号解析工具
 *
 * @author zx
 * @site https://www.jeepay.vip
 * @date 2025/1/16 10:04
 */

// getOriginIfCode 判断支付接口是否为当前渠道的克隆接口， 返回原始支付接口的cocd
import { getOriginIfCode } from './jeepayComponentUtil.js'

/* 分账渠道账号为JSON字符串的渠道，解析渠道商户号 */
export function prcessChannelAccNo(pageRecords) {
   if(pageRecords && pageRecords.length > 0) {
        pageRecords.forEach(item => {
            let divisionWay = item.channelAccnoScene || item.divisionWay || 'ORDER'
            
            if (getOriginIfCode(item.ifCode) == 'yeepay' && divisionWay == 'ORDER') {
              return 
            }
            // 匹配：嘉联、首信易 等支付接口（含克隆接口）
            if (['jlpay', 'sxypay', 'yeepay'].includes(getOriginIfCode(item.ifCode)) && item.channelAccNo) {
              item.channelAccNo = JSON.parse(item.channelAccNo).mchNo
            }
        })
    }
}

/* 查询分账结算记录，渠道处理，不支持的渠道返回null */
export function checkSettleBillIfCode(ifCode, channelAccnoScene) {
  if (!ifCode) {
    return null
  }
  const originIfCode = getOriginIfCode(ifCode)
  
  // 易宝余额分账入账方不支持结算记录查询
  if (originIfCode == 'yeepay' && channelAccnoScene && channelAccnoScene == 'BALANCE') {
    return null
  }

  // 匹配：嘉联、首信易 等支付接口（含克隆接口）
  if (['jlpay', 'yeepay'].includes(originIfCode)) {
    return originIfCode
  }

  return null
}


