<template>
  <a-drawer
    v-model:visible="vdata.isShow"
    title="结算账户查询"
    :width="$mobile() ? '80%' : '60%'"
    :maskClosable="true"
    @close="vdata.isShow = false"
  >
    <!-- 客户类型信息 -->
    <a-card title="客户信息" style="margin-bottom: 16px;">
      <a-descriptions bordered :column="2">
        <a-descriptions-item label="客户编号">
          {{ vdata.customerInfo.customerId || '-' }}
        </a-descriptions-item>
        <a-descriptions-item label="客户名称">
          {{ vdata.customerInfo.custName || '-' }}
        </a-descriptions-item>
        <a-descriptions-item label="客户类型">
          <a-tag v-if="vdata.customerInfo.customerType === '0'" color="blue">企业客户</a-tag>
          <a-tag v-else-if="vdata.customerInfo.customerType === '1'" color="green">个人客户</a-tag>
          <a-tag v-else color="default">未知</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="客户状态">
          <a-tag v-if="vdata.customerInfo.customerStatus === '0'" color="orange">未生效</a-tag>
          <a-tag v-else-if="vdata.customerInfo.customerStatus === '1'" color="green">合作中</a-tag>
          <a-tag v-else-if="vdata.customerInfo.customerStatus === '2'" color="red">合作终止</a-tag>
          <a-tag v-else color="default">未知</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="账户总数">
          已生效 {{ vdata.activeCards.length }} 张，审核中 {{ vdata.pendingCards.length }} 张
        </a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 银行卡信息列表 -->
    <a-card title="银行卡信息">
      <template #extra>
        <a-button @click="refreshBankCards" :loading="vdata.refreshLoading">
          <template #icon><ReloadOutlined /></template>
          刷新银行卡信息
        </a-button>
      </template>

      <!-- 已生效银行卡 -->
      <a-divider orientation="left">已生效银行卡（成功可用）</a-divider>
      <a-table
        :dataSource="vdata.activeCards"
        :columns="vdata.cardColumns"
        :loading="vdata.refreshLoading"
        :pagination="false"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'isDefault'">
            <a-tag v-if="record.isDefault === '1'" color="green">默认账户</a-tag>
            <a-tag v-else color="default">普通账户</a-tag>
          </template>
          <template v-if="column.key === 'bankName'">
            {{ record.bankName || '-' }}
          </template>
          <template v-if="column.key === 'cardNo'">
            <span style="font-family: monospace;">{{ record.cardNo }}</span>
          </template>
        </template>
      </a-table>

      <!-- 审核中银行卡 -->
      <a-divider orientation="left" style="margin-top: 24px;">审核中银行卡（待审核/审核中）</a-divider>
      <a-table
        :dataSource="vdata.pendingCards"
        :columns="vdata.pendingCardColumns"
        :loading="vdata.refreshLoading"
        :pagination="false"
        size="small"
        style="margin-top: 8px;"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'authStatus'">
            <a-tag v-if="record.authStatus === '0'" color="orange">待审核</a-tag>
            <a-tag v-else-if="record.authStatus === '1'" color="red">审核驳回</a-tag>
            <a-tag v-else color="blue">审核中</a-tag>
          </template>
          <template v-if="column.key === 'operationType'">
            <a-tag v-if="record.operationType === '0'" color="blue">新增</a-tag>
            <a-tag v-else-if="record.operationType === '1'" color="orange">修改</a-tag>
            <a-tag v-else-if="record.operationType === '2'" color="red">删除</a-tag>
            <a-tag v-else color="default">未知</a-tag>
          </template>
          <template v-if="column.key === 'cardNo'">
            <span style="font-family: monospace;">{{ record.cardNo }}</span>
          </template>
        </template>
      </a-table>

      <!-- 空状态提示 -->
      <a-empty
        v-if="!vdata.refreshLoading && vdata.activeCards.length === 0 && vdata.pendingCards.length === 0"
        description="暂无银行卡信息"
        style="margin: 40px 0;"
      />
    </a-card>

 
  </a-drawer>
</template>

<script setup lang="ts">
import { reactive, getCurrentInstance } from 'vue'
import { ReloadOutlined, CloseOutlined } from '@ant-design/icons-vue'
import { $divisionReceiverBankCardsInfoQuery } from '@/api/manage'

const { $infoBox, $mobile } = getCurrentInstance()!.appContext.config.globalProperties

const vdata: any = reactive({
  isShow: false,
  refreshLoading: false,
  recordId: null,

  // 客户信息
  customerInfo: {} as any,

  // 银行卡数据
  activeCards: [] as any,
  pendingCards: [] as any,

  // 表格列定义
  cardColumns: [
    { title: '银行卡号', dataIndex: 'cardNo', key: 'cardNo' },
    { title: '账户名', dataIndex: 'cardName', key: 'cardName' },
    { title: '账户类型', dataIndex: 'isDefault', key: 'isDefault' },
    { title: '开户行', dataIndex: 'bankNo', key: 'bankNo' },
    { title: '联行号', dataIndex: 'interbankNumber', key: 'interbankNumber' }
  ],

  pendingCardColumns: [
    { title: '银行卡号', dataIndex: 'cardNo', key: 'cardNo' },
    { title: '账户名', dataIndex: 'cardName', key: 'cardName' },
    { title: '开户行', dataIndex: 'bankNo', key: 'bankName' },
    { title: '审核状态', dataIndex: 'authStatus', key: 'authStatus' },
    { title: '操作类型', dataIndex: 'operationType', key: 'operationType' }
  ]
})

// 刷新银行卡信息
function refreshBankCards() {
  vdata.refreshLoading = true

  $divisionReceiverBankCardsInfoQuery(vdata.recordId).then((res: any) => {
    const result = res
    vdata.activeCards = result.activeCards || []
    vdata.pendingCards = result.pendingCards || []

    // 设置客户信息
    if (result.customerId) {
      vdata.customerInfo.customerId = result.customerId
    }
    if (result.customerNo) {
      vdata.customerInfo.customerNo = result.customerNo
    }
    if (result.custName) {
      vdata.customerInfo.custName = result.custName
    }
    if (result.customerType) {
      vdata.customerInfo.customerType = result.customerType
    }
    if (result.customerStatus) {
      vdata.customerInfo.customerStatus = result.customerStatus
    }
    if (result.incomeStatus) {
      vdata.customerInfo.incomeStatus = result.incomeStatus
    }
    if (result.incomeStatusMsg) {
      vdata.customerInfo.incomeStatusMsg = result.incomeStatusMsg
    }

    $infoBox.message.success(`查询成功：已生效${vdata.activeCards.length}张，审核中${vdata.pendingCards.length}张`)
  }).catch((err: any) => {
    console.error('查询银行卡信息失败：', err)
    $infoBox.message.error(err.message || '查询银行卡信息失败')
    vdata.activeCards = []
    vdata.pendingCards = []
  }).finally(() => {
    vdata.refreshLoading = false
  })
}

// 显示弹窗
function show(recordId: any) {
  vdata.recordId = recordId
  vdata.isShow = true

  // 重置数据
  vdata.customerInfo = {
    customerNo: '',
    customerId: '',
    customerType: '',
    settleType: '',
    custName: '',
    customerStatus: '',
    incomeStatus: '',
    incomeStatusMsg: ''
  }
  vdata.activeCards = []
  vdata.pendingCards = []

  // 自动加载银行卡信息
  refreshBankCards()
}

defineExpose({ show })
</script>

<style lang="less" scoped>
.drawer-btn-center {
  text-align: center;
  padding: 16px;
  border-top: 1px solid #e8e8e8;
  margin-top: 16px;
}
</style>
