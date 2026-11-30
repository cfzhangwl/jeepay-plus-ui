<template>
  <a-drawer
    v-model:visible="vdata.isShow"
    title="修改结算账户"
    :width="$mobile() ? '80%' : '50%'"
    :maskClosable="false"
    @close="vdata.isShow = false"
  >
    <a-form
      ref="formRef"
      :model="vdata.settleInfo"
      :rules="vdata.formRules"
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 14 }"
    >
      <a-form-item label="账户类型" name="settAccountType">
        <a-radio-group v-model:value="vdata.settleInfo.settAccountType">
          <a-radio :disabled="vdata.settleInfo.merchantType == 1" value="B">对公账户</a-radio>
          <a-radio value="C">对私法人</a-radio>
          <a-radio :disabled="vdata.settleInfo.merchantType == 1" value="C2">对私非法人</a-radio>
        </a-radio-group>
      </a-form-item>
        
      <a-form-item v-if="isPrivateAccount()" label="结算人银行卡正面" name="settAccountLicenseImg">
        <JeepayUpload v-model:src="vdata.settleInfo.settAccountLicenseImg" bizType="applyment" ocrType="bankCard" @ocrScan="ocrScanBySettAccountBankCardFunc" />
        <span class="jeepay-tip-text">对私账户必传，上传图片自动识别银行卡号</span>
      </a-form-item>

      <a-form-item label="结算账户名" name="settAccountName">
        <a-input v-model:value.trim="vdata.settleInfo.settAccountName" placeholder="请输入结算账户名" />
      </a-form-item>

      <a-form-item label="结算银行卡号" name="settAccountNo">
        <a-input v-model:value.trim="vdata.settleInfo.settAccountNo" placeholder="请输入结算银行卡号" />
      </a-form-item>

      <a-form-item label="设为默认账户" name="isDefault">
        <a-radio-group v-model:value="vdata.settleInfo.isDefault">
          <a-radio value="1">是</a-radio>
          <a-radio value="0">否</a-radio>
        </a-radio-group>
      </a-form-item>

      <!-- 对私账户附件上传 -->
      <template v-if="isPrivateAccount()">
        <!-- 对私非法人需要额外上传 -->
        <template v-if="isSettlerDifferentFromLegal()">
          <a-divider orientation="left">非法人授权资料</a-divider>
          <a-form-item label="非法人授权书" name="authCert">
            <JeepayUpload v-model:src="vdata.settleInfo.authCert" bizType="applyment" />
          </a-form-item>

          <a-form-item label="结算人身份证人像照" name="settAccountIdcard1Img">
            <JeepayUpload v-model:src="vdata.settleInfo.settAccountIdcard1Img" bizType="applyment" ocrType="idCard" />
            <span class="jeepay-tip-text">上传图片自动识别姓名和身份证号</span>
          </a-form-item>

          <a-form-item label="结算人身份证国徽照" name="settAccountIdcard2Img">
            <JeepayUpload v-model:src="vdata.settleInfo.settAccountIdcard2Img" bizType="applyment" ocrType="idCard" />
            <span class="jeepay-tip-text">上传图片自动识别有效期</span>
          </a-form-item>

          <a-divider orientation="left">结算人身份信息</a-divider>

          <a-form-item label="结算人姓名" name="stlName">
            <a-input v-model:value.trim="vdata.settleInfo.stlName" placeholder="请输入结算人姓名" />
          </a-form-item>

          <a-form-item label="结算人身份证号" name="settAccountIdcardNo">
            <a-input v-model:value.trim="vdata.settleInfo.settAccountIdcardNo" placeholder="请输入结算人身份证号" />
          </a-form-item>

          <a-form-item label="身份证有效期开始日期" name="settAccountIdcardEffectBegin">
            <a-input v-model:value.trim="vdata.settleInfo.settAccountIdcardEffectBegin" />
            <span class="jeepay-tip-text">格式示例：2015-02-12</span>
          </a-form-item>

          <a-form-item label="身份证有效期结束日期" name="settAccountIdcardEffectEnd">
            <a-input
              v-model:value.trim="vdata.settleInfo.settAccountIdcardEffectEnd"
              :disabled="vdata.settleInfo.settAccountIdcardEffectEnd == '长期'"
              style="width: 150px; margin-right: 10px;"
            />
            <a-checkbox
              :checked="vdata.settleInfo.settAccountIdcardEffectEnd == '长期'"
              @change="(e) => vdata.settleInfo.settAccountIdcardEffectEnd = e.target.checked ? '长期' : ''"
            >
              长期
            </a-checkbox>
          </a-form-item>
        </template>
      </template>

      <template v-if="isPublicAccount()">
        <a-divider orientation="left">开户行信息（对公账户必填）</a-divider>

        <a-form-item label="开户行" name="headBankNo">
          <JeepayTerpayBankCodeSelect
            v-model:value="vdata.settleInfo.headBankNo"
            @change="getTerBranchBankList"
          />
        </a-form-item>

        <a-form-item label="开户支行省市区" name="settAccountBankBranchAreaCode">
          <JeepayAreaSelectTer v-model:value="vdata.settleInfo.settAccountBankBranchAreaCode" @change="getTerBranchBankList" />
        </a-form-item>

        <a-form-item label="支行名称" name="openBankMsg">
          <a-select v-model:value="vdata.settleInfo.openBankMsg" show-search :options="vdata.branchBankList" placeholder="选择支行" />
        </a-form-item>
      </template>
      <div style="margin-bottom: 200px;" />
      <div class="drawer-btn-center">
        <a-button :style="{ marginRight: '8px' }" @click="vdata.isShow = false"><close-outlined />取消</a-button>
        <a-button type="primary" :loading="vdata.submitLoading" @click="submitNewCard"><check-outlined />提交</a-button>
      </div>
    </a-form>
  </a-drawer>
</template>

<script setup lang="ts">
import { reactive, ref, getCurrentInstance } from 'vue'
import { CheckOutlined, CloseOutlined, DownloadOutlined } from '@ant-design/icons-vue'
import { $divisionReceiverSettleUpdate } from '@/api/manage'
import { $terpayGetBankList } from '@/api/manage'
import ruleGenerator from '@/utils/ruleGenerator'


const { $infoBox, $mobile } = getCurrentInstance()!.appContext.config.globalProperties

const formRef = ref()

const vdata: any = reactive({
  isShow: false,
  submitLoading: false,
  refreshLoading: false,
  recordId: null,
  mchNo: null,
  ifCode: 'terpay',

  // 表单数据
  settleInfo: {
    settAccountType: 'B', // 账户类型：B-对公，C-对私法人，C2-对私非法人
    isDefault: '1', // 默认账户：1-是 0-否
    settAccountBankBranchAreaCode: [],
  } as any,

  // 支行列表
  branchBankList: [],

  // 表单验证规则
  formRules: {
    settAccountType: [ruleGenerator.requiredSelect('账户类型')],
    settAccountName: [ruleGenerator.requiredInput('结算账户名')],
    settAccountNo: [ruleGenerator.requiredInput('结算银行卡号')],
    authCert: [ruleGenerator.requiredUpload('非法人授权书')],
    settAccountIdcard1Img: [ruleGenerator.requiredUpload('结算人身份证人像照')],
    settAccountIdcard2Img: [ruleGenerator.requiredUpload('结算人身份证国徽照')],
    stlName: [ruleGenerator.requiredInput('结算人姓名')],
    settAccountIdcardNo: [ruleGenerator.requiredInput('结算人身份证号')],
    settAccountIdcardEffectBegin: [ruleGenerator.requiredInput('身份证开始日期')],
    settAccountIdcardEffectEnd: [ruleGenerator.requiredInput('身份证结束日期')],
    headBankNo: [ruleGenerator.requiredSelect('开户行')],
    settAccountBankBranchAreaCode: [ruleGenerator.requiredSelect('开户支行省市区', 'array')],
    openBankMsg: [ruleGenerator.requiredSelect('支行名称')],
    settAccountLicenseImg: [ruleGenerator.requiredUpload('结算人银行卡正面')]
  }
})

// 判断是否为对公账户
const isPublicAccount = () => {
  return vdata.settleInfo.settAccountType === 'B'
}

// 判断是否为对私账户
const isPrivateAccount = () => {
  return vdata.settleInfo.settAccountType === 'C' || vdata.settleInfo.settAccountType === 'C2'
}

// 判断是否为对私非法人账户
const isSettlerDifferentFromLegal = () => {
  return vdata.settleInfo.settAccountType === 'C2'
}


// 获取支行列表
function getTerBranchBankList() {
  vdata.settleInfo.openBankMsg = ''
  vdata.branchBankList = []

  const settAccountBankBranchAreaCode = vdata.settleInfo.settAccountBankBranchAreaCode
  const headBankNo = vdata.settleInfo.headBankNo

  if (settAccountBankBranchAreaCode && settAccountBankBranchAreaCode.length > 1 && headBankNo) {
    $terpayGetBankList(vdata.ifCode, {
      mchNo: vdata.mchNo,
      cityCode: settAccountBankBranchAreaCode[1],
      bankCode: headBankNo
    }).then((res: any) => {
      if (res && res.records && res.records.length) {
        res.records.forEach((element: any) => {
          vdata.branchBankList.push({
            label: element.bankName,
            value: element.bankCode // 这里是联行号
          })
        })
      } else {
        $infoBox.message.warn('该省市下未找到对应支行信息')
      }
    }).catch(() => {
      $infoBox.message.error('获取支行信息失败')
    })
  }
}

// 提交新结算卡
function submitNewCard() {
  formRef.value.validate().then(() => {
    vdata.submitLoading = true

    // 组装基础数据
    const params: any = {
      settAccountName: vdata.settleInfo.settAccountName,
      settAccountNo: vdata.settleInfo.settAccountNo,
      
    }

    // 组装渠道扩展信息
    const channelExtInfo: any = {
      settAccountType: vdata.settleInfo.settAccountType, // 添加账户类型
      isDefault: vdata.settleInfo.isDefault // 添加默认账户标识
    }

    // 如果是对公账户，添加省市区代码
    if (isPublicAccount()) {
      params.settAccountBankBranchCode = vdata.settleInfo.openBankMsg // 联行号
    }

    // 如果是对私账户，添加附件信息
    if (isPrivateAccount()) {
      channelExtInfo.settAccountLicenseImg = vdata.settleInfo.settAccountLicenseImg

      // 对私非法人需要额外信息
      if (isSettlerDifferentFromLegal()) {
        channelExtInfo.authCert = vdata.settleInfo.authCert
        channelExtInfo.settAccountIdcard1Img = vdata.settleInfo.settAccountIdcard1Img
        channelExtInfo.settAccountIdcard2Img = vdata.settleInfo.settAccountIdcard2Img
        channelExtInfo.stlName = vdata.settleInfo.stlName
        channelExtInfo.settAccountIdcardNo = vdata.settleInfo.settAccountIdcardNo
        channelExtInfo.settAccountIdcardEffectBegin = vdata.settleInfo.settAccountIdcardEffectBegin
        channelExtInfo.settAccountIdcardEffectEnd = vdata.settleInfo.settAccountIdcardEffectEnd
      }
    }

    // 如果有渠道扩展信息，转换为JSON字符串
    if (Object.keys(channelExtInfo).length > 0) {
      params.channelExtInfo = JSON.stringify(channelExtInfo)
    }

    // 调用后端接口
    $divisionReceiverSettleUpdate(vdata.recordId, params).then(() => {
      $infoBox.message.success('提交成功')
      // 清空表单
      formRef.value.resetFields()
    }).catch((err: any) => {
      $infoBox.message.error(err.message || '提交失败')
    }).finally(() => {
      vdata.submitLoading = false
    })
  })
}


// 显示弹窗
function show(recordId: any, receiverInfo: any) {
  const baseReceiverInfo = receiverInfo.saveObject || {}
  vdata.recordId = recordId
  vdata.mchNo = baseReceiverInfo.mchNo
  vdata.ifCode = baseReceiverInfo.ifCode
  vdata.isShow = true

  // 重置数据
  vdata.settleInfo = receiverInfo.settleInfo || {}
  vdata.branchBankList = []

  // 如果有表单引用，重置表单
  if (formRef.value) {
    formRef.value.resetFields()
  }

  // 从父组件传递的数据中进行回显
  if (receiverInfo && receiverInfo.settleInfo) {
    const extInfo = receiverInfo.settleInfo
    // 回显基础字段
    vdata.settleInfo.settAccountType = extInfo.settAccountType || ''
    vdata.settleInfo.settAccountName = extInfo.settAccountName || ''
    vdata.settleInfo.settAccountNo = extInfo.settAccountNo || ''
    vdata.settleInfo.isDefault = extInfo.isDefault || '1'
    
    if (extInfo.merchantType && extInfo.merchantType == 1) {
      vdata.settleInfo.settAccountType = 'C'
    }
    // 根据账户类型回显对应字段
    if (extInfo.settAccountType === 'B') {
      // 对公账户
      vdata.settleInfo.headBankNo = extInfo.headBankNo || ''
      vdata.settleInfo.settAccountBankBranchAreaCode = extInfo.settAccountBankBranchAreaCode || []
      vdata.settleInfo.openBankMsg = extInfo.openBankMsg || ''

      // 重新获取支行列表（如果有选择总行和城市）
      if (vdata.settleInfo.headBankNo && vdata.settleInfo.settAccountBankBranchAreaCode.length >= 2) {
        getTerBranchBankList()
      }
    } else if (extInfo.settAccountType === 'C' || extInfo.settAccountType === 'C2') {
      // 对私账户
      vdata.settleInfo.settAccountLicenseImg = extInfo.settAccountLicenseImg || ''

      if (extInfo.settAccountType === 'C2') {
        // 对私非法人
        vdata.settleInfo.authCert = extInfo.authCert || ''
        vdata.settleInfo.settAccountIdcard1Img = extInfo.settAccountIdcard1Img || ''
        vdata.settleInfo.settAccountIdcard2Img = extInfo.settAccountIdcard2Img || ''
        vdata.settleInfo.stlName = extInfo.stlName || ''
        vdata.settleInfo.settAccountIdcardNo = extInfo.settAccountIdcardNo || ''
        vdata.settleInfo.settAccountIdcardEffectBegin = extInfo.settAccountIdcardEffectBegin || ''
        vdata.settleInfo.settAccountIdcardEffectEnd = extInfo.settAccountIdcardEffectEnd || ''
      }
    }
  }
}

// 识别银行卡信息 
function ocrScanBySettAccountBankCardFunc(orcObject){
  if(orcObject){
     if(orcObject.settAccountNo){
      vdata.settleInfo.settAccountNo = orcObject.settAccountNo
    }
  }
}
defineExpose({ show })
</script>

<style lang="less" scoped>
.jeepay-tip-text {
  font-size: 12px;
  color: #999;
  margin-left: 8px;
}

.drawer-btn-center {
  text-align: center;
  padding: 16px;
  border-top: 1px solid #e8e8e8;
  margin-top: 16px;
}
</style>
