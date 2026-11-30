<template>
  <page-header-wrapper>
    <a-card>
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="onReset">
        <jeepay-text-up v-model:value="vdata.searchData['receiverId']" placeholder="接收方ID" />
        <jeepay-text-up v-model:value="vdata.searchData['accName']" placeholder="接收账号名称" />
        <jeepay-text-up v-model:value="vdata.searchData['receiverAlias']" placeholder="接收账号别名" />
        
        <jeepay-text-up v-model:value="vdata.searchData['accNo']" placeholder="接收账号" />

        <JeepaySearchInfoInput v-model:value="vdata.searchData['mchNo']" placeholder="商户号" :textUpStyle="true" :onlyMchName="true" showType="MCH" />
        <JeepaySearchInfoInput v-model:value="vdata.searchData.appId" placeholder="应用AppId" :textUpStyle="true" showType="MCH_APP" :onlyMchName="true" />
        
        <!-- <JeepayIfInfoSelect v-if="$access('ENT_PC_IF_DEFINE_LIST')" v-model:value="vdata.searchData.ifCode" placeholder="所属渠道" /> -->

        <jeepay-text-up v-model:value="vdata.searchData['channelMchNo']" placeholder="渠道商户号" />
        <jeepay-text-up v-model:value="vdata.searchData['channelAccNo']" placeholder="渠道账号" />

        <JeepaySelect v-model:value="vdata.searchData['state']" placeholder="分账状态">
          <a-select-option :value="undefined">全部</a-select-option>
          <a-select-option value="1">正常分账</a-select-option>
          <a-select-option value="0">暂停分账</a-select-option>
        </JeepaySelect>
        <JeepaySelect v-model:value="vdata.searchData['channelBindState']" placeholder="绑定状态">
          <a-select-option :value="undefined">全部</a-select-option>
          <a-select-option value="0">绑定失败</a-select-option>
          <a-select-option value="1">绑定成功</a-select-option>
          <a-select-option value="2">绑定中</a-select-option>
        </JeepaySelect>
        <JeepaySelect v-model:value="vdata.searchData['channelAccnoScene']" placeholder="收分类型">
          <a-select-option :value="undefined">全部</a-select-option>
          <a-select-option value="ORDER">订单分账</a-select-option>
          <a-select-option value="BALANCE">余额分账</a-select-option>
          <a-select-option value="NO_LIMIT">不限制</a-select-option>
        </JeepaySelect>
        
        <!-- <JeepayIfInfoSelect v-if="$access('ENT_PC_IF_DEFINE_LIST')" v-model:value="vdata.searchData.ifCode" /> -->
      </JeepaySearchForm>

      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :initData="false"
        :reqTableDataFunc="reqTableDataFunc"
        :tableColumns="tableColumns"
        :searchData="vdata.searchData"
        rowKey="receiverId"
        @btnLoadClose="vdata.btnLoading=false"
      >
        <template #topBtnSlot>
          <div>
            <a-button v-if="$access('ENT_DIVISION_RECEIVER_ADD')" type="primary" class="mg-b-30" @click="addFunc"><plus-outlined />新建</a-button>
            <!-- <a-button type="primary" class="mg-b-30" @click="dataMigrationFunc"><plus-outlined />迁移数据</a-button> -->
          </div>
        </template>
        <template #bodyCell="{column,record}">
          <template v-if="column.key === 'receiverId'">
            <div class="column-line">
              <span style="color:#729ED5">平台 </span>
              <a v-if="$access('ENT_DIVISION_RECEIVER_VIEW')" @click="detailFunc(record.receiverId)"><b>{{ record.receiverId }}</b></a>
              <b v-else>{{ record.receiverId }}</b>
            </div>
            <div v-if="record.mchReceiverId" class="column-line"><span style="color:#531dab;">商户 </span>{{ record.mchReceiverId }}</div>
          </template>

          <template v-if="column.key === 'mchInfo'">
            <div>{{ record.mchName }}</div>
            <div>{{ record.mchNo }}</div>
          </template>
          <template v-if="column.key === 'accName'">
            <div>{{ record.accName }}</div>
            <div>{{ record.accNo }}</div>
          </template>

          <template v-if="column.key === 'ifInfo'">
            <div>{{ record.ifName }}</div>
            <div>{{ record.ifCode }}</div>
          </template>

          <template v-if="column.key === 'channelAccnoScene'">
            <span v-if="$getOriginIfCode(record.ifCode) == 'yeepay'">
              <a-tag v-if="record.channelAccnoScene == 'BALANCE'" color="red">余额分账</a-tag>
              <a-tag v-else color="orange">订单分账</a-tag>
            </span>
            <span v-else>
              <a-tag>不限制</a-tag>
            </span>
          </template>

          <!-- 渠道类型 -->
          <template v-if="column.key == 'divisionProfit'">{{ (record.divisionProfit * 100).toFixed(2) + '%' }}</template>
          <template v-if="column.key == 'ifCode'">
            <!-- <template v-if="record.ifCode === 'wxpay'"><span style="color: green"> <wechat-outlined />微信</span></template>
            <template v-else-if="record.ifCode == 'alipay'"><span style="color: dodgerblue"><alipay-circle-outlined /> 支付宝</span></template>
            <template v-else>{{ record.ifCode }}</template> -->
            <template v-for="(item) in vdata.ifCodeList" :key="item.ifCode">
              <div v-if="record.ifCode == item.ifCode">
                <span class="icon-style" :style="{backgroundColor: item.bgColor}">
                  <img class="icon" :src="item.icon">
                </span>
                {{ item.ifName }}
              </div>
            </template>
          </template>

          <!-- 状态（本系统） -->
          <template v-if="column.key == 'state'">
            <div v-if="record.state == 0"><a-badge status="error" text="暂停分账" /></div>
            <div v-else-if="record.state == 1"><a-badge status="processing" text="正常分账" /></div>
            <div v-else><a-badge status="warning" text="未知" /></div>
          </template>

          <!-- 渠道绑定状态 -->
          <template v-if="column.key == 'channelBindState'">
            <div v-if="record.channelBindState == 0">
              <a-badge status="error" text="绑定失败" /> 
              <a-tooltip v-if="record.errMsg" :title="record.errMsg"><info-circle-outlined /></a-tooltip>
            </div>
            <div v-else-if="record.channelBindState == 1"><a-badge status="success" text="绑定成功" /></div>
            <div v-else-if="record.channelBindState == 2"><a-badge status="processing" text="绑定中" /></div>
            <div v-else><a-badge status="warning" text="未知" /></div>
          </template>

          <template v-if="column.key == 'op'">
            <!-- 操作列插槽 -->
            <JeepayTableColumns>
              <a-button v-if="$access('ENT_DIVISION_RECEIVER_EDIT')" type="link" @click="editFunc(record.receiverId, record.mchNo)">修改</a-button>
              <a-button v-if="$access('ENT_DIVISION_RECEIVER_EDIT') && showAccount(record.ifCode, record.channelAccnoScene)" type="link" @click="ifCOdeOpFunc(record.receiverId, record.ifCode)">余额提现</a-button>
              <a-button v-if="$access('ENT_DIVISION_RECEIVER_EDIT') && record.channelBindState == 2" type="link" @click="signFunc(record.receiverId)">接收方签约</a-button>
              <a-button v-if="$access('ENT_DIVISION_RECEIVER_EDIT') && showReceiverBindAccount(record.ifCode)" type="link" @click="bindFunc(record.receiverId)">接收方绑定</a-button>
              <a-button v-if="$access('ENT_DIVISION_RECEIVER_SETTLE_EDIT') && record.supportSettleUpdate" type="link" @click="updateSettleInfoFunc(record.receiverId)">修改结算账户</a-button>
              <a-button v-if="$access('ENT_DIVISION_RECEIVER_BANK_CARD_QUERY') && $getOriginIfCode(record.ifCode) == 'terpay' && record.channelBindState == 1" type="link" @click="querySettleAccountFunc(record)">查询结算账户</a-button>
              <a-button v-if="$access('ENT_DIVISION_RECEIVER_SETTLE_BILL_QUERY') && checkSettleBillIfCode(record.ifCode, record.channelAccnoScene)" type="link" @click="settleBillQueryFunc(record.receiverId)">结算记录</a-button>
              <a-button
                v-if="showExtInfo(record, record.channelExtInfo) && $access('ENT_DIVISION_RECEIVER_PARAMS_VIEW')" 
                type="link"
                @click="applyFunc(record, record.mchNo)"
              >
                进件参数
              </a-button>

              <a-button v-if="$access('ENT_DIVISION_RECEIVER_DEL')" type="link" danger @click="delFunc(record.receiverId)">删除</a-button>
            </JeepayTableColumns>
          </template>
        </template>
      </JeepayTable>

      <!-- 新增收款账号页面  -->
      <ReceiverAdd ref="receiverAdd" :callbackFunc="searchFunc" />

      <!-- 修改 页面组件  -->
      <ReceiverEdit ref="receiverEdit" :callbackFunc="searchFunc" />

      <!-- 签约 页面组件  -->
      <ReceiverSign ref="receiverSign" :callbackFunc="searchFunc" />

      <!-- 绑定 页面组件  -->
      <ReceiverBind ref="receiverBind" :callbackFunc="searchFunc" />

      <!-- 修改结算信息 页面组件（统一入口，内部根据渠道类型分发）  -->
      <UpdateSettleInfo ref="updateSettleInfoRef" />

      <!-- 查询结算账户 页面组件（统一入口，内部根据渠道类型分发）  -->
      <SettleAccountQuery ref="settleAccountQueryRef" />

      <!-- 查询结算记录 页面组件  -->
      <SettleBillQuery ref="settleBillQueryRef" />

      <!-- 引入具体的接口组件  -->
      <AccountOp ref="currentIfCodeOpComponentRef" />

      <!-- 详情页面组件  -->
      <InfoDetail ref="infoDetail" :callback-func="searchFunc" />

      <!-- 进件参数 -->
      <applyInfo ref="applyInfoRef" />
    </a-card>
  </page-header-wrapper>
</template>
<script lang="ts" setup>
import { reqLoad, API_URL_DIVISION_RECEIVER, API_URL_MCH_APP, API_URL_IFDEFINES_LIST, req } from '@/api/manage'
import ReceiverAdd from './ReceiverAdd.vue'
import ReceiverEdit from './ReceiverEdit.vue'
import ReceiverSign from './ReceiverSign.vue'
import ReceiverBind from './ReceiverBind.vue'
import UpdateSettleInfo from './UpdateSettleInfo.vue'
import SettleAccountQuery from './SettleAccountQuery.vue'
import SettleBillQuery from './components/SettleBillQuery.vue'
import AccountOp from './AccountOp.vue'
import applyInfo from './applyInfo.vue'
import InfoDetail from './Detail.vue'
import { onMounted, reactive,ref,getCurrentInstance, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { prcessChannelAccNo, checkSettleBillIfCode } from '@/components/JeepayUIComponents/util/divisionUtil.js'

const { $access, $infoBox, $getOriginIfCode } = getCurrentInstance()!.appContext.config.globalProperties

const tableColumns = reactive([
  { key: 'receiverId', title: '接收方ID' },
  { key: 'applyNo', dataIndex: 'applyNo', title: '绑定请求号', defaultHidden: true },
  { key: 'accName', dataIndex: 'accName', title: '接收方信息'  },
  { key: 'receiverAlias', dataIndex: 'receiverAlias', title: '接收账号别名', defaultHidden: true },

  { key: 'mchInfo', dataIndex: 'mchInfo', title: '所属商户',},
  { key: 'ifInfo',  dataIndex: 'ifInfo', title: '所属渠道' },
  { key: 'channelAccNo', dataIndex: 'channelAccNo', title: '渠道账号' },
  { key: 'channelAccnoScene', dataIndex: 'channelAccnoScene', title: '收分类型' },
  { key: 'channelMchNo', dataIndex: 'channelMchNo', title: '渠道商户号'  },
  { key: 'state', title: '分账状态',  align: 'center' },
  { key: 'channelBindState', dataIndex: 'channelBindState', title: '绑定状态', align: 'center'  },
  { key: 'divisionProfit', dataIndex: 'divisionProfit', title: '默认分账比例'  },
  { key: 'appId', dataIndex: 'appId', title: '应用AppID', defaultHidden: true  },
  { key: 'relationTypeName', dataIndex: 'relationTypeName', title: '分账关系类型', defaultHidden: true },
  { key: 'bindSuccessTime', dataIndex: 'bindSuccessTime', title: '绑定成功时间', defaultHidden: true },
  { key: 'createdAt', title: '创建时间', dataIndex: 'createdAt' ,defaultHidden: true },
  { key: 'op', title: '操作',  fixed: 'right', align: 'center' }
])

    const receiverEdit  = ref()
    const receiverAdd  = ref()
    const receiverSign  = ref()
    const receiverBind  = ref()
    const updateSettleInfoRef  = ref()
    const settleAccountQueryRef  = ref()
    const settleBillQueryRef  = ref()
    const infoTable = ref()
    const currentIfCodeOpComponentRef = ref()
    const infoDetail = ref()
    const applyInfoRef = ref()

    const vdata  : any =  reactive({

      tableColumns: tableColumns,
      searchData: {} as any,
      btnLoading: false,
      mchAppList: [] as any, // 商户app列表

      currentIfCodeOpComponent: null,
    })

    let isReset = ref(0) // 下拉搜索框是否重置

    function onReset(){
      isReset.value++ // 下拉搜索框重置
      vdata.searchData = {}
    }

    const queryFunc = () => {
      vdata.btnLoading = true
      infoTable.value.refTable(true)
    }

    onMounted(() => {

      if($access('ENT_PC_IF_DEFINE_LIST')){
        req.list(API_URL_IFDEFINES_LIST, {state:1}).then((res) => {
          vdata.ifCodeList = res
        })
      }

      vdata.searchData['mchNo'] = useRoute().query.mchNo
      if (vdata.searchData['mchNo']) {
        getMchAppList(vdata.searchData['mchNo'], true).then(() => {
          queryFunc()
        })
      }else {
        queryFunc()
      }
    })

    function getMchAppList(mchNo, isFirst = false) {
      return req.list(API_URL_MCH_APP, { pageSize: -1, mchNo: mchNo }).then(res => {
        vdata.mchAppList = res.records
        // 默认选中  当前搜索值 || 第一个
        if (vdata.mchAppList && vdata.mchAppList.length > 0 && isFirst) {
            vdata.searchData['appId'] = vdata.mchAppList[0].appId + ''
        }
      })
    }

    function dataMigrationFunc() {
      $infoBox.confirmPrimary('确认执行？', '', () => {
        req.add(API_URL_DIVISION_RECEIVER + '/dataMigration', undefined).then(res => {
          queryFunc()
        })
      })
    }

    // 是否展示余额提现按钮
    function showAccount (ifCode, channelAccnoScene) {
      if ($getOriginIfCode(ifCode) == 'yeepay' && channelAccnoScene && channelAccnoScene == 'BALANCE') {
        // 易宝渠道余额分账入账方不展示余额提现
        return false
      }
      const ifCodeArr = ['shengpay', 'dgpay', 'yeepay', 'jlpay', 'sxypay', 'demomockpay', 'terpay']
      return ifCodeArr.includes($getOriginIfCode(ifCode))
    }

    // 是否展示接收方绑定按钮
    function showReceiverBindAccount (ifCode) {
      const ifCodeArr = ['jlpay']
      return ifCodeArr.includes($getOriginIfCode(ifCode))
    }

    // 是否展示进件参数按钮
    function showExtInfo (record, channelExtInfo) {
      if (!channelExtInfo) return false
      const info = JSON.parse(channelExtInfo) 

      if (Object.keys(info).length === 0) {
        return false
      }

      // 易宝渠道需要单独判断，来自直接绑定时，不显示进件参数
      if ($getOriginIfCode(record.ifCode) == 'yeepay' && Object.keys(info).length === 1 && Object.keys(info)[0] == 'channelAccnoScene') {
        // 易宝渠道余额分账方不展示进件参数
        return false
      }
      return true
    }

    // 请求table接口数据
    function reqTableDataFunc(params) {
      return req.list(API_URL_DIVISION_RECEIVER, params).then(res => {
        prcessChannelAccNo(res.records)
        return Promise.resolve(res)
      })
    }

    function searchFunc () { // 点击【查询】按钮点击事件
      if (vdata.searchData['mchNo']) {
        getMchAppList(vdata.searchData['mchNo'])
      }
      vdata.btnLoading = true // 打开查询按钮上的loading
      infoTable.value.refTable(true)
    }

    function addFunc() { // 业务通用【新增】 函数

      // 打开弹层
      receiverAdd.value.show()
    }

    function editFunc(recordId, mchNo) { // 业务通用【修改】 函数
      receiverEdit.value.show(recordId, mchNo)
    }
    function  signFunc (recordId) {
      receiverSign.value.show(recordId)
    }
    function  bindFunc (recordId) {
      receiverBind.value.show(recordId)
    }
    function  updateSettleInfoFunc (recordId) {
      updateSettleInfoRef.value.show(recordId)
    }
    function  querySettleAccountFunc (recordId) {
      settleAccountQueryRef.value.show(recordId)
    }
    function  settleBillQueryFunc (recordId) {
      settleBillQueryRef.value.show(recordId)
    }

    // 删除
    function delFunc (recordId) {
      $infoBox.confirmDanger('确认删除？', '', () => {
        reqLoad.delById(API_URL_DIVISION_RECEIVER, recordId).then((res: any) => {
          infoTable.value.refTable(true)
          $infoBox.message.success('删除成功')
        })
      })
    }

    // 进件参数
    function applyFunc (record, mchNo) {
      applyInfoRef.value.show(record, mchNo)
    }

    // 账户操作
    function ifCOdeOpFunc(recordId, selectIfCode){

      currentIfCodeOpComponentRef.value.show(recordId)
    }

    function detailFunc (recordId: any) { // 商户详情页
      infoDetail.value.show(recordId)
    }

</script>
<style>
.icon-style{
 
 /* background-color: black; */
 border-radius: 5px;
 padding-left: 2px;
 padding-right: 2px;
}
.icon{
 width: 15px;
 height: 14px;
 margin-bottom: 3px;
}
</style>