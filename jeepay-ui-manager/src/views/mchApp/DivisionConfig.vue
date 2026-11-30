<!-- 模板 -->
<template>
  <a-drawer
    v-model:visible="vdata.visible"
    :maskClosable="false"
    class="custom-class"
    title="应用分账配置"
    placement="right"
    :width="$mobile() ? '80%' : '70%'"
    :bodyStyle="{ padding: 0 }"
  >
    <div class="drawer-content">
      <!-- 搜索 -->
      <div class="channel-box">
        <a-input v-model:value="vdata.searchIfName" class="search" allowClear placeholder="搜索渠道">
          <template #suffix>
            <a-tooltip title="搜索">
              <search-outlined style="color: #333333" @click="searchIfCodeList" />
            </a-tooltip>
          </template>
        </a-input>

        <!-- 渠道列表 -->
        <div class="channel-list">
          <div 
            v-for="item in vdata.channelList"
            :key="item"
            class="channel-item"
            :class="{ 'select-item': vdata.saveObject.ifCode == item.ifCode }"
            @click="selectedIfCodeFunc(item)"
          > 
            <div class="img-box" :style="{ 'background': item.bgColor }">
              <img :src="item.icon || '@/assets/svg/user.svg'" alt="" class="channel-img">
            </div>
            <div class="channel-name">
              <p>
                {{ item.ifName }}
                <a-tag v-if="item.divisionMode == 1" color="#ddf1ed"><span style="color: #009927">自</span></a-tag>
                <a-tag v-if="item.divisionMode == 2" color="#f7eae5"><span style="color: #bf4d26">手</span></a-tag>
              </p>
              <p>{{ item.ifCode }}</p>
            </div>
            <a-radio :checked="vdata.saveObject.ifCode == item.ifCode" />
          </div>

          <p class="empty">暂无更多可选渠道</p>
        </div>
      </div>

      <!-- 渠道配置  {{ vdata.channelName }} -->
      <div v-if="vdata.channelName" class="channel-config">
        <div class="channel-config-card">
          <p class="title">默认配置</p>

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
            <a-form-item label="分账模式" name="divisionMode">
              <a-radio-group v-model:value="vdata.saveObject.divisionMode">
                <a-radio :value="0">不分账</a-radio>
                <a-radio :value="1">自动分账</a-radio>
                <a-radio :value="2">手动分账</a-radio>
              </a-radio-group>

              <br>
              <br>
              <a-checkbox
                style="margin-top: 20px;"
                :checked="vdata.saveObject.isApiFirst == 1"
                @change="(e) => vdata.saveObject.isApiFirst = e.target.checked ? 1 : 0 "
              >
                以接口指定为准
              </a-checkbox>
              <p style="margin-top: 20px; color: rgba(0, 0, 0, 0.50) ">
                当以接口指定为准勾选后，接口下单传入的分账模式优先级更高；
                <br>
                未勾选时或接口下单未指定分账模式时，则以此配置为准。
              </p>
            </a-form-item>

            <!-- 自动分账 -->
            <template v-if="vdata.saveObject.divisionMode == 1">
              <a-form-item v-if="!vdata.saveObject.templateId" label="分账模板" name="templateId" @click="selectDivisionTemplateFunc">
                <div class="template">
                  <img src="@/assets/svg/channel/channel-search.svg" alt="">
                  请选择分账模板
                </div>
              </a-form-item>

              <template v-else>
                <a-form-item label="分账模板ID">
                  <div class="modeId-box">
                    <div class="modeId">
                      <div class="left">{{ vdata.selectedTempplateName }}</div>
                      <div class="right">{{ vdata.saveObject.templateId }}</div>
                    </div>
                    <a-button type="link" style="padding: 0px 20px" @click="selectDivisionTemplateFunc">重新选择</a-button>
                  </div>
                </a-form-item>
      
                <template v-if="vdata.saveObject.templateId">
                  <div class="template-title">
                    <p>自动分账规则与接收方</p>
                    <a-button type="link" style="padding: 0px 20px" @click="editTemplateFunc"><edit-outlined />编辑此模板</a-button>
                  </div>

                  <div v-if="vdata.autoTemplateInfo.autoDivisionRules" class="template-time-amount">
                    <p>最低分账订单金额：<span>{{ (vdata.autoTemplateInfo.autoDivisionRules.amountLimit / 100).toFixed(2) }}元</span></p>
                    <p>订单分账时间：<span>订单支付成功后，{{ (vdata.autoTemplateInfo.autoDivisionRules.delayTime / 60).toFixed(0) }}分钟</span></p>
                  </div>

                  <p>分账接收方：</p>
                  <a-table :dataSource="vdata.autoTemplateInfo.templateReceiverRelas" :columns="vdata.autoTemplateInfoColumn" :bordered="false" :pagination="false" />

                  <p>
                    总分账金额、比例：
                    <a-tag color="#f6f4fe"><span style="color: #654be9">{{ vdata.allAmount }}元</span></a-tag>
                    <a-tag color="#fef3f5"><span style="color: #e93754">{{ vdata.allRate }}%</span></a-tag>
                  </p>
                </template>
              </template>
            </template>
  
            <!-- 手动分账 -->
            <template v-if="vdata.saveObject.divisionMode == 2">
              <a-form-item label="最低订单金额" name="amountLimit">
                <a-input-number
                  v-model:value="vdata.saveObject.amountLimit"
                  style="width: 200px"
                  :min="0.01"
                  :step="0.01"
                  :precision="2"
                  addonAfter="元"
                  placeholder="请输入"
                />
                <div style="color: rgba(0, 0, 0, 0.4);padding-top: 2px;">当订单金额 > 此金额时，可手动分账，否则不分账</div>
              </a-form-item>
            </template>
          </a-form>
        </div>
        
        <template v-for="(item, index) in vdata.storeDiviPassageArr" :key="index">
          <div class="channel-config-card">
            <StoreDivisionConfig :ref="(el) => handleRefMap(el, index)" :storeDivisionPassage="item" @changeFunc="updateStoreDivisionPassage" />
          </div>
        </template>

        <div class="add-store-config">
          <a-button class="store-btn" @click="addStorePassageFunc"><plus-outlined />添加门店分账配置</a-button>
        </div>
      </div>
    </div>

    <div class="drawer-btn-center">
      <a-button type="primary" style="padding: 0px 30px" html-type="submit" @click="saveFunc">保存</a-button>
    </div>

    <!-- 分账模板列表 -->
    <JeepayModelSelectDivisionTemplate ref="divisionTemplateRef" @selectFinishFunc="selectDivisionTemplateFinshFunc" />

    <!-- 保存模版后，父组件需要重新查一下分账模版 -->
    <TemplateEdit ref="templateEditRef" @save="getAutoConfigInfo" />
  </a-drawer>
</template>

<script setup lang='ts'>
import { reactive, ref, getCurrentInstance, nextTick } from 'vue'
import { API_URL_DIVISION_PASSAGE, API_URL_DIVISION_TEMPLATE, req, reqLoad, $divisionPassageIfCodes, API_URL_MCH_CONFIG, } from '@/api/manage'
import TemplateEdit from '@/views/division/template/AddOrEdit.vue'
import StoreDivisionConfig from './components/StoreDivisionConfig.vue'
import { getCurrentDatetime } from '@/utils/util'

// 获取全局函数
const { $infoBox, $getOriginIfCode, $mobile } = getCurrentInstance()!.appContext.config.globalProperties


const divisionTemplateRef = ref()
const templateEditRef = ref()
const formRef = ref()

const vdata:any = reactive({
  appId: '', // 外层列表带入的信息
  mchNo: '', // 外城列表带入的信息

  visible: false,
  searchIfName: '',
  channelList: [],
  saveObject: {},

  channelName: '', // 渠道名字
  channelCode: '', // 渠道号

  storeDiviPassageArr: [], // 门店分账配置数组

  autoTemplateInfo: {}, // 分账模版信息
  autoTemplateInfoColumn: [ // 分账接收人列表 字段
    {title: '分账接收方账户名称',  dataIndex: 'accName', key: 'accName', align: 'left' },
    {title: '分账接收方别名',  dataIndex: 'receiverAlias', key: 'receiverAlias', align: 'left'  },
    {title: '分账接收方账号',  dataIndex: 'accNo', key: 'accNo', align: 'left'  },
    {title: '分账方式',  dataIndex: 'divisionType', key: 'divisionType',  align: 'left',
      customRender: function(info) {
        const resText = info.text === 'RATE' ? '入账比例' : '固定金额'
        return resText
      }
    },
    {title: '分账金额、比例',  dataIndex: 'divisionProfit', key: 'divisionProfit', align: 'center',
      customRender: function(info) {
        const resText = info.record.divisionType === 'RATE' ? (info.text + '%') : (info.text + '元')
        return resText
      }
    },
  ],
  allRate: 0, // 总分账比例
  allAmount: 0, // 总分账金额

  autoFlag: false, // 自动分账是否可用

  // 分账规则
  divisionRules: {
    amountLimit: undefined
  },

  rules: {
    divisionMode: [{ required: true, message: '请选择分账模式' }],
    templateId: [{ required: true, message: '请选择分账模板' }],
    amountLimit: [{ required: true, message: '请输入最低订单金额' }],
  }
})

// 信息重置
const reset = () => {
  vdata.saveObject = {
    appId: vdata.appId,
    mchNo: vdata.mchNo,
    ifCode: vdata.channelCode,
    isApiFirst: 0, // 1开  0关  默认开
  }
}

// 开启抽屉
const show = (appId, mchNo) => {
  vdata.appId = appId // 外层列表带入的信息
  vdata.mchNo = mchNo // 外层列表带入的信息

  vdata.visible = true // 开启抽屉
  
  vdata.searchIfName = '' // 重置渠道名
  vdata.channelName = '' // 重置搜索
  vdata.channelCode = '' // 重置渠道号

  reset() // 重置渠道配置信息

  searchIfCodeList() // 请求渠道列表

  getAutoConfig() // 查询商户是否开启自动分账
}

// 查询商户是否开启自动分账
const getAutoConfig = () => {
  // 查询渠道是否开启自动分账按钮
  req.list(API_URL_MCH_CONFIG, {
  groupKey: 'divisionManage',
  mchNo: vdata.mchNo
  }).then(res => {
    // overrideAutoFlag 1：开启自动分账  0：关闭  (返回一个数组，固定取第一项，空数组默认不自动分账)
    if (res.length) {
      vdata.autoFlag = JSON.parse(res[0].configVal).overrideAutoFlag == 0
    } else {
      vdata.autoFlag = true
    }
  })
}

const fromRefMap = ref({})
const handleRefMap = (el, index) => {
  if (el) {
    fromRefMap.value[`storeDivisionConfigRef_${index}`] = el
  }
}
// 保存配置
const saveFunc = () => {
  let promiseArr = [] as any
  promiseArr.push(formRef.value.validate())

  for (let index = 0; index < vdata.storeDiviPassageArr.length; index++) {
    promiseArr.push(fromRefMap.value[`storeDivisionConfigRef_${index}`].getStoreDivisionConfigFunc())
  }

  Promise.all(promiseArr).then((res) => {

    // 分账规则
    Object.keys(vdata.divisionRules).forEach(r => {
      if (vdata.saveObject[r]) {
        vdata.divisionRules[r] = vdata.saveObject[r]
      }
    })
    vdata.saveObject.divisionRules = JSON.stringify(vdata.divisionRules || '{}')
    res[0] = JSON.parse(JSON.stringify(vdata.saveObject))

    req.add(API_URL_DIVISION_PASSAGE, { divisionConfigs: JSON.stringify(res) }).then(res => {
      $infoBox.message.success('保存成功')
    })
  })
  
}
const editTemplateFunc = () => {
  templateEditRef.value.show(vdata.saveObject)
}

// 计算总分账金额、比例
const getRateAndAmount = (list) => {
  // 先重置
  vdata.allRate = 0
  vdata.allAmount = 0

  list.forEach(item => {
    if (item.divisionType === 'RATE') {
      vdata.allRate += parseFloat(item.divisionProfit)
    } else {
      vdata.allAmount += parseFloat(item.divisionProfit)
    }
  })
}

// 查询单个分账通道
const queryPassage = () => {
  vdata.storeDiviPassageArr = []
  // 查询渠道配置信息
  req.getById(API_URL_DIVISION_PASSAGE, vdata.saveObject.appId+'/'+vdata.saveObject.ifCode, undefined).then(res => {
    const newItems = [] as any
    const uniqueKey = getCurrentDatetime()
    if (res && res.length > 0) {
      res.forEach(item => {
        if (!item.storeId) {
          vdata.saveObject = item
        }else {
          item.uniqueKey = uniqueKey + '_' + item.id
          newItems.push(item)
        }
      })

      if (vdata.saveObject.divisionRules) {
        const divisionRules = JSON.parse(vdata.saveObject.divisionRules)
        // 分账规则
        Object.keys(vdata.divisionRules).forEach(r => {
          if (divisionRules[r]) {
            vdata.saveObject[r] = divisionRules[r]
          }
        })
      }

      if (vdata.saveObject.templateId) {
        getAutoConfigInfo()
      }

      // 门店配置
      vdata.storeDiviPassageArr = newItems
    } else {
      // 若查不到信息则重置渠道配置信息
      reset()
    }
  })
}

// 搜索渠道
const searchIfCodeList = () => {
  $divisionPassageIfCodes({
    appId: vdata.saveObject.appId, ifCodeOrName: vdata.searchIfName
  }).then(bizRes => {
    vdata.channelList = bizRes

    // 查询所有已配置通道
    req.list(API_URL_DIVISION_PASSAGE, { appId: vdata.saveObject.appId, pageSize: -1 }).then(res => {
      if (res && res.records) {
        vdata.channelList.forEach(channel => {
          const passage = res.records.find(passage => passage.ifCode == channel.ifCode && !passage.storeId)
          if (passage) {
            channel.divisionMode = passage.divisionMode
          }
        })
      }
    })
  })
}
// 切换渠道
const selectedIfCodeFunc = (info) => {
  vdata.channelName = info.ifName
  vdata.channelCode = info.ifCode

  vdata.saveObject.ifCode = info.ifCode
  
  queryPassage()

  // 清除表单校验项
  if (formRef.value) formRef.value.clearValidate()
}
// 打开选择分账模板弹层
function selectDivisionTemplateFunc() {
  if (!vdata.saveObject.ifCode) {
    return $infoBox.message.error('请先选择支付渠道')
  }
  
  divisionTemplateRef.value.show(vdata.saveObject.templateId, vdata.mchNo, vdata.saveObject.ifCode)
}

// 分账模板选择完成事件
const selectDivisionTemplateFinshFunc = (res) => {
  if (!res.templateId) return
  vdata.saveObject.templateId = res.templateId
  
  getAutoConfigInfo()
}

// 查询 自动分账信息
const getAutoConfigInfo = () => {
  vdata.autoTemplateInfo = {}
  vdata.selectedTempplateName = ''
  req.getById(API_URL_DIVISION_TEMPLATE, vdata.saveObject.templateId).then(res => { 
    if ($getOriginIfCode(vdata.saveObject.ifCode) == 'yeepay' && JSON.parse(res.templateReceiverRelas)[0].channelAccnoScene != 'ORDER') {
      $infoBox.message.error('模板[' + res.templateName + '(' + vdata.saveObject.templateId +')]包含不可用的接收方，请更换模板')
      vdata.saveObject.templateId = ''
      return false
    }
    vdata.selectedTempplateName = res.templateName
    vdata.autoTemplateInfo = res // 分账模版信息
    vdata.autoTemplateInfo.autoDivisionRules = JSON.parse(res.autoDivisionRules) // 分账规则信息
    vdata.autoTemplateInfo.templateReceiverRelas = JSON.parse(res.templateReceiverRelas) // 分账接收方信息
    getRateAndAmount(vdata.autoTemplateInfo.templateReceiverRelas) // 计算总分账金额、比例
  })
}
// 增加门店分账配置
function addStorePassageFunc() {
  vdata.storeDiviPassageArr.push({ uniqueKey: getCurrentDatetime(), ifCode: vdata.saveObject.ifCode, mchNo: vdata.mchNo, appId: vdata.appId })
}
function updateStoreDivisionPassage(storeDiviPassage) {
  const index = vdata.storeDiviPassageArr.findIndex(r => r.uniqueKey == storeDiviPassage.uniqueKey)
  vdata.storeDiviPassageArr.splice(index, 1)
  /*if (storeDiviPassage.method == 'delete') {
    if (storeDiviPassage.id) {
      if (!storeDiviPassage.storeId) {
        return $infoBox.message.error('门店不存在')
      }

      $infoBox.confirmDanger('确认', '确定删除当前门店分账配置？删除后该门店下订单分账将使用默认配置。', () => {
        req.delById(API_URL_DIVISION_PASSAGE, storeDiviPassage.id).then(res => {
          $infoBox.message.success('删除成功')
          vdata.storeDiviPassageArr.splice(index, 1)
        })
      })
    }else {
      vdata.storeDiviPassageArr.splice(index, 1)
    }
  }*/
}

defineExpose({ show })

</script>
<style scoped lang='less'>

.drawer-content {
  min-width: 700px;
  display: flex;
  min-height: 100%;
  height:  auto;
  background-color: #ececec;

  // 渠道列表
  .channel-box {
    width: 260px;
    min-width: 200px;
    flex-direction: column;
    border-right: 1px solid #f0f0f0;
    // height: 100%;
    overflow-y: auto;
    background-color: #fff;

    .channel-list {
      border-top: 1px solid #f0f0f0;
      box-sizing: border-box;
      padding: 10px;

      .channel-item {
        box-sizing: border-box;
        padding: 10px;

        display: flex;
        align-items: center;
        margin-bottom: 15px;
        border-radius: 10px;

        &:hover {
          cursor: pointer;
        }

        .img-box {
          width: 46px;
          height: 46px;
          background-color: #fff;
          
          display: flex;
          justify-content: center;
          align-items: center;

          border-radius: 5px;
          border: 1px solid #eef0f3;

          .channel-img {
            width: 25px;
            height: 25px;
          }
        }
        .channel-name {
          flex: 1;
          display: flex;
          flex-direction: column;
          margin: 0 8px;

          p {
            padding: 0;
            margin: 0;
          }
        }
      }

      .select-item {
        background-color: #f2f7ff;
      }
    }
  }

  // 渠道配置
  .channel-config {
    box-sizing: border-box;
    margin: 15px;
    flex: 1;
    padding-bottom: 60px;

    .channel-config-card {
      background-color: #fff; 
      padding: 20px 35px;
      border-radius: 8px;
      margin-bottom: 10px;
    }

    .add-store-config {
      width: 100%;
      display: flex;
      justify-content: center;

      .store-btn {
        padding: 0 60px;
        height: 40px;
        background-color: #ceddf4;
        border-color: #ceddf4;
        color: #0b68fe;

        &:hover {
          border-color: #0b68fe;
        }
      }
    }

    .title {
      font-weight: 600;
      color: #000;
      margin-bottom: 30px;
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
  }

  // 空提示
  .empty {
    text-align: center;
    color: #bfbfbf;
  }
}

// 搜索框去掉边框与选中样式
.search {
  padding: 5px 15px;
  margin: 3px 0;
}
:deep(.ant-input-affix-wrapper) {
  border: none;
  outline: none;
}

:deep(.ant-input-affix-wrapper-focused) {
  border-right-width: 0px !important;
  box-shadow: 0 0 0 0 
}

// 分账模版ID
.modeId-box {
  display: flex;
  align-items: center;

  .modeId {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 5px 0;
    background-color: #f2f2f2;
    width: auto;
    border-radius: 8px;

    div {
      padding: 0 12px;
    }
    .left {
      border-right: 1px solid #dfdfdf;
      white-space: pre-wrap;
      word-wrap: break-word;
      word-break: break-all;
    }
    .right {
      white-space: pre-wrap;
      word-wrap: break-word;
      word-break: break-all;
    }
  }
}

// 自动分账接收方板块
.template-title {
  display: flex;
  justify-content: space-between;

  p {
    font-weight: 600;
    color: #000;
    margin-bottom: 30px;
  }
}

.template-time-amount {
  display: flex;
  justify-content: space-between;

  p {
    color: rgba(0, 0, 0, 0.65);
    span {
      color: #000
    }
  }
}

</style>