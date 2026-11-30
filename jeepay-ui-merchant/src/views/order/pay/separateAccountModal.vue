<!-- 模板 -->
<template>
  <a-drawer 
    v-model:visible="vdata.visible"
    title="分账信息"
    width="80%"
    :maskClosable="false"
  >
    <div style="display: flex; gap: 20px; margin-bottom: 20px">
      <a-alert message="本页的分账信息，仅为理想下的预期分账结果，请以实际分账结果为准" type="warning" /> 
      <a-alert message="背景为红色的记录，预期分账将会失败，不会创建分账记录" type="error" /> 
    </div>

    <a-table
      :pagination="false"
      :columns="tableColumns"
      :data-source="vdata.listInfo" 
      :scroll="{ x: 'max-content' }"
      :row-class-name="(_record) => (_record.isFailRecord ? 'jee-table-red' : null)"
    >
      <template #headerCell="{ column }">
        <template v-if="column.dataIndex === 'divisionProfit'">
          {{ column.title }} 
          
          <a-tooltip placement="top">
            <template #title>
              <div>绿色状态的比例，由固定金额计算后得出</div>
              <div>蓝色状态的比例，代表原始的分账比例</div>
            </template>
            <question-circle-outlined />
          </a-tooltip>
        </template>
      </template>

      <template #bodyCell="{ column, text }">
        <template v-if="column.dataIndex === 'divisionProfit'">
          <a-tag v-if="column.divisionType === 'FIX'" color="green">{{ (text * 100).toFixed(2) + '%' }}</a-tag>
          <a-tag v-else color="blue">{{ (text * 100).toFixed(2) + '%' }}</a-tag>
        </template>
      </template>

      <template #summary>
        <a-table-summary fixed>
          <a-table-summary-row>
            <a-table-summary-cell :index="0"><b>小计</b></a-table-summary-cell>
            <a-table-summary-cell :index="1">{{ (vdata.totalOrderAmount / 100).toFixed(2) }}</a-table-summary-cell>
            <a-table-summary-cell :index="1">{{ (vdata.totalBaseAmount / 100).toFixed(2) }}</a-table-summary-cell>
            <a-table-summary-cell :index="1">-</a-table-summary-cell>
            <a-table-summary-cell :index="1">-</a-table-summary-cell>
            <a-table-summary-cell :index="1">-</a-table-summary-cell>
            <a-table-summary-cell :index="1">-</a-table-summary-cell>
            <a-table-summary-cell :index="1">{{ (vdata.totalAmount / 100).toFixed(2) }}</a-table-summary-cell>
          </a-table-summary-row>
        </a-table-summary>
      </template>
    </a-table>

    <template #footer>
      <a-button key="submit" type="primary" :loading="vdata.loading" @click="handleOk">确定分账</a-button>
      <a-button key="back" style="margin-left: 10px" @click="handleCancel">取消</a-button>
    </template>
  </a-drawer>
</template>

<script setup lang='ts'>
import { reactive, ref, onMounted, getCurrentInstance } from 'vue'
import { req, $recordPreview, $recordsExec } from '@/api/manage'
const { $infoBox } = getCurrentInstance()!.appContext.config.globalProperties

const emit = defineEmits(['close'])

const vdata: any = reactive({
  visible: false,

  listInfo: [],
  totalAmount: '', // 分账金额小计
  totalBaseAmount: '',
  totalOrderAmount: '', 

  loading: false,

  orderIds: [],
  templateReceiverRelas: '',
  channelMchNo: '',
  remark: '',
  autoFinish: ''
})

const tableColumns = ref([
  { dataIndex: 'payOrderId', title: '支付订单号', key: 'payOrderId' },
  { dataIndex: 'payOrderAmount', title: '订单金额(元)', key: 'payOrderAmount', 
    customRender: function(info) {
      return (info.text / 100).toFixed(2)
    }
  },
  { dataIndex: 'payOrderDivisionAmount', title: '分账基数(元)', key: 'payOrderDivisionAmount',
    customRender: function(info) {
      return (info.text / 100).toFixed(2)
    }
  },
  { dataIndex: 'receiverId', title: '分账接收方编号', key: 'receiverId' },
  { dataIndex: 'accNo', title: '分账接收方账号', key: 'accNo' },
  { dataIndex: 'accName', title: '分账接收方姓名', key: 'accName' },
  { dataIndex: 'divisionProfit', title: '分账比例', key: 'divisionProfit' },
  { dataIndex: 'calDivisionAmount', title: '预期分账金额(元)', key: 'calDivisionAmount',
    customRender: function(info) {
      return (info.text / 100).toFixed(2)
    }
  },
])

// 确定分账
const handleOk = () => {

  vdata.loading = true

  $recordsExec({ 
    payOrderIds: vdata.orderIds,
    receivers: vdata.templateReceiverRelas,
    channelMchNo: vdata.channelMchNo,
    remark: vdata.remark,
    autoFinish: vdata.autoFinish
  }).then(res => {
    
    $infoBox.message.success('操作成功，请前往分账记录中查看结果')

    // 通知父组件关闭
    emit('close')

    vdata.visible = false
  }).finally(() => vdata.loading = false)

}

// 取消
const handleCancel = () => { vdata.visible = false }

const show = (orderIds, templateReceiverRelas, channelMchNo, remark, autoFinish) => {

  vdata.orderIds = orderIds
  vdata.templateReceiverRelas = templateReceiverRelas
  vdata.channelMchNo = channelMchNo
  vdata.remark = remark
  vdata.autoFinish = autoFinish

  $recordPreview({ payOrderIds: vdata.orderIds, receivers: vdata.templateReceiverRelas, channelMchNo: vdata.channelMchNo }).then(res => {

    vdata.listInfo = res.records

    // 以下是三个金额的小计
    vdata.totalAmount = res.totalAmount || 0
    vdata.totalOrderAmount = res.totalOrderAmount || 0
    vdata.totalBaseAmount = res.totalBaseAmount || 0

    vdata.visible = true
  })

}

defineExpose({ show })

</script>
<style scoped lang='less'>


.wrapClassName :deep(.ant-modal) {
  background-color: red;
}

</style>


<style lang="less">

.jee-table-red {
  .ant-table-cell {
    background-color: #fff2f0 !important;
  }
}

</style>