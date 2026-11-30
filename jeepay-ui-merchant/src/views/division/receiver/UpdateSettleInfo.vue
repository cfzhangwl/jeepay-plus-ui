<template>
  <!-- 星驿付渠道使用专门的组件 -->
  <UpdateSettleInfoTerpay v-if="$getOriginIfCode(vdata.ifCode) === 'terpay'" ref="terpaySettleRef" />

  <!-- 其他渠道使用通用组件 -->
  <a-drawer
    v-else
    v-model:visible="vdata.isShow"
    title="修改结算账户"
    :width="$mobile() ? '80%' : '30%'"
    :maskClosable="false"
    @close="vdata.isShow = false"
  >
    <a-form
      ref="infoFormModel"
      :model="vdata.settleInfo"
      :rules="vdata.applyRules"
    >
      <div v-if="$getOriginIfCode(vdata.saveObject.ifCode) == 'yeepay' && (!vdata.saveObject.channelAccnoScene || vdata.saveObject.channelAccnoScene == 'ORDER')"> 
        <a-alert message="订单分账接收方账户信息修改" type="info" />
        <a-alert v-if="vdata.settleInfo.merchantType == 1" message="商户类型：小微" type="info" />
        <a-alert v-else-if="vdata.settleInfo.merchantType == 2" message="商户类型：个体" type="info" />
        <a-alert v-else-if="vdata.settleInfo.merchantType == 3" message="商户类型：企业" type="info" />
        <a-alert v-else message="商户类型：未知" type="info" />
        <br>
        
        <a-form-item label="同时结算到本次变更的账户" name="defaultSettleCard">
          <a-radio-group v-model:value="vdata.settleInfo.defaultSettleCard">
            <a-radio value="true">是</a-radio>
            <a-radio value="false">否</a-radio>
          </a-radio-group>
        </a-form-item>

        <a-form-item label="开户行" name="bankCode">
          <JeepayYeepayBankCodeSelect
            v-model:value="vdata.settleInfo.bankCode"
            class="form-item-content"
          />
          <br>
          <p class="jeepay-tip-text">输入银行名称关键字可快速检索开户行信息</p>
        </a-form-item>

        <a-form-item v-if="vdata.settleInfo.merchantType != 1" label="银行账户类型" name="bankAccountType">
          <a-radio-group
            v-model:value="vdata.settleInfo.bankAccountType"
            @change="() => { vdata.settleInfo.settAccountNo = '' }"
          >
            <a-radio value="ENTERPRISE_ACCOUNT">对公账户</a-radio>
            <a-radio v-if="!vdata.settleInfo.merchantType || vdata.settleInfo.merchantType == 1" value="DEBIT_CARD">个人借记卡</a-radio>
            <a-radio v-if="vdata.settleInfo.merchantType != 1" value="DEBIT_CARD_1">对私法人</a-radio>
            <a-radio v-if="vdata.settleInfo.merchantType != 1" value="DEBIT_CARD_2">对私非法人</a-radio>
          </a-radio-group>
        </a-form-item>

        <a-form-item label="结算账户名" name="settAccountName">
          <a-input v-model:value.trim="vdata.settleInfo.settAccountName" />
        </a-form-item> 

        <a-form-item label="结算账户号" name="settAccountNo">
          <a-input v-model:value.trim="vdata.settleInfo.settAccountNo" />
        </a-form-item>

        <a-form-item label="非同名结算授权文件" name="authorizationUrl">
          <JeepayUpload
            v-model:src="vdata.settleInfo.authorizationUrl"
            bizType="applyment"
            class="form-item-content"
          />
        </a-form-item>
      </div>
      <div v-else-if="$getOriginIfCode(vdata.saveObject.ifCode) == 'yeepay' && vdata.saveObject.channelAccnoScene == 'BALANCE'">
        <a-alert message="余额分账入账方账户信息修改" type="info" />
        <br>
        <a-form-item label="开户行" name="bankCode">
          <JeepayYeepayBankCodeSelect
            v-model:value="vdata.settleInfo.bankCode"
            class="form-item-content"
          />
          <br>
          <p class="jeepay-tip-text">输入银行名称关键字可快速检索开户行信息</p>
        </a-form-item>
        <a-form-item label="结算账户名" name="settAccountName">
          <a-input v-model:value.trim="vdata.settleInfo.settAccountName" />
        </a-form-item> 
        <a-form-item label="结算账户号" name="settAccountNo">
          <a-input v-model:value.trim="vdata.settleInfo.settAccountNo" />
        </a-form-item>
      </div>
      <div v-else>
        <a-form-item label="结算账户名" name="settAccountName">
          <a-input v-model:value.trim="vdata.settleInfo.settAccountName" />
        </a-form-item> 
        <a-form-item label="结算银行卡号" name="settAccountNo">
          <a-input v-model:value.trim="vdata.settleInfo.settAccountNo" />
        </a-form-item>

        <a-form-item label="总行银行名" name="settAccountBankName">
          <a-input v-model:value.trim="vdata.settleInfo.settAccountBankName" />
        </a-form-item>
      
        <a-form-item v-if="vdata.saveObject.accType == 1" label="开户支行联行号" name="settAccountBankBranchCode">
          <JeepaySelectBankBranchCode v-model:value="vdata.settleInfo.settAccountBankBranchCode" placeholder="开户支行联行号" />
        </a-form-item>
        <a-form-item v-if="vdata.saveObject.accType == 1" label="开户支行名称" name="settAccountBankBranchName">
          <a-input v-model:value.trim="vdata.settleInfo.settAccountBankBranchName" placeholder="支行名称" />
        </a-form-item>
      </div>
    </a-form>
    <div class="drawer-btn-center">
      <a-button :style="{ marginRight: '8px' }" @click="vdata.isShow = false"><close-outlined />取消</a-button>
      <a-button type="primary" :loading="vdata.btnLoading" @click="handleOkFunc"><check-outlined />确认修改</a-button>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
import { API_URL_DIVISION_RECEIVER, req, $divisionReceiverSettleUpdate } from '@/api/manage'
import {reactive, getCurrentInstance, ref, nextTick} from 'vue'
import ruleGenerator from '@/utils/ruleGenerator'
import UpdateSettleInfoTerpay from './UpdateSettleInfoTerpay.vue'

const { $infoBox, $getOriginIfCode, $mobile } = getCurrentInstance()!.appContext.config.globalProperties

const infoFormModel = ref()
const terpaySettleRef = ref()

const vdata:any = reactive({
  confirmLoading: false, // 显示确定按钮loading图标
  isShow: false, // 是否显示弹层/抽屉
  saveObject: {} as any, // 数据对象
  settleInfo: {} as any, // 更新结算信息对象
  recordId: null, // 更新对象ID
  ifCode: '', // 接口代码，用于判断是否显示星驿付组件

  applyRules: {
    bankCode: [ ruleGenerator.requiredSelect('开户行') ],
    bankAccountType: [ ruleGenerator.requiredSelect('银行账户类型') ],
    settAccountName: [ ruleGenerator.requiredInput('结算账户名') ],
    settAccountNo: [ ruleGenerator.requiredInput('结算账户号') ],
    settAccountBankBranchCode: [ ruleGenerator.requiredInput('开户行联行号') ],
  },
})

function show(recordId) { // 弹层打开事件
  vdata.saveObject = {} // 数据清空
  vdata.settleInfo = {} // 数据清空
  vdata.confirmLoading = false // 关闭loading
  vdata.recordId = recordId
  vdata.ifCode = '' // 重置接口代码

  if (infoFormModel.value !== undefined) {
    infoFormModel.value.resetFields()
  }

  // 先查询接收方详情（所有渠道都需要）
  req.getById(API_URL_DIVISION_RECEIVER, recordId).then(res => {
    vdata.saveObject = res
    vdata.ifCode = res.ifCode // 设置接口代码，用于模板条件判断
    // 判断渠道类型
    const originIfCode = $getOriginIfCode(vdata.saveObject.ifCode)

    // 星驿付渠道调用专门的组件，传递数据避免重复查询
    if (originIfCode === 'terpay') {
      // 解析结算信息用于回显
      let settleInfo = {}
      if (res.channelExtInfo) {
        try {
          settleInfo = JSON.parse(res.channelExtInfo) || {}
        } catch (e) {
          console.error('解析 channelExtInfo 失败:', e)
          settleInfo = {}
        }
      }

      // 使用 nextTick 确保 DOM 更新后再调用子组件方法
      nextTick(() => {
        if (terpaySettleRef.value) {
          terpaySettleRef.value.show(recordId, {saveObject: res, settleInfo: settleInfo})
        }
      })
      return
    }

    // 其他渠道使用通用抽屉表单
    if (res.channelExtInfo) {
      // 来自进件中的参数
      vdata.settleInfo = JSON.parse(res.channelExtInfo) || {}
    }

    if (originIfCode == 'yeepay') {
      vdata.settleInfo.settAccountName = vdata.settleInfo.settAccountName || vdata.settleInfo.mchFullName || vdata.saveObject.accName
      // 判断是否修改过结算信息，优先使用上次修改成功的记录做回显
      let yeepayExtInfo = vdata.settleInfo.channelApplyParams ? JSON.parse(vdata.settleInfo.channelApplyParams) : {}

      // 处理易宝渠道特殊数据
      vdata.settleInfo.bankCode = yeepayExtInfo.bankCode ? yeepayExtInfo.bankCode : vdata.settleInfo.bankCode
      vdata.settleInfo.bankAccountType = yeepayExtInfo.bankAccountType ? yeepayExtInfo.bankAccountType : vdata.settleInfo.bankAccountType
      vdata.settleInfo.bankAccountType = vdata.settleInfo.bankAccountType ? vdata.settleInfo.bankAccountType : 'DEBIT_CARD'
      // 设置默认值
      vdata.settleInfo.defaultSettleCard = yeepayExtInfo.defaultSettleCard ? yeepayExtInfo.defaultSettleCard : vdata.settleInfo.defaultSettleCard
      vdata.settleInfo.defaultSettleCard = vdata.settleInfo.defaultSettleCard == 'false' ? 'false' : 'true'
      vdata.settleInfo.authorizationUrl = yeepayExtInfo.authorizationUrl
    }

    vdata.isShow = true
  })

}
// 保存
function handleOkFunc() {
  infoFormModel.value.validate().then(() => {
    vdata.btnLoading = true
    let channelExtInfo:any = null
    if ($getOriginIfCode(vdata.saveObject.ifCode) == 'yeepay') {
      let yeeExtInfo:any = {}
      yeeExtInfo.bankCode = vdata.settleInfo.bankCode
      yeeExtInfo.bankAccountType = vdata.settleInfo.bankAccountType
      yeeExtInfo.defaultSettleCard = vdata.settleInfo.defaultSettleCard
      channelExtInfo = JSON.stringify(yeeExtInfo)
    }

    const { settAccountName, settAccountNo, settAccountBankName, settAccountBankBranchCode, settAccountBankBranchName } = vdata.settleInfo
    $divisionReceiverSettleUpdate(vdata.recordId, { settAccountName, settAccountNo, settAccountBankName, settAccountBankBranchCode, settAccountBankBranchName,
      channelExtInfo}).then(res => {
      $infoBox.message.success('操作成功')
    }).finally(() => {
      vdata.btnLoading = false
    })
  })
}

defineExpose({show})
</script>
