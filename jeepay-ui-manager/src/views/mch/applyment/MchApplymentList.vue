<template>
  <page-header-wrapper>
    <!-- 列表页 -->
    <a-card v-show=" !vdata.currentApplyPage.component" class="table-card">
      <JeepaySearchForm :searchFunc="searchFunc" :resetFunc="resetFunc">
        <!-- 时间搜索控件 -->
        <JeepayDateRangePicker
          ref="dateRangePicker"
          v-model:value="vdata.searchData['queryDateRange']"
          customDateRangeType="date"
        />
        <jeepay-text-up v-model:value="vdata.searchData['unionSearchId']" :placeholder="'系统/渠道申请单号'" />
        <jeepay-text-up v-if="$hasAgentEnt()" v-model:value="vdata.searchData['agentNo']" :placeholder="'代理商号'" />
        <JeepaySearchInfoInput v-model:value="vdata.searchData.mchNo" placeholder="商户号" :textUpStyle="true" :mchNoAndName="true" showType="MCH" />


        <jeepay-text-up v-model:value="vdata.searchData['mchFullName']" :placeholder="'进件商户名'" />

        <JeepaySelect v-model:value="vdata.searchData.merchantType" placeholder="商户类型">
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="1">小微</a-select-option>
          <a-select-option value="2">个体</a-select-option>
          <a-select-option value="3">企业</a-select-option>
        </JeepaySelect>

        <JeepaySelect v-model:value="vdata.searchData.state" placeholder="进件状态">
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="0">草稿</a-select-option>
          <a-select-option value="1">审核中</a-select-option>
          <a-select-option value="2">进件成功</a-select-option>
          <a-select-option value="3">驳回待修改</a-select-option>
          <a-select-option value="4">待验证</a-select-option>
          <a-select-option value="5">待签约</a-select-option>
          <a-select-option value="7">等待预审</a-select-option>
          <a-select-option value="8">预审拒绝</a-select-option>
        </JeepaySelect>

        <JeepaySelect v-model:value="vdata.searchData.ifCode" placeholder="支付接口">
          <a-select-option value="">全部</a-select-option>
          <template v-for="(item) in vdata.ifCodeList" :key="item.ifCode">
            <a-select-option :value="item.ifCode">{{ item.ifName }}[{{ item.ifCode }}]</a-select-option>
          </template>
        </JeepaySelect>
      </JeepaySearchForm>


      <!-- 列表渲染 -->
      <JeepayTable
        ref="infoTable"
        :init-data="false"
        :req-table-data-func="reqTableDataFunc"
        :table-columns="tableColumns"
        :search-data="vdata.searchData"
        row-key="applyId"
      >
        <!-- 表格顶部按钮行插槽 -->
        <template #topBtnSlot>
          <a-button v-if="$access('ENT_MCH_APPLYMENT_ADD')" type="primary" @click="addFunc('')"><plus-outlined />发起进件</a-button>
        </template>

        <!-- body 渲染插槽 -->
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'state'">
            <a-badge v-if="record.state == 0" status="default" text="草稿" />
            <a-badge v-if="record.state == 1" status="warning" text="等待审核结果" />
            <a-badge v-if="record.state == 2" status="success" text="进件成功" /> 
            <a-badge v-if="record.state == 3" status="error" text="驳回待修改" /> 
            <a-badge v-if="record.state == 4" status="processing" text="待验证" /> 
            <a-badge v-if="record.state == 5" status="processing" text="待签约" /> 
            <a-badge v-if="record.state == 6" status="processing" text="签约完成" /> 
            <a-badge v-if="record.state == 7" status="processing" text="等待预审" /> 
            <a-badge v-if="record.state == 8" status="error" text="预审拒绝" /> 

            <a-tooltip v-if="record.applyErrorInfo && record.state != 2" :title="record.applyErrorInfo"><info-circle-outlined /></a-tooltip>

            <QrcodeOutlined v-if="record.state == 5 && record.ifCode === 'alipay'" style="font-size: 16px;margin-left: 10px;" @click="showQrImgFunc(record)" />
            <QrcodeOutlined
              v-if="(record.state == 4 || record.state == 5) && (record.ifCode === 'wxpay' || record.ifCode === 'sftpay')"
              style="font-size: 16px;margin-left: 10px;"
              @click="showQrImgFunc(record)"
            />
          </template>

          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 1 ? 'green' : 'orange'">
              {{ record.type === 1 ? '普通商户':'特约商户' }}
            </a-tag>
          </template>

          <template v-if="column.key === 'applyId'">
            <a v-if="$access('ENT_MCH_APPLYMENT_VIEW')" @click="detailFunc(record.applyId)"><b>{{ record.applyId }}</b></a>
            <b v-else>{{ record.applyId }}</b>
          </template>
          
          <template v-if="column.key === 'merchantType'">
            {{ record.merchantType === 1 ? '小微':record.merchantType === 2 ? '个体':record.merchantType === 3 ? '企业':'其他组织' }}
          </template>
          
          <template v-if="column.key === 'applyPageType'">
            <span v-if="record.applyPageType == 'PLATFORM_WEB'">运营平台系统</span>
            <span v-else-if="record.applyPageType == 'AGENT_WEB'">代理商系统</span>
            <span v-else-if="record.applyPageType == 'AGENT_APP'">{{ $SYS_NAME_MAP.AGENT_APP }}APP</span>
            <span v-else-if="record.applyPageType == 'AGENT_LITE'">{{ $SYS_NAME_MAP.AGENT_APP }}小程序</span>
            <span v-else-if="record.applyPageType == 'MCH_WEB'">商户系统</span>
            <span v-else-if="record.applyPageType == 'MCH_APP'">{{ $SYS_NAME_MAP.MCH_APP }}APP</span>
            <span v-else-if="record.applyPageType == 'MCH_LITE'">{{ $SYS_NAME_MAP.MCH_APP }}小程序</span>
            <span v-else>{{ record.applyPageType || '' }}</span>
          </template>

          <template v-if="column.key === 'operation'">
            <JeepayTableColumns>
              <!-- 运营平台特有：  等待系统预审核 -->
              <a-button v-if="$access('ENT_MCH_APPLYMENT_PRE_AUDIT') && record.state == 7" type="link" @click="showPreAuditModalFunc(record.applyId)">审核</a-button>

              <!-- 以下为： 运营， 代理商通用按钮 -->

              <a-button v-if="$access('ENT_MCH_APPLYMENT_VIEW')" type="link" @click="editOrViewFunc(record.applyId, true)">详情</a-button>
              <a-button v-if="$access('ENT_MCH_APPLYMENT_VIEW')" type="link" @click="detailFunc(record.applyId)">详细数据</a-button>
              <a-button v-if="$access('ENT_MCH_APPLYMENT_STATE_EDIT')" type="link" @click="stateEditFunc(record.applyId, record.state)">变更状态</a-button>
              <a-button v-if="$access('ENT_MCH_APPLYMENT_RATE') && (record.state == 2 || record.state == 6) " type="link" @click="rateUdpateFunc(record.applyId)">费率调整</a-button>
              <a-button v-if="$access('ENT_MCH_APPLYMENT_EDIT') && record.state == 0" type="link" @click="editOrViewFunc(record.applyId, false)">继续填写</a-button>
              <a-button v-if="$access('ENT_MCH_APPLYMENT_EDIT') && record.state == 3" type="link" @click="editOrViewFunc(record.applyId, false)">修改</a-button>
              <a-button v-if="$access('ENT_MCH_APPLYMENT_ADD')" type="link" @click="toCopySelectIfCodePage(record.applyId, record.mchNo)">副本</a-button>
              <a-button v-if="$access('ENT_MCH_APPLYMENT_DELETE')" type="link" style="color: red" @click="delFunc(record.applyId)">删除</a-button>

           
              <!-- 审核中、 待验证、 签约完成 -->
              <a-button
                v-if="$access('ENT_MCH_APPLYMENT_GET_INFO') && (record.state == 1 || record.state == 4 || record.state == 5)"
                type="link" 
                @click="queryChannelState(record.applyId, record.state)"
              >
                获取最新结果
              </a-button>

              <!-- 进件成功后可发起 参数配置 -->
              <a-button v-if="$access('ENT_MCH_APPLYMENT_PAY_CONFIG') && record.state == 2" type="link" @click="appConfigDrawerRef.show(record.applyId)">参数配置</a-button>

              <!-- 1审核中、 2进件成功、 4待验证、 5待签约、 6签约完成/审核成功 -->
              <a-button
                v-if="$access('ENT_MCH_APPLYMENT_SIGN') && (record.state == 1 || record.state == 2 || record.state == 4 || record.state == 5 || record.state == 6)"
                type="link" 
                @click="nextBizsDrawerRef.show(record.applyId)"
              >
                签约开通
              </a-button>
            </JeepayTableColumns>
          </template>
        </template>
      </JeepayTable>

      <a-modal v-model:visible="vdata.qrCodeVisible" title="商户签约二维码" :footer="null" :width="250" @ok="() => vdata.qrCodeVisible = false">
        <QrcodeVue :value="vdata.confirmUrl" :size="200" />
      </a-modal>
      <!-- 微信签约弹窗 -->
      <a-modal v-model:visible="vdata.wxQrCodeVisible" title="二维码" :footer="null" :width="250" @ok="() => vdata.wxQrCodeVisible = false">
        <span>请超级管理员使用微信扫描二维码，根据页面指引完成签约</span>
        <QrcodeVue :value="vdata.confirmUrl" style="padding-top: 10px;" :size="200" />
      </a-modal>
      <!-- 收付通签约弹窗 -->
      <a-modal v-model:visible="vdata.sftQrCodeVisible" title="二维码" :footer="null" :width="250" @ok="() => vdata.sftQrCodeVisible = false">
        <span>请超级管理员使用微信扫描二维码，根据页面指引完成签约</span>
        <QrcodeVue :value="vdata.confirmUrl" style="padding-top: 10px;" :size="200" />
      </a-modal>
    </a-card>

    <!-- 定义组件分为： 第一步和第二步  -->
    <a-card>
      <component :is="vdata.currentApplyPage.component" ref="applyPageComponentRef" :listPageSearchMchNo="vdata.searchData.mchNo" @switchApplyPage="switchApplyPage" />
    </a-card>

    <!-- 参数配置 弹层 -->
    <AppConfigDrawer ref="appConfigDrawerRef" />

    <!-- 签约开通 弹层 -->
    <NextBizsDrawer ref="nextBizsDrawerRef" />

    <!-- 审核 弹层 -->
    <a-modal v-model:visible="vdata.showPreAuditModal" title="处理预审核申请单" width="30%" :confirmLoading="vdata.preAuditModalLoading" @ok="preAuditHandleOkFunc">
      <a-form>
        <a-form-item label="处理结果：">
          <a-radio-group v-model:value="vdata.preAuditResult.state">
            <a-radio :value="1">审核通过（提交到三方进件）</a-radio>
            <a-divider />
            <a-radio :value="8">审核拒绝, 商户重新更改</a-radio>
          </a-radio-group>
        </a-form-item>

        <a-form-item v-if="vdata.preAuditResult.state == 8" label="原因：">
          <a-textarea v-model:value="vdata.preAuditResult.applyErrorInfo" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>
    
    <!-- 状态变更 弹层 -->
    <a-modal v-model:visible="vdata.showStateEditModal" title="状态变更" width="30%" :confirmLoading="vdata.stateEditModalLoading" @ok="stateEditOkFunc">
      <a-alert style="margin-bottom: 20px;font-size: small;" type="warning" banner>
        <template #message>
          <span>变更状态功能仅用于应对状态查询出错或接口回调有问题的情况，请谨慎操作。</span>
        </template>
      </a-alert>
      <a-form>
        <a-radio-group v-model:value="vdata.stateEditInfo.state">
          <a-radio :value="0">草稿</a-radio>
          <a-radio :value="1">审核中</a-radio>
          <a-radio :value="2">进件成功</a-radio>
          <a-radio :value="3">驳回待修改</a-radio>
          <a-divider />
          <a-radio :value="4">待验证</a-radio>
          <a-radio :value="5">待签约</a-radio>
          <a-radio :value="6">签约完成/审核成功</a-radio>
          <a-divider />
          <a-radio :value="7">等待预审</a-radio>
          <a-radio :value="8">预审拒绝</a-radio>
          <a-divider />
        </a-radio-group>
        <a-form-item v-if="vdata.stateEditInfo.state == 3 || vdata.stateEditInfo.state == 8" label="原因：">
          <a-textarea v-model:value="vdata.stateEditInfo.applyErrorInfo" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>
  </page-header-wrapper>
  
  <!-- 详情页面组件  -->
  <InfoDetail ref="infoDetail" :callback-func="searchFunc" />

  <!-- 费率调整页面  -->
  <RateDrawer ref="rateDrawerRef" :callback-func="searchFunc" />
</template>
<script setup lang="ts">
import { API_URL_MCH_APPLYMENT_LIST, req, $getMchApplymentChannelState, API_URL_IFDEFINES_LIST, $applymentPreAudit, $applymentStateEdit } from '@/api/manage'
import {ref, reactive, getCurrentInstance, nextTick, provide, computed, onMounted } from 'vue'
import QrcodeVue from 'qrcode.vue'
import ApplySelectMchAndIfcode from '@/components/JeepayUIComponents/JeepayMchApplyment/JeepayMchApplymentSelectMchAndIfcode.vue'
import ApplyMchDetailInfoEntry from '@/components/JeepayUIComponents/JeepayMchApplyment/JeepayMchApplymentDetailInfoEntry.vue'
import AppConfigDrawer from './AppConfigDrawer.vue'
import NextBizsDrawer from './NextBizsDrawer.vue'
import InfoDetail from './Detail.vue'
import RateDrawer from './RateDrawer.vue'
import { useRoute } from 'vue-router'
const { $infoBox, $access, $hasAgentEnt, $SYS_NAME_MAP } = getCurrentInstance()!.appContext.config.globalProperties


/** 定义全部组件 **/
const allApplyPage = {
  'list': { name: '列表', component: null },
  'applySelectMchAndIfcode': { name: '选择商户及进件渠道', component: ApplySelectMchAndIfcode },
  'applyMchDetailInfoEntry':  { name: '填写进件资料', component: ApplyMchDetailInfoEntry }
}

// 动态组件
const applyPageComponentRef = ref()

const appConfigDrawerRef = ref()
const nextBizsDrawerRef = ref()
const infoDetail = ref()
const infoTable = ref()
const rateDrawerRef = ref()

let tableColumns = reactive([
  { key: 'applyId', title: '申请单号', dataIndex: 'applyId', },
  { key: 'ifName', title: '渠道', dataIndex: 'ifName' , },
  { key: 'merchantType', title: '商户类型', dataIndex: 'merchantType' },
  { key: 'mchFullName', title: '进件商户名', dataIndex: 'mchFullName' ,},
  { key: 'agentNo', title: '代理商号', dataIndex: 'agentNo', agentEntCol: true, },
  { key: 'mchNo', title: '商户号', dataIndex: 'mchNo' , },
  { key: 'isvNo', title: '服务商号', dataIndex: 'isvNo'},
  { key: 'state', title: '提交状态' },
  { key: 'applyPageType', title: '来源',},
  { key: 'createdAt', dataIndex: 'createdAt', title: '创建时间',},
  { key: 'lastApplyAt', dataIndex: 'lastApplyAt', title: '最后提交', },
  { key: 'operation', title: '操作',  fixed: 'right', align: 'center'}
])


let vdata : any = reactive({

  searchData: { queryDateRange: '' }, // 搜索条件

  currentApplyPage: allApplyPage.list, // 当前的步骤组件  null表示列表页
  backupApplyPage: null, // 备份： 用作快速恢复

  mchApplymentData: { }, //商户进件资料
  isView: false, // 是否预览模式

  ifCodeList: [],

  showPreAuditModal: false,  // 是否显示预审核弹层
  preAuditModalLoading: false,  // loading 
  preAuditResult: {}, // 预审核结果 

  copyInfoSourceApplyId: '',  // 副本资料 
  stateEditInfo: {}, // 状态修改结果 
})

  
onMounted(() => {
  vdata.searchData['mchNo'] = useRoute().query.mchNo
   if($access('ENT_PC_IF_DEFINE_LIST')){
      req.list(API_URL_IFDEFINES_LIST, {state:1, isSupportApplyment: 1}).then((res) => {
        vdata.ifCodeList = res
      })
   }
  searchFunc()
})


// 向所有子组件注入参数 (子组件可直接更改此值)
provide('mchApplymentData', computed( ()=> vdata.mchApplymentData) )
provide('isView', computed( ()=> vdata.isView) )

// 向所有子组件注入参数： 配置模式： mgrApplyment / agentApplyment / mchApplyment
provide('configMode', 'mgrApplyment')

// 向所有子组件注入参数 副本资料来源ID
provide('copyInfoSourceApplyId', computed( ()=> vdata.copyInfoSourceApplyId) )

    // 请求table接口数据
  function reqTableDataFunc(params: any) {
      return req.list(API_URL_MCH_APPLYMENT_LIST, params)
  }

   // 点击【查询】按钮点击事件
  function searchFunc () {
      infoTable.value.refTable(true)
  }

// 切换步骤： 不清空数据
function switchApplyPage(page){
  vdata.backupApplyPage = vdata.currentApplyPage
  vdata.currentApplyPage = allApplyPage[page]

  if(vdata.currentApplyPage && vdata.currentApplyPage.component){
    nextTick(() => { applyPageComponentRef.value.pageRender() })
  }else{

      //列表页
      searchFunc() // 刷新

  }
}


// 点击【发起进件】的操作
function addFunc(copyInfoSourceApplyId = ''){

  vdata.copyInfoSourceApplyId = copyInfoSourceApplyId

  vdata.backupApplyPage = null // 再次点击进件将无法再次恢复

  //进件数据重置
  vdata.mchApplymentData = {}
  vdata.isView = false
  switchApplyPage('applySelectMchAndIfcode')

}

  // 修改资料 然后重新发起进件操作 
function editOrViewFunc(applyId, isView){

  vdata.copyInfoSourceApplyId = '' // 副本清空。 

  vdata.backupApplyPage = null // 再次点击进件将无法再次恢复
  vdata.isView = isView

  req.getById(API_URL_MCH_APPLYMENT_LIST, applyId, { originData: vdata.isView?'0':'1' } ).then(res => {
    let { applyId, channelApplyNo, mchNo, ifCode, applyDetailInfo, applyErrorInfo, state } = res
    vdata.mchApplymentData = {applyId, channelApplyNo, mchNo, ifCode, applyDetailInfo, applyErrorInfo, state}
    switchApplyPage('applyMchDetailInfoEntry')
  })

}

// 查询最新状态
function queryChannelState(applyId, currState){
  $getMchApplymentChannelState(applyId).then(res => {
      if(currState != res.state){
        $infoBox.message.success('状态已更新')
        searchFunc() // 更新列表
      }else{
        $infoBox.message.info('状态无变化')
      }
  })
}

function detailFunc (recordId: any) { // 进件详情页

  vdata.copyInfoSourceApplyId = '' // 清空副本信息

  infoDetail.value.show(recordId)
}

// 恢复上一次步骤
function recoveryApplyPage(){
  vdata.currentApplyPage = vdata.backupApplyPage
}

// 获取下拉框组件
const ifCodeRef = ref()
const stateRef = ref()
let isReset = ref(0) // 下拉搜索框是否重置
const dateRangePicker = ref()

// 清空搜索项
const resetFunc = () => { 
  isReset.value++ // 下拉搜索框重置
  dateRangePicker.value.returnSelectModel()
  vdata.searchData= {}
}

// 显示二维码图片
function showQrImgFunc(record){
  if (record.ifCode == 'wxpay') {
    vdata.wxQrCodeVisible = true
  }else if (record.ifCode == 'sftpay') {
    vdata.sftQrCodeVisible = true
  }else if (record.ifCode == 'fuioupay') {
    vdata.qrCodeVisible = true
    vdata.confirmUrl = JSON.parse(record.applyErrorInfo).signUrl
    return
  }else {
    vdata.qrCodeVisible = true
  }
  vdata.confirmUrl = record.applyErrorInfo
}


// 显示弹层
function showPreAuditModalFunc (recordId) {

  vdata.copyInfoSourceApplyId = '' // 清空副本信息

  vdata.showPreAuditModal = true
  vdata.preAuditResult = { applyId: recordId }
}

// 预审核结果 
function preAuditHandleOkFunc(){

   if(!vdata.preAuditResult.state){
    return $infoBox.message.error('请选择审核结果')
  }

  if( (vdata.preAuditResult.state == 8 ) && !vdata.preAuditResult.applyErrorInfo){
    return $infoBox.message.error('请填写拒绝原因')
  }

  vdata.preAuditModalLoading = true
  $applymentPreAudit(vdata.preAuditResult.applyId, vdata.preAuditResult).then((res) => {
    vdata.showPreAuditModal = false
    $infoBox.message.success('处理完成')
    infoTable.value.refTable(true)
  }).finally(() => {
    vdata.preAuditModalLoading = false
  })

}

// 删除进件资料
function delFunc (recordId: any) {
  $infoBox.confirmDanger('确认删除？', '该操作将删除该条商户进件资料', () => {
    req.delById(API_URL_MCH_APPLYMENT_LIST, recordId).then((res: any) => {
      infoTable.value.refTable(true)
      $infoBox.message.success('删除成功')
    })
  })
}

// 副本 copySourceApplyId : 需要copy的资料来源。 
function toCopySelectIfCodePage(copySourceApplyId, mchNo){

  vdata.searchData.mchNo = mchNo
  addFunc(copySourceApplyId)

}

// 显示弹层
function stateEditFunc (recordId, state) {
  vdata.showStateEditModal = true
  vdata.stateEditInfo = { applyId: recordId, state: state,  applyErrorInfo: ''}
}


// 状态变更 
function stateEditOkFunc(){

  if(vdata.preAuditResult.state === ''){
    return $infoBox.message.error('请选择审核结果')
  }

  if( (vdata.stateEditInfo.state == 8 ) && !vdata.stateEditInfo.applyErrorInfo){
    return $infoBox.message.error('请填写拒绝原因')
  }

  vdata.stateEditModalLoading = true
  $applymentStateEdit(vdata.stateEditInfo.applyId, vdata.stateEditInfo).then((res) => {
    vdata.showStateEditModal = false
    $infoBox.message.success('处理完成')
    infoTable.value.refTable(true)
  }).finally(() => {
    vdata.stateEditModalLoading = false
  })

}

function rateUdpateFunc (recordId: any) { // 费率更改页面
  rateDrawerRef.value.show(recordId)
}

</script>
