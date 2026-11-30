<template>
  <div>
    <a-modal
      v-model:visible="visible"
      :confirm-loading="confirmLoading"
      width="630px"
    >
      <template #title>
        分账回退 
        <a-tag color="#f2f2f2" style="padding: 5px 10px; margin-left: 10px; color: #000">{{ data.detailData.batchOrderId }}</a-tag>
        /<a-tag color="#f2f2f2" style="padding: 5px 10px; margin-left: 10px; color: #000">{{ data.detailData.recordId }}</a-tag>
      </template>

      <div class="amount-box">
        <div class="amount-item">
          <span class="amount-title">当前可回退金额</span>
          <span class="amount-content remain">￥{{ nowRefundAmount }}</span>
        </div>

        <div class="amount-symbol">=</div>

        <div class="amount-item">
          <span class="amount-title">首次入账金额</span>
          <span class="amount-content ">￥{{ (data.detailData.calDivisionAmount / 100).toFixed(2) }}</span>
        </div>

        <div class="amount-symbol">-</div>

        <div class="amount-item">
          <span class="amount-title">已回退金额</span>
          <span class="amount-content ">￥{{ (data.detailData.refundAmount / 100).toFixed(2) }}</span>
        </div>
      </div>

      <a-form ref="refundInfo" :rules="rules" :model="data.refund" layout="vertical">
        <a-form-item label="分账回退金额" name="refundAmount">
          <a-input-number
            v-model:value="data.refund.refundAmount"
            :precision="2"
            style="width:100%" 
          >
            <template #addonAfter>
              元
              <span class="all-refund" @click="allRefund">填入全部可回退金额</span>
            </template>
          </a-input-number>
        </a-form-item>

        <a-form-item label="支付密码" name="refundPassword">
          <JeepayPasswordInput v-model:value="data.refund.refundPassword" :adaptiveWidth="true" heightStyle="40px" />
        </a-form-item>

        <a-form-item label="备注" name="remark">
          <a-textarea v-model:value="data.refund.remark" placeholder="请输入备注" :maxlength="256" />
        </a-form-item>
      </a-form>

      <template #footer>
        <div style="text-align: center;">
          <span style="color: #929292;">注意：分账手动回退订单不会退款，退分后有可能导致关联订单退款退分失败，请谨慎操作。</span>
        </div>
        <div style="text-align: center;">
          <a-button key="back" class="btn" @click="handleCancel">取消</a-button>
          <a-button
            key="submit"
            type="primary"
            class="btn"
            :loading="confirmLoading"
            danger
            @click="handleOk"
          >
            确认回退
          </a-button>
        </div>
      </template>
    </a-modal>
  </div>
</template>
<script setup lang="tsx" >
import { API_URL_PAY_ORDER_DIVISION_RECORD_LIST, req, $orderDivisionRefund } from '@/api/manage'
import { ref, reactive, getCurrentInstance, defineProps, defineExpose, computed } from 'vue'
import router from '@/router'

// 定义函数
const props = defineProps({
  callbackFunc: { type: Function, default: () => () => ({}) }
})

// 导入全局函数
const { $infoBox, $access } = getCurrentInstance()!.appContext.config.globalProperties

// refundInfo组件
const refundInfo = ref()

let visible= ref(false)
let confirmLoading= ref(false)

let data : any = reactive({
  recordId: null, // 分账记录ID
  refundErrorModal: null,  // 退款错误信息的modal对象
  detailData: {} as any,
  refund: {
    remark: '', // 备注
    refundAmount: '' // 退款金额
  } as any,
})

const rules = {
  refundPassword: [{  required: true, trigger: 'blur', message: '请输入支付密码' }],
  refundAmount: [{ required: true, message: '请输入金额', trigger: 'blur',type:'number' },
  {
      validator: (rule, value) => {
          if (value < 0.01 || value >  nowRefundAmount.value) {
            return Promise.reject('回退金额不能小于0.01并且不能大于可回退金额')
          }else{
            return Promise.resolve()
          }
      }
  }]
}

const nowRefundAmount = computed(() => {
  return (( data.detailData.calDivisionAmount -  data.detailData.refundAmount) / 100).toFixed(2)
})

function show (recordId) {
  if (  refundInfo.value !== undefined) {
    refundInfo.value.resetFields()
  }
  data.recordId = recordId
  visible.value = true
  data.refund = {}
  req.getById(API_URL_PAY_ORDER_DIVISION_RECORD_LIST, recordId).then(res => {
      data.detailData = res
  })
}
function handleOk (e) {
  refundInfo.value.validate().then( (valid) => {

    confirmLoading.value = true
    // 退款接口
    $orderDivisionRefund(data.recordId,  data.refund.refundAmount, data.refund.refundPassword, data.refund.remark).then(res => {

      visible.value = false // 关闭弹窗
      confirmLoading.value = false // 取消按钮转圈

      if (res.state === 2) { // 订单生成 || 失败
        data.refundErrorModal = $infoBox.modalError('退分失败', buildModalText(res))
      } else if (res.state === 0) { // 退分中
        data.refundErrorModal = $infoBox.modalWarning('退分处理中', buildModalText(res))
        props.callbackFunc()
      } else if (res.state === 1) { // 退分成功
        $infoBox.message.success('退分成功')
        props.callbackFunc()
      } else {
        data.refundErrorModal = $infoBox.modalWarning('退分状态未知', buildModalText(res))
      }
    }).catch(() => {
      confirmLoading.value = false // 取消按钮转圈
    })
  })
}
function handleCancel (e) {
    visible.value = false
}

// 填入全部金额
function allRefund () {
  data.refund.refundAmount = parseFloat(nowRefundAmount.value)
}

// 跳转到退款列表函数
function toRefundList () {
  data.refundErrorModal.destroy()
  router.push({
    path: '/divisionRefundRecord',
  })
}

function buildModalText (res) {
  return <div>
      { res.errCode?  <div>错误码：{res.errCode} </div> : '' }
      { res.errMsg?  <div>错误信息：{res.errMsg} </div> : '' }
    <div>请到<a onClick={ toRefundList }>分账回退记录</a>中查看详细信息</div>
  </div>
}

defineExpose({ show })

</script>

<style scoped lang="less">

.amount-box {
  background-color: #f7f7f7;
  margin-bottom: 20px;

  display: flex;
  justify-content: space-between;
  
  box-sizing: border-box;
  padding: 30px 20px;
  border-radius: 10px;

  .amount-item {
    display: flex;
    flex-direction: column;
    text-align: center;
  }

  .amount-content {
    font-size: 18px;
  }
  .remain {
    color: #d90000
  }
}

.all-refund {
  margin-left: 5px;
  padding-left: 10px;
  display: inline-block;
  border-left: 1px solid #d9d9d9;
  color: #206ad0;

  &:hover {
    cursor: pointer;
  }
}

:deep(.ant-input-number-group-addon) {
  background-color: #fff;
}

.btn {
  width: 150px;
  height: 40px;
  border-radius: 8px;
  margin: 10px 0;
}

:deep(.ant-select-selector) {
  // height: auto !important
}

</style>
