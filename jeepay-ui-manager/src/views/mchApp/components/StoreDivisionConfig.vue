<!-- 模板 -->
<template>
  <div class="store-division">
    <p class="title">门店分账配置</p>
    <a-button danger size="small" @click="deleteFunc"><delete-outlined />删除配置</a-button>
  </div>
 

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
    <a-form-item v-if="!vdata.saveObject.storeId" label="选择门店" name="storeId" @click="selectMchStoreFunc">
      <div class="template">
        <img src="@/assets/svg/channel/channel-search.svg" alt="">请选择门店
      </div>
    </a-form-item>
    <template v-else>
      <a-form-item label="选择门店">
        <div class="modeId-box">
          <div class="modeId">
            <div class="left">{{ vdata.saveObject.storeName }}</div>
            <div class="right">{{ vdata.saveObject.storeId }}</div>
          </div>
          <a-button type="link" style="padding: 0px 20px" @click="selectMchStoreFunc">重新选择</a-button>
        </div>
      </a-form-item>
    </template>
      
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

  <!-- 分账模板列表 -->
  <JeepayModelSelectDivisionTemplate ref="divisionTemplateRef" @selectFinishFunc="selectDivisionTemplateFinshFunc" />
  <!-- 选择门店组件 -->
  <JeepayModelMchStoreInfoList ref="jeepayModelStoreListRef" :mchNo="vdata.saveObject.mchNo" @selectFinishFunc="selectMchStoreFinishFunc" />
  <!-- 保存模版后，父组件需要重新查一下分账模版 -->
  <TemplateEdit ref="templateEditRef" @save="getAutoConfigInfo" />
</template>

<script setup lang='ts'>
import { reactive, ref, getCurrentInstance, defineProps, defineEmits, watch, onMounted } from 'vue'
import { API_URL_MCH_STORE_LIST, API_URL_DIVISION_TEMPLATE, req, reqLoad, API_URL_MCH_CONFIG, } from '@/api/manage'
import TemplateEdit from '@/views/division/template/AddOrEdit.vue'

// 获取全局函数
const { $infoBox, $getOriginIfCode } = getCurrentInstance()!.appContext.config.globalProperties
const $emit = defineEmits(['changeFunc'])

const divisionTemplateRef = ref()
const templateEditRef = ref()
const formRef = ref()
const jeepayModelStoreListRef = ref()

const props:any = defineProps({
  storeDivisionPassage: { type: Object, default:  () => {} }
})

const vdata:any = reactive({
  saveObject: props.storeDivisionPassage,

  channelCode: '', // 渠道号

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
    storeId: [{ required: true, message: '请选择门店' }],
    templateId: [{ required: true, message: '请选择分账模板' }],
    amountLimit: [{ required: true, message: '请输入最低订单金额' }],
  }
})

onMounted(() => {
  processPassageInfo()
})

watch(() => props.storeDivisionPassage, (newVal, oldVal) => {
  vdata.saveObject = newVal
  processPassageInfo()
})
function processPassageInfo() {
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
  if (vdata.saveObject.storeId) {
    req.getById(API_URL_MCH_STORE_LIST, vdata.saveObject.storeId).then((res) => {
      vdata.saveObject.storeName = res.storeName
    })
  }
}

// 保存配置
const getStoreDivisionConfigFunc = () => {
  return formRef.value.validate().then(() => {
    // 分账规则
    Object.keys(vdata.divisionRules).forEach(r => {
      if (vdata.saveObject[r]) {
        vdata.divisionRules[r] = vdata.saveObject[r]
      }
    })
    vdata.saveObject.divisionRules = JSON.stringify(vdata.divisionRules || '{}')
    return vdata.saveObject
  })
}
// 删除配置
const deleteFunc = () => {
  vdata.saveObject.method = 'delete'
  $emit('changeFunc', vdata.saveObject)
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

// 打开选择分账模板弹层
function selectMchStoreFunc() {
  jeepayModelStoreListRef.value.show()
}
function selectMchStoreFinishFunc(res) {
  vdata.saveObject.storeId = res[0]
  if (vdata.saveObject.storeId) {
    req.getById(API_URL_MCH_STORE_LIST, vdata.saveObject.storeId).then((res) => {
      vdata.saveObject.storeName = res.storeName
    })
  }

  jeepayModelStoreListRef.value.close()
}
// 打开选择分账模板弹层
function selectDivisionTemplateFunc() {
  divisionTemplateRef.value.show(vdata.saveObject.templateId, vdata.saveObject.mchNo, vdata.saveObject.ifCode)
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
    vdata.autoTemplateInfo = res // 分账模版信息
    vdata.autoTemplateInfo.autoDivisionRules = JSON.parse(res.autoDivisionRules) // 分账模版信息
    vdata.autoTemplateInfo.templateReceiverRelas = JSON.parse(res.templateReceiverRelas) // 分账模版信息

    vdata.selectedTempplateName = res.templateName
    getRateAndAmount(vdata.autoTemplateInfo.templateReceiverRelas) // 计算总分账金额、比例
  })
}

defineExpose({ getStoreDivisionConfigFunc })

</script>
<style scoped lang='less'>
.store-division {
  width: 100%;
  display: flex;
  justify-content: space-between;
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