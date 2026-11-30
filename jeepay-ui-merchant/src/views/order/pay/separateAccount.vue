<!-- 模板 -->
<template>
  <a-drawer
    v-model:visible="vdata.visible"
    class="custom-class"
    title="订单分账"
    placement="right"
    :width="$mobile() ? '80%' : '47%'"
    :maskClosable="false"
  >
    <p class="title" style="margin-top: 0">订单信息</p>
    <a-descriptions :column="$mobile() ? 1 : 2">
      <a-descriptions-item label="订单总笔数">{{ vdata.infoList.length }}</a-descriptions-item>
      <a-descriptions-item label="订单总金额">{{ (vdata.allAmount / 100).toFixed(2) }} 元</a-descriptions-item>
      <a-descriptions-item label="支付渠道">{{ vdata.infoList[0].ifName }}</a-descriptions-item>

      <a-descriptions-item label="渠道商户号">{{ vdata.infoList[0].channelMchNo }}</a-descriptions-item>
      <a-descriptions-item label="来源商户号">{{ vdata.infoList[0].mchNo }} </a-descriptions-item>

      <!-- 单笔订单存在以下信息 -->
      <template v-if="vdata.infoList.length === 1">
        <a-descriptions-item label="订单号">{{ vdata.infoList[0].payOrderId }}</a-descriptions-item>
        <a-descriptions-item label="渠道订单号">{{ vdata.infoList[0].channelOrderNo }} </a-descriptions-item>
      </template>
    </a-descriptions>

    <p v-if="vdata.infoList.length === 1" class="title">分账参考值</p>

    <a-descriptions v-if="vdata.infoList.length === 1" :column="$mobile() ? 1 : 2">
      <a-descriptions-item label="订单剩余金额">
        <div class="descriptions-content">
          {{ (vdata.residue.remainAmount / 100).toFixed(2) }}
          <a-tooltip placement="top">
            <template #title>
              <span>订单实际入账金额 - 已分出金额后的剩余金额，不代表剩余可分出金额。</span>
            </template>
            <question-circle-outlined style="margin-left: 8px" />
          </a-tooltip>
        </div>
      </a-descriptions-item>

      <a-descriptions-item label="已分出笔数">
        <div class="descriptions-content">
          {{ vdata.residue.divisionCount }}
          <a-tooltip placement="top">
            <template #title>
              <span>该笔订单已分账成功的分账笔数。</span>
            </template>
            <question-circle-outlined style="margin-left: 8px" />
          </a-tooltip>
        </div>
      </a-descriptions-item>

      <a-descriptions-item label="已分出金额">
        <div class="descriptions-content">
          {{ (vdata.residue.divisionAmount / 100).toFixed(2) }}
          <a-tooltip placement="top">
            <template #title>
              <span>该笔订单已分账成功的金额。</span>
            </template>
            <question-circle-outlined style="margin-left: 8px" />
          </a-tooltip>
        </div>
      </a-descriptions-item>

      <a-descriptions-item label="已分出比例">
        <div class="descriptions-content">
          {{ vdata.residue.divisionProfit + '%' }}
          <a-tooltip placement="top">
            <template #title>
              <span>已分出金额占订单入账(订单)金额的比例。</span>
            </template>
            <question-circle-outlined style="margin-left: 8px" />
          </a-tooltip>
        </div>
      </a-descriptions-item>
    </a-descriptions>

    <p class="title">分账模板</p>
    <a-form
      ref="formRef"
      :model="vdata.saveObject"
      name="basic"
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 12 }"
      autocomplete="off"
      labelAlign="left"
      :rules="vdata.rules"
    >
      <a-form-item label="请选择分账模板" name="templateId">
        <div v-if="!vdata.saveObject.templateId" class="template" @click="selectDivisionTemplateFunc">
          <img src="@/assets/svg/channel/channel-search.svg" alt="">
          请选择分账模板
        </div>

        <div v-else class="modeId-box">
          <div class="modeId">
            <div class="left">{{ vdata.selectedTempplateName }}</div>
            <div>{{ vdata.saveObject.templateId }}</div>
          </div>
          <a-button type="link" style="padding: 0px 20px" @click="selectDivisionTemplateFunc">重新选择</a-button>
        </div>
      </a-form-item>
    </a-form>

    <p class="title">分账接收方配置</p>
    <template v-if="vdata.saveObject.templateId">
      <a-table 
        :dataSource="vdata.templateReceiverRelas" 
        :columns="receiverColumns"
        :pagination="false"
        :locale="{ emptyText: '无分账接收方' }"
        :scroll="{ x: 'max-content' }"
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
              style="width: 150px"
              :precision="2"
              :min="0"
              :max="record.divisionType == 'FIX' ? 99999999 : 100"
            >
              <template #addonAfter>
                {{ record.divisionType == 'FIX' ? '元' : '%' }}
              </template>
            </a-input-number>
          </template>

          <template v-else-if="column.key === 'operation'">
            <a-button type="link" danger @click="delReceiverFunc(index)">删除</a-button>
          </template>
        </template>
      </a-table>
      
      <div class="add-person">
        <div style="color: #0062ff" @click="selectDivisionReceiver"><plus-outlined />&nbsp;添加分账接收方</div>
      </div>
    </template>

    <p class="title">其他信息</p>

    <a-form
      name="basic1"
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 12 }"
      autocomplete="off"
      labelAlign="left"
    >
      <a-form-item label="分账结束后自动完结">
        <div style="display: flex; align-items: center; gap: 10px; margin-top: 5px">
          <a-switch 
            :checked="vdata.autoFinish == 1"
            @change="(e) => vdata.autoFinish = e ? 1 : 0 "
          /> 
          <span>自动完结</span>
        </div>
        <p style="color: rgba(0, 0, 0, 0.50); margin: 15px 0 0 0;">若启用自动完结，当分账结束后，若订单关联的所有分账记录均分账成功时，将自动完结分账。</p>
      </a-form-item>

      <a-form-item label="分账备注">
        <a-textarea
          v-model:value="vdata.remark"
          placeholder="备注" 
          :rows="2"
          :maxlength="72"
          show-count
          style="border-radius: 5px;"
        />
      </a-form-item>
    </a-form>
    
    <!-- 撑高度 -->
    <template #footer>
      <a-button class="btn-item" type="primary" :loading="vdata.loading" @click="separateAccountHandle">下一步</a-button>
      <a-button class="btn-item" style="margin-left: 20px" @click="vdata.visible = false">取消</a-button>
    </template>
  </a-drawer>

  <!-- 分账模板列表 -->
  <JeepayModelSelectDivisionTemplate ref="divisionTemplateRef" @selectFinishFunc="selectDivisionTemplateFinshFunc" />

  <!-- 选择分账接收人 -->
  <JeepayModelSelectDivisionReceiver ref="divisionReceiverRef" @selectFinishFunc="selectDivisionReceiverFunc" />

  <!-- 分账信息 -->
  <separateAccountModal
    ref="separateAccountModalRef"
    @close="() => {
      vdata.visible = false
      emit('clearSelect')
    }"
  />
</template>

<script setup lang='ts'>
import { reactive, ref, getCurrentInstance, toRaw } from 'vue'
import { API_URL_DIVISION_TEMPLATE, req, $recordsStats } from '@/api/manage'
import separateAccountModal from './separateAccountModal.vue' // 分账信息弹窗
import { deepClone } from '@/utils/util'

const { $infoBox, $mobile } = getCurrentInstance()!.appContext.config.globalProperties
const divisionTemplateRef = ref()
const formRef = ref()
const divisionReceiverRef = ref()
const separateAccountModalRef = ref()

// clearSelect 批量分账完成之后，通知父组件清除选中的表格
const emit = defineEmits(['clearSelect'])

const vdata: any = reactive({
  visible: false,

  infoList: [], // 所有订单信息
  allAmount: 0, // 订单全部金额

  loading: false, // 按钮loading

  saveObject: { 
    templateId: '',
    ifCode: ''
  },
  rules: {
    templateId: [{ required: true, message: '请选择分账模板' }],
  },

  selectedTempplateName: '', // 分账模版名字
  mchNo: '',

  templateReceiverRelas: [], // 接收方数组

  remark: '', // 备注
  autoFinish: true, // 完结

  // 剩余金额等四个字段
  residue: {}
})

const receiverColumns = reactive([
  { key: 'receiverId', title: '接收方编号', dataIndex: 'receiverId' },
  { key: 'accName', title: '账户名称', dataIndex: 'accName' },
  { key: 'accNo', title: '分账接收方账号', dataIndex: 'accNo'  },
  { key: 'state', title: '状态', dataIndex: 'state'  },
  { key: 'divisionType', title: '分账方式', dataIndex: 'divisionType', width: 150 },
  { key: 'divisionProfit', title: '分账金额、比例', dataIndex: 'divisionProfit', width: 150 },
  { key: 'operation', title: '操作', dataIndex: 'operation', fixed: 'right' }
])

// 打开选择分账模板弹层
function selectDivisionTemplateFunc() {
  divisionTemplateRef.value.show(vdata.saveObject.templateId, vdata.mchNo, vdata.saveObject.ifCode, vdata.infoList[0].channelMchNo)
}
// 分账模板选择完成事件
const selectDivisionTemplateFinshFunc = (res) => {

  vdata.saveObject.templateId = res.templateId

  getAutoConfigInfo()
}

// 查询 自动分账信息
const getAutoConfigInfo = () => {
  req.getById(API_URL_DIVISION_TEMPLATE, vdata.saveObject.templateId).then(res => {

    vdata.templateReceiverRelas = JSON.parse(res.templateReceiverRelas) // 分账接收方数组

    vdata.selectedTempplateName = res.templateName
  })
}

// 删除接收方
function delReceiverFunc(index) {
  vdata.templateReceiverRelas.splice(index, 1)
}

// 打开选择接受方弹层
function selectDivisionReceiver() {
  divisionReceiverRef.value.show(vdata.mchNo, vdata.saveObject.ifCode, vdata.templateReceiverRelas, 'order')
}

// 接收方选择完成事件
function selectDivisionReceiverFunc(selectedRows) {
  if (!selectedRows || selectedRows.length <= 0) {
    return
  }

  vdata.templateReceiverRelas = []

  selectedRows.forEach(item => {
    if (!vdata.templateReceiverRelas.find(r => r.receiverId == item.receiverId)) {
      item.divisionProfit = (item.divisionProfit * 100).toFixed(2)
      vdata.templateReceiverRelas.push(Object.assign({ divisionType: 'RATE' }, item))
    }
  })
}

// 提交
const separateAccountHandle = () => {
  formRef.value.validate().then(() => {

    // 至少需要一个分账接收人
    if (vdata.templateReceiverRelas.length === 0) {
      return $infoBox.message.error('请配置一个分账接收方账户')
    } 

    // 订单号数组
    const orderIds = vdata.infoList.map(item => item.payOrderId)
    
    // 渠道接收方，前置判断，比例：需要除100 字段用divisionProfit   固定金额需要乘100 字段用divisionAmount
    const templateReceiverRelasCopy:any = deepClone(toRaw(vdata.templateReceiverRelas))

    templateReceiverRelasCopy.forEach(item => {
      // FIX 固定金额
      if (item.divisionType == 'FIX') {
        item.divisionAmount = (item.divisionProfit * 100).toFixed(0)
        delete item.divisionProfit
      } else if (item.divisionType == 'RATE') {
        // RATE 比例
        item.divisionProfit = (item.divisionProfit / 100).toFixed(2)
      }
    })

    // 渠道接收方列表 转JSON
    const templateReceiverRelas = JSON.stringify(templateReceiverRelasCopy)

    // 渠道商户号
    const channelMchNo = vdata.infoList[0].channelMchNo

    // 参数：订单号数组 接收方数组 渠道商户号 备注 完结
    separateAccountModalRef.value.show(orderIds, templateReceiverRelas, channelMchNo, vdata.remark, vdata.autoFinish)
  })
}

// 抽屉开关
const show = (infoList) => {
  vdata.infoList = infoList
  vdata.allAmount = 0

  vdata.saveObject.ifCode = infoList[0].ifCode
  vdata.mchNo = infoList[0].mchNo

  // 获取总金额，用于展示
  infoList.forEach(item => {
    if (item.amount) {
      vdata.allAmount += item.amount
    }
  })

  // 重置以下信息
  vdata.selectedTempplateName = '', // 分账模版名字
  vdata.saveObject.templateId = '' // 分账模版ID
  vdata.remark = '', // 备注
  vdata.autoFinish = 1 // 完结
  vdata.templateReceiverRelas = [] // 分账接收方数组
 
  vdata.visible = true

  
  // 查询 订单剩余金额等四个字段
  if (infoList.length === 1) {
    $recordsStats({ payOrderId: infoList[0].payOrderId }).then(res => {
      const { remainAmount = 0, divisionCount = 0, divisionAmount = 0, divisionProfit = 0 } = res
      /**
       * 订单剩余金额：remainAmount
        已分出笔数：divisionCount
        已分出金额：divisionAmount
        已分出比例：divisionProfit
      */
      console.log(res, 123)
      vdata.residue = { remainAmount, divisionCount, divisionAmount, divisionProfit }
    })
  }
  
}

defineExpose({ show })

</script>
<style scoped lang='less'>

.title {
  color: #000;
  font-weight: 600;
  margin-bottom: 20px;
  margin-top: 45px;
}

.template {
  width: 200px;
  height: 40px;

  box-sizing: border-box;
  padding: 0px 16px;
  background: #FFFFFF;
  border: 1px dashed #D4D6D9;
  border-radius: 8px;

  display: flex;
  align-items: center;
  justify-content: space-evenly;

  img {
    width: 16px;
    height: 16px;
  }

  &:hover {
    cursor: pointer;
  }
}

.add-person {
  display: flex;
  justify-content: center;
  align-items: center;

  div {
    display: flex;
    justify-content: center;
    align-items: center;

    width: 300px;
    height: 40px;
 
    background: rgba(0, 98, 255, 0.05);
    border-radius: 8px;

    &:hover {
      cursor: pointer;
    }
  }
}

.btns {
  background-color: #FFFFFF;
  width: 100%;
  position: absolute;
  left: 0;
  bottom: 0;

  height: 80px;
  box-sizing: border-box;

  display: flex;
  align-items: center;

  border-top: 1px solid #f1f3f5;

  .btn-item {
    width: 120px;
    margin-left: 24px;
  }
}

// 分账模版ID
.modeId-box {
  display: flex;
  align-items: center;

  .modeId {
    display: flex;
    justify-content: center;
    align-items: center;

    background-color: #f2f2f2;
    width: auto;
    height: 32px;
    line-height: 32px;
    border-radius: 8px;

    div {
      padding: 0 12px;
    }
    .left {
      border-right: 1px solid #dfdfdf;
    }
  }
}

.descriptions-content {
  display: flex;
  align-items: center;
}

</style>