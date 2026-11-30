<template>
  <a-drawer
    :visible="vdata.visible"
    :title=" vdata.isAdd ? '创建分账模板' : '修改分账模板'"
    :width="$mobile() ? '80%' : '60%'"
    :maskClosable="false"
    @close="onClose"
  >
    <a-form
      ref="infoFormModel"
      :model="vdata.saveObject"
      labelAlign="left"
      :colon="false"
      :label-col="{ span: 5, offset: 1 }"
      :wrapper-col="{ span: 12 }"
      :rules="vdata.rules"
      :validate-messages="validateMessages"
    >
      <a-divider orientation="left" orientationMargin="0" class="jeepay-divider">基础信息</a-divider>
      <a-form-item label="模板名称" name="templateName">
        <a-input v-model:value="vdata.saveObject.templateName" placeholder="请输入模板名称" />
      </a-form-item>
      <a-form-item label="所属商户" name="mchNo">
        <JeepaySearchInfoInput v-model:value="vdata.saveObject.mchNo" placeholder="请选择商户" :disabled="!vdata.isAdd" :onlyMchName="true" />
      </a-form-item>
      <a-form-item label="选择渠道" name="ifCode">
        <a-select v-model:value="vdata.saveObject.ifCode" placeholder="请选择渠道" :disabled="!vdata.saveObject.mchNo || !vdata.isAdd">
          <!-- <a-select-option value="">全部</a-select-option> -->
          <a-select-option v-for="item in vdata.ifCodeList" :key="item.ifCode" :value="item.ifCode">
            {{ item.ifName }}
          </a-select-option>
        </a-select>
      </a-form-item>

      <a-divider orientation="left" orientationMargin="0" class="jeepay-divider">自动分账配置</a-divider>
      <a-form-item label="自动分账规则" :name="['autoDivisionRules', 'useTemplateDivisionConfig']" :rules="[{ required: true }]" @change="ruleChange">
        <a-radio-group v-model:value="vdata.saveObject.autoDivisionRules.useTemplateDivisionConfig">
          <a-radio value="DEFAULT">使用商户默认规则</a-radio>
          <a-radio value="CUSTOM">自定义规则</a-radio>
        </a-radio-group>
      </a-form-item>

      <a-form-item label="最低订单金额" :name="['autoDivisionRules', 'amountLimit']" :rules="[{ required: true }]">
        <a-input-number
          v-model:value="vdata.saveObject.autoDivisionRules.amountLimit"
          style="width: 200px"
          :min="0.01"
          :step="0.01"
          :precision="2"
          addonAfter="元"
          placeholder="请输入"
          :disabled="vdata.saveObject.autoDivisionRules.useTemplateDivisionConfig == 'DEFAULT'"
        />
        <div style="color: rgba(0, 0, 0, 0.4);padding-top: 2px;">当订单金额 >= 此金额时，自动分账</div>
      </a-form-item>

      <a-form-item label="自动分账时间" :name="['autoDivisionRules', 'delayTime']" :rules="[{ required: true }]">
        订单支付成功： <a-select v-model:value="vdata.saveObject.autoDivisionRules.delayTime" style="width: 110px" placeholder="时间" :disabled="vdata.saveObject.autoDivisionRules.useTemplateDivisionConfig == 'DEFAULT'">
          <a-select-option :value=" (2 * 60) ">2分钟</a-select-option>
          <a-select-option :value=" (5 * 60) ">5分钟</a-select-option>
          <a-select-option :value=" (10 * 60) ">10分钟</a-select-option>
          <a-select-option :value=" (30 * 60) ">30分钟</a-select-option>
          <a-select-option :value=" (60 * 60) ">1小时</a-select-option>
          <a-select-option :value=" (2 * 60 * 60) ">2小时</a-select-option>
        </a-select> 后
    
        <div style="color: rgba(0, 0, 0, 0.4);padding-top: 2px;">当订单支付成功后，此时间后，开始分账</div>
      </a-form-item>
    </a-form>

    <a-divider orientation="left" orientationMargin="0" class="jeepay-divider">分账接收方配置</a-divider>
    <a-table 
      :dataSource="vdata.templateReceiverRelas" 
      :columns="receiverColumns"
      :pagination="false"
      :locale="{ emptyText: '无分账接收方' }"
      :scroll="{x: 'max-content'}"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'divisionType'">
          <a-select v-model:value="record.divisionType" style="width: 100%;">
            <a-select-option value="RATE">入账比例</a-select-option>
            <a-select-option value="FIX">固定金额</a-select-option>
          </a-select>
        </template>

        <template v-if="column.key == 'state'">
          <div v-if="record.state == 0"><a-badge status="error" text="暂停分账" /></div>
          <div v-else-if="record.state == 1"><a-badge status="processing" text="正常分账" /></div>
          <div v-else><a-badge status="warning" text="未知" /></div>
        </template>

        <template v-else-if="column.key === 'divisionProfit'">
          <a-input-number
            v-model:value="record.divisionProfit"
            :min="0.01"
            :max="record.divisionType == 'FIX' ? 100000 : 100"
            :step="0.01"
            :precision="2"
            :addonAfter="record.divisionType == 'FIX' ? '元' : '%'"
          />
        </template>

        <template v-else-if="column.key === 'operation'">
          <a-button type="link" style="color: red" @click="delReceiverFunc(index)">删除</a-button>
        </template>
      </template>

      <template #summary>
        <a-table-summary-row>
          <a-table-summary-cell :col-span="6" align="center">
            <div class="add-receiver-row">
              <div class="add-receiver-btn" @click="selectDivisionReceiver"><search-outlined />&nbsp;选择分账接收方</div>
            </div>
          </a-table-summary-cell>
        </a-table-summary-row>
      </template>
    </a-table>

    <div class="drawer-btn-center">
      <a-button :style="{ marginRight: '8px' }" @click="onClose"><close-outlined />取消</a-button>
      <a-button type="primary" :loading="vdata.btnLoading" @click="onSubmit"><check-outlined />保存</a-button>
    </div>
  </a-drawer>

  <JeepayModelSelectDivisionReceiver ref="divisionReceiverRef" @selectFinishFunc="selectDivisionReceiverFunc" />
</template>

<script setup lang="ts">
import { API_URL_DIVISION_TEMPLATE, req, API_URL_MCH_CONFIG } from '@/api/manage'
import {ref, reactive, watch,  onMounted, getCurrentInstance } from 'vue'

import { deepClone } from '@/utils/util'

// 获取全局函数
const { $infoBox, $mobile } = getCurrentInstance()!.appContext.config.globalProperties

const props = defineProps({
  callbackFunc: { type: Function, default: () => () => ({}) }
})
  
const emits = defineEmits(['save'])

const vdata : any =  reactive({
  isAdd: true, // 新增 or 修改
  visible: false, // 抽屉开关
  recordId: '', // 记录ID
  record: {}, // 列表信息
  
  divisionConfig: {} as any, // 商户默认分账配置

  saveObject: {}, // 数据对象
  templateReceiverRelas: [], // 分账接收方列表
  ifCodeList: [], // 渠道列表
  receiverBackFlag: false, // 选择分账接收方后回填的标志

  btnLoading:false,
  rules: {
    templateName: [{ required: true, message: '请输入模板名称', trigger: 'blur' }],
    mchNo: [{ required: true, message: '请选择商户', trigger: 'blur' }],
    ifCode: [{ required: true, message: '请选择渠道', trigger: 'blur' }],
  },
})

const validateMessages = {
  required: '${label}必填',
}

// 表单组件
const infoFormModel = ref()
const divisionReceiverRef = ref()

const receiverColumns = reactive([
  { key: 'receiverId', title: '分账接收方ID', dataIndex: 'receiverId', fixed: $mobile() ? false : 'left', },
  { key: 'accName', title: '分账接收方账户名称', dataIndex: 'accName' },
  { key: 'accNo', title: '分账接收方账号', dataIndex: 'accNo'  },
  { key: 'state', title: '状态', dataIndex: 'state'  },
  { key: 'divisionType', title: '分账方式', dataIndex: 'divisionType', width: 150 },
  { key: 'divisionProfit', title: '分账金额、比例', dataIndex: 'divisionProfit', width: 150 },
  { key: 'operation', title: '操作', dataIndex: 'operation', fixed: 'right' }
])

// 避免输入特殊字符
watch( () => vdata.saveObject.mchNo ,(newVal, oldVal)=>{
  if (newVal) {
    req.list(API_URL_DIVISION_TEMPLATE + '/channelList', { mchNo: vdata.saveObject.mchNo }).then(res => {
      vdata.ifCodeList = res
    })
  }
})

// 监听选择商户， 需要查询商户默认配置的信息
watch(() => vdata.saveObject.mchNo, (newVal) => {
  if (newVal) {
    // 页面输入或选择变更商户时，则清空选择的渠道；如果是分账接收方选择后的回填，不需要清空（因为数据回填时会直接初始化）
    if (!vdata.receiverBackFlag) {
      // 清空选择的渠道
      vdata.saveObject.ifCode = undefined
      // 清空配置的分账接收方
      vdata.templateReceiverRelas = []
    }
    // 重置回填标志
    vdata.receiverBackFlag = false
    // 查询商户默认分账配置
    getDefaultConfig(newVal)
  }
})

// 抽屉显示
const show = (record) => {
  vdata.isAdd = !record

  vdata.record = record

  // 数据清空
  vdata.receiverBackFlag = false
  vdata.templateReceiverRelas = []
  vdata.saveObject = {
    state: 1,
    autoDivisionRules: {}
  }
  
  if (infoFormModel.value !== undefined) {
    infoFormModel.value.resetFields()
  }

  if (vdata.saveObject.mchNo) {
    req.list(API_URL_DIVISION_TEMPLATE + '/channelList', { mchNo: vdata.saveObject.mchNo })
  }

  if (!vdata.isAdd) { // 修改信息 延迟展示弹层
    vdata.receiverBackFlag = true // 用于数据回显
    vdata.recordId = record.templateId
    // 拉取详情
    req.getById(API_URL_DIVISION_TEMPLATE, record.templateId).then(res => {
      vdata.saveObject = res
      vdata.saveObject.autoDivisionRules = JSON.parse(res.autoDivisionRules)
      vdata.templateReceiverRelas = JSON.parse(res.templateReceiverRelas)

      // 分转元
      vdata.saveObject.autoDivisionRules.amountLimit = (vdata.saveObject.autoDivisionRules.amountLimit / 100).toFixed(2)

    })

    getDefaultConfig(record.mchNo) // 查询商户默认分账配置

    vdata.visible = true
  } else {
    vdata.visible = true // 展示弹层信息
  }
}

// 查询商户默认分账配置
const getDefaultConfig = (mchNo) => {
  // 查询商户默认分账配置
  req.list(API_URL_MCH_CONFIG, {groupKey: 'divisionManage', mchNo: mchNo}).then(res => {
    if (res != null && res.length > 0) {

      const result = JSON.parse(res[0].configVal)

      // 分账金额
      vdata.divisionConfig.amountLimit = Number.parseFloat((result.autoDivisionRules.amountLimit / 100).toFixed(2))

      // 分账时间
      vdata.divisionConfig.delayTime = Number.parseInt(result.autoDivisionRules.delayTime)
    }
  })
}


// 切换自动分账规则
const ruleChange = (e) => {
  // DEFAULT-默认规则  CUSTOM-自定义
  if (e.target.value === 'DEFAULT') {
    vdata.saveObject.autoDivisionRules.amountLimit = vdata.divisionConfig.amountLimit
    vdata.saveObject.autoDivisionRules.delayTime = vdata.divisionConfig.delayTime
  }
}

// 表单提交
const onSubmit = () => {
  if (!vdata.templateReceiverRelas || vdata.templateReceiverRelas.length === 0) {
    return $infoBox.message.error('无可用的分账接收方')
  }

  vdata.saveObject.templateReceiverRelas = JSON.stringify(vdata.templateReceiverRelas)

  infoFormModel.value.validate().then(() => {

    vdata.btnLoading = true

    // 克隆一个saveObject     最低订单金额乘100转分   自动分账时间乘60转秒
    const saveObject: any = deepClone(vdata.saveObject)
    saveObject.autoDivisionRules.amountLimit = (saveObject.autoDivisionRules.amountLimit * 100).toFixed(0)

    let reqObject = Object.assign({}, saveObject) // 请求数据
  
    req.addOrUpdate(vdata.isAdd ? null : vdata.recordId, API_URL_DIVISION_TEMPLATE, reqObject).then(res => {
      vdata.visible = false
      props.callbackFunc() // 刷新列表

      emits('save')
    }).finally(() => {
      vdata.btnLoading = false
    })
  })
}
// 打开选择接受方弹层
function selectDivisionReceiver() {
  let mchNo = vdata.saveObject.mchNo
  let ifCode = vdata.saveObject.ifCode

  // if (vdata.templateReceiverRelas.length > 0) {
  //   mchNo = vdata.templateReceiverRelas[0].mchNo
  //   ifCode = vdata.templateReceiverRelas[0].ifCode
  // }

/*   if (!mchNo) {
    return $infoBox.message.error('请先选择商户')
  } */

  divisionReceiverRef.value.show(mchNo, ifCode, vdata.templateReceiverRelas, 'template')
}
// 接收方选择完成事件
function selectDivisionReceiverFunc(selectedRows) {
  if (!selectedRows || selectedRows.length <= 0) {
    return
  }
  // 标识渠道信息来自接收方选择后的回填
  vdata.receiverBackFlag = true
  vdata.templateReceiverRelas = []

  vdata.saveObject.mchNo = selectedRows[0].mchNo
  vdata.saveObject.ifCode = selectedRows[0].ifCode
  vdata.saveObject.channelMchNo = selectedRows[0].channelMchNo

  selectedRows.forEach(item => {
    if (!vdata.templateReceiverRelas.find(r => r.receiverId == item.receiverId)) {
      item.divisionProfit = (item.divisionProfit * 100).toFixed(2)
      vdata.templateReceiverRelas.push(Object.assign({ divisionType: 'RATE' }, item))
    }
  })
}
// 删除接收方
function delReceiverFunc(index) {
  vdata.templateReceiverRelas.splice(index, 1)
}

const onClose = () => {
  vdata.visible = false
}

defineExpose({ show })
</script>
<style lang="less">
.add-receiver-row {
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
}
.add-receiver-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  width: 300px;
  height: 40px;
  background: rgba(0, 98, 255, 0.05);
  border-radius: 8px;
  color: #0062FF;
  cursor: pointer;
}
.add-receiver-btn:hover {
  opacity: 0.7;
}
</style>
