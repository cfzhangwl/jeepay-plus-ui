/**
 * 系统金额工具包
 *
 * @author terrfly
 * @site https://www.jeepay.vip
 * @date 2024/03/13 11:04
 */

// 结果： 如果小数为0，则不显示。 比如0.00 ==> 0
export const cent2Dollar = (m, scale = 2, hasPrefix = false) => {
    return (hasPrefix ? '￥' : '')  + parseFloat((m / 100).toFixed(scale))
}

// 精确到两位小数，并做舍去动作。 
// 结果： 显示 0.00形式
export const cent2DollarFloor = (m, scale = 2, hasPrefix = false) => {
    
    return (hasPrefix ? '￥' : '')  + parseFloat(Math.floor(m) / 100).toFixed(scale)
}