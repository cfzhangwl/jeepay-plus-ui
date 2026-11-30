<template>
  <page-header-wrapper>
    <a-card>
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="onReset">
        <JeepayDateRangePicker ref="dateRangePicker" v-model:value="vdata.searchData['queryDateRange']" customDateRangeType="dateTime" />
        
        <JeepaySelect v-model:value="vdata.orderKeyType" @change="orderKeyTypeChangeFunc">
          <a-select-option v-for="item in orderKeyList" :key="item.key" :value="item.key">{{ item.desc }}</a-select-option>
        </JeepaySelect>
        <jeepay-text-up v-model:value="vdata.searchData[vdata.orderKeyType]" :placeholder="orderKeyList.find(item => item.key==vdata.orderKeyType)?.desc" class="table-search-item" />

        <jeepay-text-up v-model:value="vdata.searchData.appId" :placeholder="'应用AppId'" />
        
        <JeepaySelect v-if="$access('ENT_PAY_ORDER_SEARCH_PAY_WAY')" v-model:value="vdata.searchData.wayCode" placeholder="支付方式">
          <a-select-option value="">全部</a-select-option>
          <a-select-option v-for="item in vdata.payWayList" :key="item.wayCode" :value="item.wayCode">
            {{ item.wayName }}
          </a-select-option>
        </JeepaySelect>
       
        <JeepaySelect v-model:value="vdata.searchData.unionOrderState" placeholder="支付状态">
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="0">订单生成</a-select-option>
          <a-select-option value="1">支付中</a-select-option>
          <a-select-option value="2">支付成功</a-select-option>
          <a-select-option value="3">支付失败</a-select-option>
          <a-select-option value="4">已撤销</a-select-option>
          <a-select-option value="subRefund">部分退款</a-select-option>
          <a-select-option value="5">已退款</a-select-option>
          <a-select-option value="6">订单关闭</a-select-option>
        </JeepaySelect>

        <JeepaySelect v-model:value="vdata.searchData.divisionState" placeholder="分账状态">
          <a-select-option :value="undefined">全部</a-select-option>
          <a-select-option value="0">未分账</a-select-option>
          <a-select-option value="1">待分账</a-select-option>
          <a-select-option value="2">分账中</a-select-option>
          <a-select-option value="3">已分账</a-select-option>
          <a-select-option value="4">完结中</a-select-option>
          <a-select-option value="5">已完结</a-select-option>
          <a-select-option value="6">已分账完结失败</a-select-option>
        </JeepaySelect>
        
        <JeepaySelect v-if="$access('ENT_PAY_ORDER_DIVISION')" v-model:value="vdata.searchData.divisionMode" placeholder="分账模式">
          <a-select-option :value="undefined">全部</a-select-option>
          <a-select-option value="0">不允许分账</a-select-option>
          <a-select-option value="1">自动分账</a-select-option>
          <a-select-option value="2">手动分账</a-select-option>
          <a-select-option value="3">自动转手动(自动分账处理失败需手动处理)</a-select-option>
        </JeepaySelect>
        
        <JeepayStoreSearchInfoInput v-model:value="vdata.searchData.storeId" placeholder="门店ID" :textUpStyle="true" />
        <jeepay-text-up v-model:value="vdata.searchData.storeName" :placeholder="'门店名称'" />

        <jeepay-text-up v-if="$hasMemberEnt()" v-model:value="vdata.searchData.mbrTel" :placeholder="'会员手机号'" />
      </JeepaySearchForm>
      
      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :initData="true"
        :reqTableDataFunc="reqTableDataFunc"
        :tableColumns="tableColumns"
        :searchData="vdata.searchData"
        :statisticsIsShow="$access('ENT_ORDER_COUNT')"
        rowKey="payOrderId"
        :row-selection="{...rowSelection, selectedRowKeys: vdata.selectedRowKeys}"
        :tableRowCrossColor="true"
        :tableExportFunc="tableExportFunc"
        @btnLoadClose="vdata.btnLoading=false"
      >
        <template #topBtnSlot>
          <template v-if="vdata.selectedRows.length === 0 || vdata.divisionDisable">
            <a-tooltip>
              <template #title>未选择订单，或所选订单的所属渠道、渠道商户号不一致时，不可进行批量分账</template>
              <a-button :disabled="true">批量分账</a-button>
            </a-tooltip>
          </template>
          <template v-else>
            <a-button
              v-if="$access('ENT_PAY_ORDER_BATCH_DIVISION')"
              type="primary"
              @click="separateAccountHandle(vdata.selectedRows)"
            >
              批量分账
            </a-button>
          </template>

          <a-button
            v-if="$access('ENT_PAY_ORDER_DIVISION_FINISH')"
            type="primary"
            :disabled="vdata.selectedRows.length === 0"
            :loading="vdata.finsihDivisionLoading"
            @click="finsihDivision(vdata.selectedRows)"
          >
            批量完结
          </a-button>
        </template>

        <template #statistics>
          <div class="statistics-list">
            <div v-for="(item, index) in orderCountList" :key="index" class="item">
              <div v-if="item.type == 'line'" class="line" />
              <div class="title">{{ item.title }}</div>
              <div v-if="item.title" class="amount" :style="{color: item.textColor}">
                <!-- <span v-if="item.symbol" class="symbol">{{ item.symbol == 'add' ? '+' : '-' }}</span> -->
                <span class="amount-num">{{ item.content }}</span>元
              </div>
              <div v-if="item.count >= 0" class="detail">
                <span>{{ item.count + '笔' }}</span>
                <span v-if="item.detail" class="detail-text" @click="payDetail.showModal()">明细</span>
              </div>
            </div>
          </div>
        </template>
        <template #bodyCell="{column,record}">
          <template v-if="column.key == 'amount'"><b>￥{{ record.amount/100 }}</b></template>
          <template v-if="column.key == 'refundAmount'">￥{{ record.refundAmount/100 }}</template>
          <template v-if="column.key == 'mchFeeAmount'">￥{{ (record.mchFeeAmount / 100).toFixed(2) }}</template>
          <template v-if="column.key == 'mchOrderFeeAmount'">￥{{ (record.mchOrderFeeAmount / 100).toFixed(2) }}</template>
          <template v-if="column.key == 'state'">
            <a-tag
              :key="record.state"
              :color="record.state === 0?'blue':record.state === 1?'orange':record.state === 2?(record.refundState===1 ? 'purple' : 'green'):record.state === 6?'':'volcano'"
            >
              {{ record.state === 0?'订单生成':record.state === 1?'支付中':record.state === 2?(record.refundState===1 ? '部分退款' : '支付成功'):record.state === 3?'支付失败':record.state === 4?'已撤销':record.state === 5?'已退款':record.state === 6?'订单关闭':'未知' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'divisionState'">
            <a-tag v-if="record.divisionState == 0">未分账</a-tag>
            <a-tag v-else-if="record.divisionState == 1" color="orange">待分账</a-tag>
            <a-tag v-else-if="record.divisionState == 2" color="red">分账中</a-tag>
            <a-tag v-else-if="record.divisionState == 3" color="green">已分账</a-tag>
            <a-tag v-else-if="record.divisionState == 4" color="red">完结中</a-tag>
            <a-tag v-else-if="record.divisionState == 5" color="green">已完结</a-tag>
            <a-tag v-else-if="record.divisionState == 6" color="red">已分账完结失败</a-tag>
            <span v-else>未知</span>
          </template>
          <template v-if="column.key == 'orderNo'">
            <div class="order-list">
              <p><span style="color:#729ED5;background:#e7f5f7">支付</span>{{ record.payOrderId }}</p>
              <p style="margin-bottom: 0">
                <span style="color:#56cf56;background:#d8eadf">商户</span>
                <a-tooltip v-if="record.mchOrderNo.length > record.payOrderId.length" placement="bottom" style="font-weight: normal;">
                  <template #title>
                    <span>{{ record.mchOrderNo }}</span>
                  </template>
                  {{ changeStr2ellipsis(record.mchOrderNo, record.payOrderId.length) }}
                </a-tooltip>
                <span v-else style="font-weight: normal;">{{ record.mchOrderNo }}</span>
              </p>
              <p v-if="record.channelOrderNo" style="margin-bottom: 0;margin-top: 10px">
                <span style="color:#fff;background:#E09C4D">渠道</span>
                <a-tooltip v-if="record.channelOrderNo.length > record.payOrderId.length" placement="bottom" style="font-weight: normal;">
                  <template #title>
                    <span>{{ record.channelOrderNo }}</span>
                  </template>
                  {{ changeStr2ellipsis(record.channelOrderNo, record.payOrderId.length) }}
                </a-tooltip>
                <span v-else style="font-weight: normal;">{{ record.channelOrderNo }}</span>
              </p>
            </div>
          </template>
          <template v-if="column.key == 'op'">
            <!-- 操作列插槽 -->
            <JeepayTableColumns>
              <a-button v-if="$access('ENT_PAY_ORDER_VIEW')" type="link" @click="detailFunc(record.payOrderId)">详情</a-button>
              <a-button v-if="showSeparateAccountBtn(record) && $access('ENT_PAY_ORDER_DIVISION')" type="link" @click="separateAccountHandle([record])">
                订单分账
              </a-button>

              <a-button v-if="$access('ENT_PAY_ORDER_DIVISION_FINISH') && showSeparateAccountBtn(record)" type="link" :loading="vdata.finsihDivisionLoading" @click="finsihDivision([record])">
                分账完结
              </a-button>

              <a-button v-if="$access('ENT_PAY_ORDER_REFUND')" v-show="(record.state === 2 && record.refundState !== 2)" type="link" style="color: red" @click="openFunc(record, record.payOrderId)">退款</a-button>
            </JeepayTableColumns>
          </template>
        </template>
      </JeepayTable>
    </a-card>
    <!-- 退款弹出框 -->
    <refund-modal ref="refundModalInfo" :callbackFunc="searchFunc" />

    <!-- 订单分账弹窗 -->
    <separateAccount ref="separateAccountRef" @clearSelect="clearSelect" />

    <!-- 日志详情抽屉 -->
    <template>
      <a-drawer
        v-model:visible="vdata.visible"
        width="50%"
        placement="right"
        :closable="true"
        :title="vdata.visible === true? '订单详情':''"
        @close="onClose"
      >
        <a-row justify="space-between" type="flex">
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="服务商号">
                {{ vdata.detailData.isvNo }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="支付订单号">
                <a-tag color="purple">
                  {{ vdata.detailData.payOrderId }}
                </a-tag>
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="商户号">
                {{ vdata.detailData.mchNo }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="商户订单号">
                {{ vdata.detailData.mchOrderNo }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="商户名称">
                {{ vdata.detailData.mchName }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="应用APPID">
                {{ vdata.detailData.appId }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="门店名称">
                {{ vdata.detailData.storeName }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="门店ID">
                {{ vdata.detailData.storeId }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="订单状态">
                <a-tag :color="vdata.detailData.state === 0?'blue':vdata.detailData.state === 1?'orange':vdata.detailData.state === 2?'green':vdata.detailData.state === 6?'':'volcano'">
                  {{ vdata.detailData.state === 0?'订单生成':vdata.detailData.state === 1?'支付中':vdata.detailData.state === 2?'支付成功':vdata.detailData.state === 3?'支付失败':vdata.detailData.state === 4?'已撤销':vdata.detailData.state === 5?'已退款':vdata.detailData.state === 6?'订单关闭':'未知' }}
                </a-tag>
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="支付金额">
                <a-tag color="green">
                  {{ vdata.detailData.amount/100 }}
                </a-tag>
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions><a-descriptions-item label="实际手续费"><a-tag color="pink">{{ vdata.detailData.mchFeeAmount/100 }}</a-tag></a-descriptions-item></a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions><a-descriptions-item label="收单手续费"><a-tag color="pink">{{ vdata.detailData.mchOrderFeeAmount/100 }}</a-tag></a-descriptions-item></a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions><a-descriptions-item label="商家费率">{{ vdata.detailData.mchFeeRate }}</a-descriptions-item></a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="支付错误码">
                {{ vdata.detailData.errCode }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="支付错误描述">
                {{ vdata.detailData.errMsg }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="买家备注">
                {{ vdata.detailData.buyerRemark }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="卖家备注">
                {{ vdata.detailData.sellerRemark }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col v-if="$hasMemberEnt() && vdata.detailData.mbrId" :sm="12">
            <a-descriptions>
              <a-descriptions-item label="会员ID">
                {{ vdata.detailData.mbrId }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col v-if="$hasMemberEnt() && vdata.detailData.mbrTel" :sm="12">
            <a-descriptions>
              <a-descriptions-item label="会员手机号">
                {{ vdata.detailData.mbrTel }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="订单失效时间">
                {{ vdata.detailData.expiredTime }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="支付成功时间">
                {{ vdata.detailData.successTime }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="创建时间">
                {{ vdata.detailData.createdAt }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="更新时间">
                {{ vdata.detailData.updatedAt }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-divider />
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="商品标题">
                {{ vdata.detailData.subject }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="商品描述">
                {{ vdata.detailData.body }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="接口代码">
                {{ vdata.detailData.ifCode }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="货币代码">
                {{ vdata.detailData.currency }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="支付方式">
                {{ vdata.detailData.wayCode }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="客户端IP">
                {{ vdata.detailData.clientIp }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="用户标识">
                {{ vdata.detailData.channelUser }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="渠道订单号">
                {{ vdata.detailData.channelOrderNo }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="用户支付凭证交易单号">
                {{ vdata.detailData.platformOrderNo }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="用户支付凭证商户单号">
                {{ vdata.detailData.platformMchOrderNo }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="异步通知地址">
                {{ vdata.detailData.notifyUrl }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="页面跳转地址">
                {{ vdata.detailData.returnUrl }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="退款次数">
                {{ vdata.detailData.refundTimes }}
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="退款总额">
                <a-tag v-if="vdata.detailData.refundAmount" color="cyan">
                  {{ vdata.detailData.refundAmount/100 }}
                </a-tag>
              </a-descriptions-item>
            </a-descriptions>
          </a-col>

          <a-divider />
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="订单分账模式">
                <span v-if="vdata.detailData.divisionMode == 0">不允许分账</span>
                <span v-else-if="vdata.detailData.divisionMode == 1">自动分账</span>
                <span v-else-if="vdata.detailData.divisionMode == 2">手动分账</span>
                <span v-else-if="vdata.detailData.divisionMode == 3">自动转手动(自动分账处理失败需手动处理)</span>
                <span v-else>未知</span>
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions>
              <a-descriptions-item label="分账状态">
                <a-tag v-if="vdata.detailData.divisionState == 0" color="blue">未分账</a-tag>
                <a-tag v-else-if="vdata.detailData.divisionState == 1" color="orange">待分账</a-tag>
                <a-tag v-else-if="vdata.detailData.divisionState == 2" color="red">分账中</a-tag>
                <a-tag v-else-if="vdata.detailData.divisionState == 3" color="green">已分账</a-tag>

                <a-tag v-else-if="vdata.detailData.divisionState == 4" color="red">完结中</a-tag>
                <a-tag v-else-if="vdata.detailData.divisionState == 5" color="green">已完结</a-tag>
                <a-tag v-else-if="vdata.detailData.divisionState == 6" color="red">已分账完结失败</a-tag>
                <a-tag v-else color="#f50">未知</a-tag>
              </a-descriptions-item>
            </a-descriptions>
          </a-col>
          <a-col :sm="12">
            <a-descriptions><a-descriptions-item label="最新分账发起时间">{{ vdata.detailData.divisionLastTime }}</a-descriptions-item></a-descriptions>
          </a-col>
        </a-row>
        <a-divider />
        <a-row justify="start" type="flex">
          <a-col :sm="24">
            <span style="color: black;">扩展参数:</span>
            <a-form-item>
              <a-input
                v-model:value="vdata.detailData.extParam"
                type="textarea"
                disabled="disabled"
                style="height: 100px;color: black;margin-top: 10px;"
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-drawer>
    </template>
  </page-header-wrapper>

  <!-- 数据统计对话框 -->
  <PayDetail ref="payDetail" :countDetailList="countDetailList" />
</template>
<script lang="ts" setup>
import RefundModal from './RefundModal.vue' // 退款弹出框
import { API_URL_PAY_ORDER_LIST, API_URL_PAYWAYS_LIST, req, $exportExcel, exportExcelUrl ,$payOrderCount, $finsihDivision} from '@/api/manage'
import {ref, onMounted, reactive, getCurrentInstance} from 'vue'
import fileDownload from 'js-file-download'
import { message } from 'ant-design-vue'
import PayDetail from './PayDetail.vue' // 数据统计详情弹出框
import separateAccount from './separateAccount.vue' // 订单分账弹窗

const payDetail = ref() // 对话框
  // 获取全局函数
const { $infoBox,$hasMemberEnt,$access,$checkPayPwd  } = getCurrentInstance()!.appContext.config.globalProperties


const orderKeyList = ref([
  { 'key': 'payOrderId', 'desc': '支付订单号' },
  { 'key': 'mchOrderNo', 'desc': '商户订单号' },
  { 'key': 'channelOrderNo', 'desc': '渠道订单号' },
  { 'key': 'platformOrderNo', 'desc': '用户支付凭证交易单号' },
  { 'key': 'platformMchOrderNo', 'desc': '用户支付凭证商户单号' }])

const tableColumns = reactive([
  { key: 'orderNo', title: '订单号',},
  { key: 'amount', title: '支付金额' },
  { key: 'refundAmount', title: '退款金额' },
  { key: 'mchFeeAmount', title: '实际手续费', dataIndex: 'mchFeeAmount' },
  { key: 'mchOrderFeeAmount', title: '收单手续费', dataIndex: 'mchOrderFeeAmount' },
  // { key: 'payOrderId', title: '支付订单号', dataIndex: 'payOrderId' },
  // { key: 'mchOrderNo', title: '商户订单号', dataIndex: 'mchOrderNo' },
  { key: 'storeName', title: '门店名称', dataIndex: 'storeName', defaultHidden: true },
  { key: 'storeId', title: '门店ID', dataIndex: 'storeId', defaultHidden: true },
  { key: 'wayName', title: '支付方式', dataIndex: 'wayName',},
  { key: 'state', title: '支付状态',},
  { key: 'divisionState', title: '分账状态', align: 'center' },
  { key: 'buyerRemark', title: '买家备注', dataIndex: 'buyerRemark', defaultHidden: true },
  { key: 'platformMchOrderNo', title: '支付凭证商户单号', dataIndex: 'platformMchOrderNo', defaultHidden: true },
  { key: 'platformOrderNo', title: '支付凭证交易单号', dataIndex: 'platformOrderNo', defaultHidden: true },
  { key: 'createdAt', dataIndex: 'createdAt', title: '创建时间' },
  { key: 'op', title: '操作',  fixed: 'right', align: 'center' }
])

    const refundModalInfo = ref()
    const infoTable = ref()
    const dateRangePicker = ref()
    const separateAccountRef = ref()

    const vdata = reactive({
      btnLoading: false,
      tableColumns: tableColumns,
      searchData: {queryDateRange: 'today'} as any,
      visible: false,
      detailData: {} as any,
      payWayList: [] as any,
      orderKeyType: 'payOrderId',

      divisionDisable: false, // 批量分账按钮disabled
      finsihDivisionLoading: false, // 批量完结

      selectedRows: [],
      selectedRowKeys: [],
    })

  // 订单分账 按钮展示条件
  // 限制：
  // 分账模式： divisionMode 手动 2、自动转手动 3   其他字段上面有  
  // 分账状态： divisionState 未分账 0、待分账 1、已分账 3 、已分账完结失败 6     其他字段上面有  
  // 支付状态： state 支付成功 2
  function showSeparateAccountBtn(record) {

    const { divisionMode, divisionState, state } = record

    return (
      [2, 3].includes(divisionMode) &&
      [0, 1, 3, 6].includes(divisionState) &&
      state == 2
    )
  }

    
  const rowSelection = { 
    onChange: (selectedRowKeys, selectedRows) => {
      vdata.selectedRows = selectedRows
      vdata.selectedRowKeys = selectedRowKeys
    },
    getCheckboxProps: (record) => {
      return {
        // 渠道商户号与渠道一致，继续验证 分账模式，状态，等..., 因为是设置disable，所以此处结果取反
        disabled: !showSeparateAccountBtn(record)
      }
    }, 
    fixed: true
    // hideSelectAll: true, // 取消表头的全选框
  }

  // 打开订单分账 
  function separateAccountHandle (recordList) {
    if (recordList.length > 100) {
      return
    }
    separateAccountRef.value.show(recordList)
  }

   // 清除选中项
  function clearSelect() {
    vdata.selectedRows = [] // 选中的表格
    vdata.selectedRowKeys = [] 
  }


  // 批量完结
  function finsihDivision (selectedRows) {

    $infoBox.confirmDanger('提示', '您是否要进行分账完结操作，完结状态操作后不可进行修改', () => {
      vdata.finsihDivisionLoading = true

        // 只有 状态 3、6的可以完结 订单分账状态 divisionState 0-未分账, 1-待分账, 2-分账中, 3-已分账, 4-完结中, 5-已完结, 6-已分账完结失败
        // for (let i = 0; i < selectedRows.length; i++) {
        //   if (selectedRows[i].divisionState != 3 && selectedRows[i].divisionState != 6) {
        //     return $infoBox.message.confirmDanger('只有已分账和已分账完结失败的订单可以进行批量完结操作')
        //   }
        // }

        $finsihDivision({ payOrderIds: selectedRows.map(item => item.payOrderId) }).then(() => {
          $infoBox.message.success('操作成功')
          infoTable.value.refTable(true)
        }).finally(() => {

          clearSelect()

          vdata.finsihDivisionLoading = false
        })
      }
    )
  }

  onMounted(()=>{
    if ($access('ENT_PAY_ORDER_SEARCH_PAY_WAY')) {
        initPayWay()
      }
  })
  
  let orderCountList:any = ref([]) // 数据统计数组
  let countDetailList: any = ref([]) // 数据统计明细数组
  // 数据统计
  const getOrderCount = () => {

    if(!$access('ENT_ORDER_COUNT')){
      return false
    }

    $payOrderCount(vdata.searchData).then( res => {
      orderCountList.value = [ 
        {title: '实际收款金额', symbol: 'add', textColor: '#1A66FF', content: ((res.allAmount - res.mchFeeAmount) / 100).toFixed(2)},
        {type: 'line'},
        {title: '成交订单', content: (res.allAmount / 100).toFixed(2), count: res.allCount, detail: true},
        {type: 'line'},
        {title: '实际手续费金额',symbol: 'sub', content: (res.mchFeeAmount / 100).toFixed(2)},
        {type: 'line'},
        {title: '退款订单', content: (res.refundAmount / 100).toFixed(2), count: res.refundCount, textColor: '#faad14'},
      ]
      countDetailList.value = [
        {title: '创建订单', content: (res.allPayAmount / 100).toFixed(2), count: res.allPayCount},
        {type: 'line'},
        {title: '成交订单', content: (res.allAmount / 100).toFixed(2), count: res.allCount},
        {type: 'line'},
        {title: '未付款订单', content: (res.failPayAmount / 100).toFixed(2), count: res.failPayCount},
      ]
    })
  }
  getOrderCount() // 进入页面时调用一次

  // 请求table接口数据
  function reqTableDataFunc(params){
    return req.list(API_URL_PAY_ORDER_LIST, params)
  }
  function  searchFunc(){ // 点击【查询】按钮点击事件
    infoTable.value.refTable(true)
    getOrderCount() // 数据统计函数
  }
  // 打开退款弹出框
  function  openFunc (record, recordId) {
    if (record.refundState === 2) {
      return message.error('订单无可退款金额')
    }
    $checkPayPwd().then(r=>{
        refundModalInfo.value.show(recordId)
    })
  }
  function  detailFunc(recordId) {
    
    req.getById(API_URL_PAY_ORDER_LIST, recordId).then(res => {
      vdata.detailData = res
    })
    vdata.visible = true
  }
  function  onClose () {
    vdata.visible = false
  }
  function  initPayWay () {
    req.list(API_URL_PAYWAYS_LIST, { 'pageSize': -1 }).then(res => { // 支付方式下拉列表
      vdata.payWayList = res.records
    })
  }
  function  changeStr2ellipsis (orderNo, baseLength) {
    const halfLengh = baseLength / 2
    return orderNo.substring(0, halfLengh - 1) + '...' + orderNo.substring(orderNo.length - halfLengh, orderNo.length)
  }

  function tableExportFunc(){
    return $exportExcel(exportExcelUrl.payOrder, Object.assign({}, vdata.searchData, {'pageSize': -1})).then(res => {
        fileDownload(res.data, '订单列表.xlsx')
    }).catch ((error) =>{console.log(error)} )
  }

  function onReset(){
    //重置搜索内容
    dateRangePicker.value.returnSelectModel()
    vdata.searchData = { queryDateRange: 'today' }
  }

  function orderKeyTypeChangeFunc() {
      vdata.searchData.payOrderId = ''
      vdata.searchData.mchOrderNo = ''
      vdata.searchData.channelOrderNo = ''
      vdata.searchData.platformMchOrderNo = ''
      vdata.searchData.platformOrderNo = ''
    }

</script>
<style lang="less" scoped>

.order-list {
  -webkit-text-size-adjust:none;
  font-size: 12px;
  display: flex;
  flex-direction: column;

  p {
    white-space:nowrap;
    span {
      display: inline-block;
      font-weight: 800;
      height: 16px;
      line-height: 16px;
      width: 35px;
      border-radius: 5px;
      text-align: center;
      margin-right: 2px;
    }
  }
}
</style>
