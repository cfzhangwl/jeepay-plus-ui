/**
 * 通用信息弹层
 *
 * @author terrfly
 * @site https://www.jeepay.vip
 * @date 2021/5/8 07:18
 */
import { Modal, notification, message } from 'ant-design-vue'

// @ts-ignore
import { modelConfirmPromiseRejectFunc } from 'UIC/util/jeepayComponentUtil.js'

// 确认提示： 标题， 内容， 点击确定回调函数， 取消回调，  扩展参数
export const confirmResult = {
  confirm: function (title, content, okFunc, cancelFunc = ((e) => {}), extConfig = {}) {
      return Modal.confirm(
      Object.assign({
        okText: '确定',
        cancelText: '取消',
        title: title || '提示',
        content: content,
        onOk: okFunc,
        onCancel: cancelFunc,
        confirmLoading: true
      }, extConfig))
  },
  confirmPrimary: function (title, content, okFunc, cancelFunc = (() => {}), extConfig = {}) {
      return this.confirm(title, content, okFunc, cancelFunc, Object.assign({ okType: 'primary' }, extConfig))
  },

  confirmDanger: function (title, content, okFunc, cancelFunc = (() => {}), extConfig = {}) {
      return this.confirm(title, content, okFunc, cancelFunc, Object.assign({ okType: 'danger' }, extConfig))
  },

  confirmPrimaryPromise: function (title, content, extConfig :any = {}) {
    return new Promise((resolve, reject) => {
        this.confirm(
            title,
            content,
            () => { resolve('') },
            (antCloseFuncOrMsg) => { return modelConfirmPromiseRejectFunc(antCloseFuncOrMsg, extConfig, reject) },
            Object.assign({ okType: 'primary' },
            extConfig)
        )
    })
},

  confirmDangerPromise: function (title, content, extConfig = {}) {
    return new Promise((resolve, reject) => {
        return this.confirm(
            title, 
            content, 
            () => { resolve('') }, 
            (antCloseFuncOrMsg) => { return modelConfirmPromiseRejectFunc(antCloseFuncOrMsg, extConfig, reject) },
            Object.assign({ okType: 'danger' }, 
            extConfig)
        )
    })
},

  modalError: function (title, content, okFunc = (() => {})) {
      return Modal.error({ title: title, content: content, onOk: okFunc })
  },

  modalSuccess: function (title, content, okFunc = (() => {})) {
      return Modal.success({ title: title, content: content, onOk: okFunc })
  },

  modalWarning: function (title, content, okFunc = (() => {})) {
      return Modal.warning({ title: title, content: content, onOk: okFunc })
  },

  notification: notification,
  modal: Modal,
  message: message

}

export default confirmResult
