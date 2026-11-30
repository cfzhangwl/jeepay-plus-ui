<!-- 模板 -->
<template>
  <a-drawer
    v-model:visible="vdata.visible"
    class="custom-class"
    title="余额分账"
    placement="right"
    :width="$mobile() ? '80%' : '55%'"
    :maskClosable="false"
  >
    <p class="title" style="margin: 10px 0 0 0;" />

    <a-descriptions :title="'最大可分账金额：'+ vdata.allAmount +'元'" :column="$mobile() ? 1 : 2">
      <a-descriptions-item label="商户">{{ vdata.saveObject.mchNo }}（{{ vdata.saveObject.mchName }}）</a-descriptions-item>
      <a-descriptions-item label="应用">{{ vdata.saveObject.appId }}（{{ vdata.saveObject.appName }}）</a-descriptions-item>
      <a-descriptions-item label="支付接口">{{ vdata.saveObject.ifCode }}（{{ vdata.saveObject.ifName }}）</a-descriptions-item>
      <a-descriptions-item label="渠道商户号">{{ vdata.saveObject.channelMchId }}</a-descriptions-item>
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
    <a-table 
      :dataSource="vdata.templateReceiverRelas" 
      :columns="receiverColumns"
      :pagination="false"
      :locale="{ emptyText: '无分账接收方' }"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key == 'state'">
          <div v-if="record.state == 0"><a-badge status="error" text="暂停分账" /></div>
          <div v-else-if="record.state == 1"><a-badge status="processing" text="正常分账" /></div>
          <div v-else><a-badge status="warning" text="未知" /></div>
        </template>
        <template v-else-if="column.key === 'divisionAmount'">
          <a-input-number
            v-model:value="record.divisionAmount"
            style="width: 150px"
            :precision="2"
            :min="0"
          >
            <template #addonAfter>元</template>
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

    <p class="title">其他信息</p>

    <a-form
      name="basic1"
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 12 }"
      autocomplete="off"
      labelAlign="left"
    >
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
  <BalanceDivisionPreview
    ref="balanceDivisionPreviewRef"
    @close="() => {
      vdata.visible = false
      emit('clearSelect')
    }"
  />
</template>

<script setup lang='ts'>
import { reactive, ref, getCurrentInstance, toRaw } from 'vue'
import { API_URL_DIVISION_ACCOUNT, API_URL_DIVISION_TEMPLATE, req, $recordsStats } from '@/api/manage'
import BalanceDivisionPreview from './BalanceDivisionPreview.vue' // 分账信息弹窗
import { deepClone } from '@/utils/util'

const { $infoBox, $mobile } = getCurrentInstance()!.appContext.config.globalProperties
const divisionTemplateRef = ref()
const formRef = ref()
const divisionReceiverRef = ref()
const balanceDivisionPreviewRef = ref()

// clearSelect 批量分账完成之后，通知父组件清除选中的表格
const emit = defineEmits(['clearSelect'])

const vdata: any = reactive({
  visible: false,

  infoList: [], // 所有订单信息
  allAmount: 0, // 订单全部金额

  loading: false, // 按钮loading

  saveObject: { 
    templateId: '',
    ifCode: '',
    channelMchNo: ''
  },

  selectedTempplateName: '', // 分账模版名字
  templateReceiverRelas: [], // 接收方数组
  remark: '', // 备注
})

const receiverColumns = reactive([
  { key: 'receiverId', title: '接收方编号', dataIndex: 'receiverId' },
  { key: 'accName', title: '账户名称', dataIndex: 'accName' },
  { key: 'accNo', title: '分账接收方账号', dataIndex: 'accNo'  },
  { key: 'state', title: '状态', dataIndex: 'state'  },
  { key: 'divisionAmount', title: '分账金额', dataIndex: 'divisionAmount', width: 150 },
  { key: 'operation', title: '操作', dataIndex: 'operation', fixed: 'right' }
])

// 打开选择分账模板弹层
function selectDivisionTemplateFunc() {
  if (vdata.templateReceiverRelas && vdata.templateReceiverRelas.length > 0) {
    $infoBox.confirmDanger('选择模板将会覆盖分账接收方？', '', () => {
      divisionTemplateRef.value.show(vdata.saveObject.templateId, vdata.saveObject.mchNo, vdata.saveObject.ifCode, vdata.saveObject.channelMchNo)
    })
  }else {
    divisionTemplateRef.value.show(vdata.saveObject.templateId, vdata.saveObject.mchNo, vdata.saveObject.ifCode, vdata.saveObject.channelMchNo)
  }
}
// 分账模板选择完成事件
const selectDivisionTemplateFinshFunc = (res) => {
  vdata.saveObject.templateId = res.templateId
  getAutoConfigInfo()
}

// 查询 自动分账信息
const getAutoConfigInfo = () => {
  req.getById(API_URL_DIVISION_TEMPLATE, vdata.saveObject.templateId).then(res => {

    vdata.selectedTempplateName = res.templateName
    vdata.templateReceiverRelas = JSON.parse(res.templateReceiverRelas) // 分账接收方数组

    vdata.templateReceiverRelas.forEach(item => {
      item.divisionProfit = undefined
      item.divisionAmount = 0
    })
  })
}

// 删除接收方
function delReceiverFunc(index) {
  vdata.templateReceiverRelas.splice(index, 1)
}

// 打开选择接受方弹层
function selectDivisionReceiver() {
  divisionReceiverRef.value.show(vdata.saveObject.mchNo, vdata.saveObject.ifCode, 
  (!vdata.templateReceiverRelas || vdata.templateReceiverRelas.length <= 0) ? [{ channelMchNo: vdata.saveObject.channelMchId }] : vdata.templateReceiverRelas, 'balance')
}

// 接收方选择完成事件
function selectDivisionReceiverFunc(selectedRows) {
  if (!selectedRows || selectedRows.length <= 0) {
    return
  }

  vdata.templateReceiverRelas = []

  selectedRows.forEach(item => {
    if (!vdata.templateReceiverRelas.find(r => r.receiverId == item.receiverId)) {
      item.divisionProfit = undefined
      item.divisionAmount = 0
      vdata.templateReceiverRelas.push(Object.assign({ divisionType: 'FIX' }, item))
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

    // 渠道接收方，前置判断，比例：需要除100 字段用divisionProfit   固定金额需要乘100 字段用divisionAmount
    const templateReceiverRelasCopy:any = deepClone(toRaw(vdata.templateReceiverRelas))

    let totalAmount:number = 0
    templateReceiverRelasCopy.forEach(item => {
      item.divisionAmount = (item.divisionAmount * 100).toFixed(0)
      totalAmount += Number.parseInt(item.divisionAmount)
      delete item.divisionProfit
    })

    if (totalAmount > Number.parseInt((vdata.allAmount * 100).toFixed(0))) {
      return $infoBox.message.error('分账总金额超过最大可分账金额，请检查')
    }

    // 渠道接收方列表 转JSON
    const templateReceiverRelas = JSON.stringify(templateReceiverRelasCopy)

    // 参数：订单号数组 接收方数组 渠道商户号 备注
    balanceDivisionPreviewRef.value.show(templateReceiverRelas, vdata.saveObject.channelMchNo, vdata.remark, vdata.saveObject.ifCode, vdata.saveObject.appId)
  })
}

// 抽屉开关
const show = (ifCode, ifName, appId, appName, mchNo, mchName, channelMchId) => {
  req.list(API_URL_DIVISION_ACCOUNT, { ifCode, appId }).then((res) => { // 查询信息
    if (res && res.records && res.records.length > 0) {
      let record = res.records[0]
      vdata.allAmount = record.currentBalance ? (record.currentBalance/100).toFixed(2) : 0

      vdata.saveObject.channelMchNo = record.channelMchId
      vdata.saveObject.ifCode = ifCode
      vdata.saveObject.ifName = ifName
      vdata.saveObject.appId = appId
      vdata.saveObject.appName = appName
      vdata.saveObject.mchNo = mchNo
      vdata.saveObject.mchName = mchName
      vdata.saveObject.channelMchId = channelMchId
    } else {
      vdata.allAmount = 0
    }
    
    console.log(vdata.saveObject)

    // 重置以下信息
    vdata.selectedTempplateName = '', // 分账模版名字
    vdata.saveObject.templateId = '' // 分账模版ID
    vdata.remark = '', // 备注
    vdata.templateReceiverRelas = [] // 分账接收方数组
  
    vdata.visible = true
  })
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