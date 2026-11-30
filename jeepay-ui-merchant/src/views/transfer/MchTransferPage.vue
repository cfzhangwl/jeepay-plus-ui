<template>
  <div>
    <a-card style="box-sizing:border-box;padding:30px">
      <!-- 选择下单的应用列表 -->
      <a-form>
        <div style="display:flex;flex-direction:row">
          <a-form-item label="" class="table-head-layout">
            <a-select v-model:value="vdata.reqData.appId" style="width:300px" @change="changeAppId">
              <a-select-option key="">请选择应用APPID</a-select-option>
              <a-select-option v-for="(item) in vdata.mchAppList" :key="item.appId">{{ item.appName }} [{{ item.appId }}]</a-select-option>
            </a-select>
          </a-form-item>
        </div>
      </a-form>

      <!-- 未配置支付方式提示框 -->
      <a-divider v-if="!vdata.reqData.appId">请选择应用APPID</a-divider>
      <a-divider v-else-if="vdata.ifCodeList.length == 0">该应用尚未配置任何通道</a-divider>
      <div v-else>
        <div style="width: 100%;" class="paydemo">
          <div class="paydemo-type-content">
            <div class="paydemo-type-name article-title">选择通道</div>
            <div class="paydemo-type-body">
              <template v-for="(item) in vdata.ifCodeList" :key="item.ifCode">
                <div :class="{ 'paydemo-type': true, 'color-change': true, 'this':(vdata.reqData.ifCode === item.ifCode) }" @click="changeCurrentIfCode(item.ifCode)">
                  <span class="color-change">{{ item.ifName }}</span>
                </div>
              </template>
            </div>
          </div>

          <div class="paydemo-form-item">
            <span>入账方式：</span>
            <a-radio-group v-model:value="vdata.reqData.entryType" style="display:flex">
              <div style="display:flex">
                <a-radio value="WX_CASH" :disabled="vdata.reqData.ifCode != 'wxpay'">微信零钱</a-radio>
                <a-radio value="ALIPAY_CASH" :disabled="vdata.reqData.ifCode != 'alipay' && vdata.reqData.ifCode != 'aliaqfpay'">支付宝余额</a-radio>
                <a-radio value="BANK_CARD" :disabled="vdata.reqData.ifCode != 'sumapay' && vdata.reqData.ifCode != 'aliaqfpay'">个人银行卡</a-radio>
                <a-radio value="BANK_CARD_CORPORATE" :disabled="vdata.reqData.ifCode != 'sumapay' && vdata.reqData.ifCode != 'aliaqfpay'">企业银行卡</a-radio>
                <a-radio value="CHANNEL_CASH" :disabled="vdata.reqData.ifCode != 'sumapay'">渠道预存账户</a-radio>
              </div>
            </a-radio-group>
          </div>

          <a-divider />
          <!-- 订单信息 -->
          <div class="paydemo-type-content">
            <div class="paydemo-type-name article-title">转账信息</div>
            <form v-if="vdata.reqData.ifCode != 'alipay'" class="layui-form">
              <div class="paydemo-form-item">
                <label>订单编号：</label><span id="payMchOrderNo">{{ vdata.reqData.mchOrderNo }}</span>
                <span class=" paydemo-btn" style="padding:0 3px" @click="randomOrderNo">刷新订单号</span>
              </div>
              <div class="paydemo-form-item">
                <span>转账金额(元)：</span>
                <a-input-number v-model:value="vdata.reqData.amount" :max="100000" :min="0.01" :precision="2" />
              </div>

              <a-row :gutter="24">
                <a-col :span="8">
                  <a-form-item label="收款账号">
                    <a-input v-model:value="vdata.reqData.accountNo" />
                    <a-button
                      v-if="$access('ENT_MCH_TRANSFER_CHANNEL_USER')"
                      v-show="vdata.reqData.entryType=='WX_CASH'"
                      size="small"
                      type="danger"
                      style="margin-top: 5px;"
                      @click="showChannelUserQR"
                    >
                      自动获取openID
                    </a-button>
                    <div style="margin-left: 10px; color: red">提示：【微信官方】需要填入对应应用收款方的openID</div>
                    <div style="margin-left: 10px; color: red"> 【支付宝官方】需要填入支付宝登录账号</div>
                  </a-form-item>
                </a-col>
              </a-row>
              <a-row :gutter="24">
                <a-col :span="8">
                  <a-form-item label="收款人姓名">
                    <a-input v-model:value="vdata.reqData.accountName" />
                    <div style="margin-left: 10px; color: red">提示： 填入则验证，否则不验证收款人姓名</div>
                  </a-form-item>
                </a-col>
              </a-row>
              <a-row :gutter="24">
                <a-col :span="8">
                  <a-form-item label="转账备注">
                    <a-input v-model:value="vdata.reqData.transferDesc" />
                  </a-form-item>
                </a-col>
              </a-row>

              <a-row v-if="(vdata.reqData.entryType == 'BANK_CARD' || vdata.reqData.entryType == 'BANK_CARD_CORPORATE') && vdata.reqData.ifCode == 'sumapay'" :gutter="24">
                <a-col :span="8">
                  <a-form-item label="银行编码">
                    <a-input v-model:value="vdata.reqData.channelExtra.bankCode" placeholder="请输入" />
                  </a-form-item>
                </a-col>
                <a-col :span="8">
                  <a-form-item label="开户省">
                    <a-input v-model:value="vdata.reqData.channelExtra.openBankProvince" placeholder="请输入" />
                  </a-form-item>
                </a-col>
                <a-col :span="8">
                  <a-form-item label="开户市">
                    <a-input v-model:value="vdata.reqData.channelExtra.openBankCity" placeholder="请输入" />
                  </a-form-item>
                </a-col>
                <a-col :span="8">
                  <a-form-item label="开户网点">
                    <a-input v-model:value="vdata.reqData.channelExtra.openBankName" placeholder="请输入" />
                  </a-form-item>
                </a-col>
                <a-col :span="8">
                  <a-form-item label="联行号">
                    <a-input v-model:value="vdata.reqData.channelExtra.unionBankNum" placeholder="请输入" />
                  </a-form-item>
                </a-col>
                <a-col :span="8">
                  <a-form-item label="付款审核类型">
                    <a-radio-group v-model:value="vdata.reqData.channelExtra.transferPayType">
                      <a-radio :value="0">手工审核</a-radio>
                      <a-radio :value="1">自动实时</a-radio>
                    </a-radio-group>
                  </a-form-item>
                </a-col>
              </a-row>

              <!-- <div class="paydemo-form-item">
                <span>收款账号：</span><a-input v-model:value="vdata.reqData.accountNo" style="width: 200px; margin-right: 10px" />
                <a-button v-if="$access('ENT_MCH_TRANSFER_CHANNEL_USER')" v-show="vdata.reqData.entryType=='WX_CASH'" size="small" type="danger" @click="showChannelUserQR">自动获取openID</a-button>
              </div>
              <div style="margin-left: 10px; color: red">提示：【微信官方】需要填入对应应用收款方的openID</div>
              <div style="margin-left: 10px; color: red"> 【支付宝官方】需要填入支付宝登录账号</div>

              <div class="paydemo-form-item" style="margin-top: 10px">
                <span>收款人姓名：</span><a-input v-model:value="vdata.reqData.accountName" style="width: 200px" />
                <div style="margin-left: 10px; color: red">提示： 填入则验证，否则不验证收款人姓名</div>
              </div>

              <div class="paydemo-form-item">
                <span>转账备注：</span><a-input v-model:value="vdata.reqData.transferDesc" style="width: 200px" />
              </div> -->
              <!-- 支付宝安全发转账对公卡信息 -->
              <div v-if="(vdata.reqData.entryType == 'BANK_CARD_CORPORATE') && vdata.reqData.ifCode == 'aliaqfpay'">
                <!-- <a-row :gutter="24">
                  <a-col :span="8">
                    <a-form-item label="银行所在省份名称">
                      <a-input v-model:value="vdata.reqData.channelExtra.inst_province" placeholder="请输入银行所在省份名称" />
                    </a-form-item>
                  </a-col>
                  <a-col :span="8">
                    <a-form-item label="银行所在市名称">
                      <a-input v-model:value="vdata.reqData.channelExtra.inst_city" placeholder="请输入银行所在市名称" />
                    </a-form-item>
                  </a-col>
                </a-row>
                <a-row :gutter="24">
                  <a-col :span="8">
                    <a-form-item label="银行机构名称">
                      <a-input v-model:value="vdata.reqData.bankName" placeholder="请输入银行机构名称" />
                      <a href="https://opendocs.alipay.com/open/021njv" target="_blank" rel="noopener">
                        查询银行机构名称
                      </a>
                    </a-form-item>
                  </a-col>
                  <a-col :span="8">
                    <a-form-item label="银行所属支行名称">
                      <a-input v-model:value="vdata.reqData.channelExtra.inst_branch_name" placeholder="请输入银行所属支行名称" />
                    </a-form-item>
                  </a-col>
                </a-row> -->
                <a-col :span="8">
                  <a-form-item label="银行机构名称">
                    <a-input v-model:value="vdata.reqData.bankName" placeholder="请输入银行机构名称" />
                    <a href="https://opendocs.alipay.com/open/021njv" target="_blank" rel="noopener">
                      查询银行机构名称
                    </a>
                  </a-form-item>
                </a-col>
                <a-col :span="8">
                  <a-form-item label="银行支行联行号">
                    <a-input v-model:value="vdata.reqData.channelExtra.bank_code" placeholder="请输入银行支行联行号" />
                  </a-form-item>
                </a-col>
              </div>

              <div style="margin-top:20px;text-align: left">
                <a-button v-if="$access('ENT_MCH_TRANSFER_DO')" style="padding:5px 20px;background-color: #1953ff;border-radius: 5px;color:#fff" @click="immediatelyPay">立即转账</a-button>
              </div>
            </form>
            <!-- 支付宝转账信息 -->
            <div v-else>
              <span style="display:flex;font-size: large;margin: 15px 30px 15px ;">
                <div>账户余额：</div>
                <span style="color: red;">￥{{ (vdata.transferBalacne/100).toFixed(2) }}</span>
                <a-button style="margin-left: 5px;" type="link" shape="round" @click="doTransferQueryBalance()">
                  <template #icon>
                    <reload-outlined />
                  </template>
                  刷新
                </a-button>
              </span>
              <a-card class="jeepay-card-zft" style="width: 100%" title="">
                <div style="margin-top: 20px" />
                <template #extra>
                  <a-button style="padding:5px 20px;background-color: #1953ff;border-radius: 5px;color:#fff" data-type="text" @click="reloadReceiverRow()">
                    <reload-outlined />重置转账信息
                  </a-button>
                </template>
                <a-form ref="formRef" :model="vdata.receiverTableData">
                  <a-table :columns="accTableColumns" :data-source="vdata.receiverTableData.filter((item: any) => item.rowKey)" :pagination="false" rowKey="rowKey">
                    <template #bodyCell="{column, record, index}">
                      <template v-if="column.key == 'accountNo'">
                        <a-form-item
                          :key="index"
                          :name="['accountNo', index, 'value']"
                          :rules="{
                            required: !record.accountNo,
                            message: '请输入支付宝收款账号',
                            trigger: 'blur',
                          }"
                        >
                          <a-input v-model:value.trim="record.accountNo" placeholder="请输入支付宝收款账号" />
                        </a-form-item>
                      </template>

                      <template v-if="column.key == 'accountName'">
                        <a-form-item
                          :key="index"
                          :name="['accountName', index, 'value']"
                          :rules="{
                            required: !record.accountName,
                            message: '请输入收款人姓名',
                            trigger: 'blur',
                          }"
                        >
                          <a-input v-model:value.trim="record.accountName" placeholder="请输入收款人姓名" />
                        </a-form-item>
                      </template>

                      <template v-if="column.key == 'amount'">
                        <a-form-item
                          :key="index"
                          :name="['amount', index, 'value']"
                          :rules="{
                            required: !record.amount,
                            message: '请输入转账金额',
                            trigger: 'blur',
                          }"
                        >
                          <a-input-number
                            v-model:value="record.amount"
                            :precision="2"
                            :min="0"
                            prefix="￥"
                            style="width: 100%"
                            placeholder="请输入转账金额"
                          />
                        </a-form-item>
                      </template>

                      <template v-if="column.key == 'transferDesc'">
                        <a-form-item
                          :key="index"
                          :name="['transferDesc', index, 'value']"
                          :rules="{
                            required: !record.transferDesc,
                            message: '请输入备注内容',
                            trigger: 'blur',
                          }"
                        >
                          <a-input v-model:value.trim="record.transferDesc" placeholder="请输入备注内容" />
                        </a-form-item>
                      </template>

                      <template v-if="column.key == 'state'">
                        <a-form-item>
                          <div style="display:flex">
                            <a-tag v-if="record.state == 0" color="default">
                              未转账
                              <a-popover v-if="record.errMsg" placement="top">
                                <template #content>
                                  {{ record.errMsg }}
                                </template>
                                <question-circle-outlined />
                              </a-popover>
                            </a-tag>
                            <a-tag v-if="record.state == 1" color="warning">转账中</a-tag>
                            <a-tag v-if="record.state == 2" color="green">转账成功</a-tag>
                            <a-tag v-if="record.state == 3" color="error">
                              转账失败
                              <a-popover v-if="record.errMsg" placement="top">
                                <template #content>
                                  {{ record.errMsg }}
                                </template>
                                <question-circle-outlined />
                              </a-popover>
                            </a-tag>
                          </div>
                        </a-form-item>
                      </template>

                      <template v-if="column.key == 'op'">
                        <a-form-item> 
                          <div style="display:flex">
                            <a-button v-if="index + 1 != 0 && vdata.receiverTableData.length != 1" type="link" danger @click="delRow(record)">删除</a-button>
                            <a-button v-if="vdata.receiverTableData.length == index + 1" type="dashed" @click="addReceiverRow()"><user-add-outlined />添加</a-button>
                          </div>
                        </a-form-item>
                      </template>
                    </template>
                  </a-table>
                </a-form>
                
                
                <div style="margin-top:20px;text-align: right">
                  <div style="display:flex;justify-content: flex-end;margin-right: 5%">
                    <span>共计：{{ vdata.transferCount }} 笔</span> &nbsp;&nbsp;&nbsp;&nbsp;
                    <span>总金额：{{ paymentNum.toFixed(2) }} 元</span>
                  </div>
                  <a-divider style="height: 1px;" />
                  <a-button v-if="$access('ENT_MCH_TRANSFER_DO')" :loading="vdata.btnLoading" style="margin-right: 30px;margin-bottom: 20px;padding:5px 20px;background-color: #1953ff;border-radius: 5px;color:#fff" @click="aliBatchTransfer">立即转账</a-button>
                </div>
              </a-card>
            </div>
          </div>
        </div>
      </div>
    </a-card>

    <!-- 获取用户二维码 -->
    <ChannelUserModal ref="channelUserModal" @changeChannelUserId="changeChannelUserIdFunc($event)" />
  </div>
</template>

<script lang="ts" setup>
import { API_URL_MCH_APP, req, $queryMchTransferIfCode, $doTransfer, $doTransferQueryBalance } from '@/api/manage' // 接口
import ChannelUserModal from '@/components/ChannelUser/ChannelUserModal.vue'
import { Modal } from 'ant-design-vue'
import {ref, onMounted, reactive, getCurrentInstance, computed} from 'vue'
import {useRoute} from 'vue-router'
import { genRowKey } from '@/utils/util'
import { log } from 'console'
import { transferProps } from 'ant-design-vue/lib/transfer'

// 获取全局函数
const { $infoBox, $access } = getCurrentInstance()!.appContext.config.globalProperties
const route = useRoute()

const channelUserModal = ref()
const formRef = ref()

const vdata = reactive ({
  ifCodeList: [] as any, // 支持的支付接口
  reqData: {
    appId: '', // 已选择的appId
    mchOrderNo: '', // 模拟商户订单号
    ifCode: '', // 当前选择的支付接口
    entryType: '', // 当前选择的入账方式
    amount: 0.01, // 转账金额
    accountNo: '', // 收款账号
    accountName: '', // 收款人姓名
    transferDesc: '打款', // 转账备注
    channelExtra: {} as any
  } as any,
  mchAppList: [] as any[], // app列表
  receiverTableData: [] as any, // 转账收款人列表
  transferBalacne: 0 as any,  // 转账账户余额
  transferCount: 1,  // 总转账笔数
  btnLoading: false,
})

// 转账总金额
const paymentNum = computed(()=>{
  // 计算 amount 之和
  return vdata.receiverTableData.reduce((acc: number, cur: any) => {
    if (cur.amount) {
      acc += cur.amount
    }
    return acc
  }, 0)
})

const accTableColumns = [
  { align: 'center', key: 'accountNo', title: '收款账号' },
  { align: 'center', key: 'accountName', title: '收款人姓名' },
  { align: 'center', key: 'amount', title: '转账金额' },
  { align: 'center', key: 'transferDesc', title: '备注信息' },
  { align: 'center', key: 'state', title: '转账结果', with: 150 },
  { align: 'center', key: 'op', title: '操作' },
]

const defaultReceiverTemplate = {
  accountNo: '',
  accountName: '',
  amount: '',
  transferDesc: '备注',
  state: 0,
}

onMounted (()=>{
  // 获取传入的参数，如果参数存在，则为appId 重新赋值
  const appId = route.query.appId as string
  const ifCode = route.query.ifCode as string
  if (appId) {
    vdata.reqData.appId = appId // appId赋值
    changeAppId(appId)
  }
  
  if (ifCode == 'aliaqfpay') {
    vdata.reqData.ifCode = ifCode
    vdata.reqData.entryType = 'ALIPAY_CASH'
  }

  const that = vdata // 提前保留this
  // 请求接口，获取所有的appid，只有此处进行pageSize=-1传参
  req.list(API_URL_MCH_APP, { pageSize: -1 }).then(res => {
    that.mchAppList = res.records
    if (that.mchAppList.length > 0) {
      // 赋予默认值
      // vdata.reqData.appId = that.mchAppList[0].appId
      if(vdata.reqData.appId == '') vdata.reqData.appId = that.mchAppList[0].appId
      // 根据不同的appId展示不同的支付方式
      changeAppId(that.reqData.appId)
    }
  })

  // 在进入页面时刷新订单号
  randomOrderNo()

  // 支付宝转账资料模板
  addReceiverRow()
})

// 变更 appId的事件
function  changeAppId (value) {
  if (!value) {
    vdata.ifCodeList = []
    return false
  }
  $queryMchTransferIfCode(value).then(res => { // 查询所有的支付接口
    vdata.ifCodeList = res

    // 取默认第一个通道
    if (vdata.ifCodeList.length > 0) {
      vdata.reqData.ifCode = vdata.ifCodeList[0].ifCode
      changeCurrentIfCode(vdata.reqData.ifCode)
    }
  })
}

// 刷新订单号
function  randomOrderNo () {
  vdata.reqData.mchOrderNo = 'M' + new Date().getTime() + Math.floor(Math.random() * (9999 - 1000) + 1000)
}
// 立即支付按钮
function  immediatelyPay () {
  // 判断金额
  if (!vdata.reqData.amount || vdata.reqData.amount <= 0) {
    return $infoBox.message.error('请输入转账金额')
  }

  if (!vdata.reqData.ifCode) {
    return $infoBox.message.error('请选择转账通道')
  }

  if (!vdata.reqData.entryType) {
    return $infoBox.message.error('请选择入账方式')
  }

  if (!vdata.reqData.accountNo) {
    return $infoBox.message.error('请输入收款账号')
  }

  if (!vdata.reqData.transferDesc) {
    return $infoBox.message.error('请输入转账备注')
  }

  $doTransfer(vdata.reqData).then(apiRes => {
      randomOrderNo() // 刷新订单号

    if (apiRes.state === 2) {
      const succModal = Modal.success({
        title:'转账成功',
        content:'2秒后自动关闭...'
      })
        setTimeout(() => { succModal.destroy() }, 2000)
        return 
    } else if (apiRes.state === 1) {
      return $infoBox.modalWarning('转账处理中', '请前往转账订单列表查看最终状态')
    } else if (apiRes.state === 3) {
      return $infoBox.modalError('转账处理失败', apiRes.errMsg)
    } else {
      return $infoBox.message.error('转账异常')
    }
  }).catch(() => {
    randomOrderNo() // 刷新订单号
  })
}

// 切换ifCode
function  changeCurrentIfCode (ifCode) {
  vdata.reqData.ifCode = ifCode

  if (ifCode === 'wxpay') {
    vdata.reqData.entryType = 'WX_CASH'
  } else if (ifCode === 'alipay' || ifCode === 'aliaqfpay') {
    vdata.reqData.entryType = 'ALIPAY_CASH'

    if (ifCode === 'alipay') {
      // 查询当前账户转账余额
      doTransferQueryBalance()
    }
  } else if (ifCode === 'sumapay') {
    vdata.reqData.entryType = 'BANK_CARD'
  } else {
    vdata.reqData.entryType = '' // 入账方式清除
  }
}

// 显示自动获取渠道用户ID的二维码地址
function  showChannelUserQR () {
  channelUserModal.value.showModal(vdata.reqData.appId, vdata.reqData.ifCode) // 打开弹窗
}

// 更新账户
function  changeChannelUserIdFunc ({ channelUserId }) {
  $infoBox.message.success('成功获取渠道用户ID')
  vdata.reqData.accountNo = channelUserId
}

// 支付宝批量转账
function aliBatchTransfer () {
  // 判断金额 是否满足账号余额
  if (vdata.transferBalacne < paymentNum.value) {
    return $infoBox.modalError('转账失败', '转账金额大于账户余额')
  }
  formRef.value.validate().then(() => {
    vdata.btnLoading = true
    $infoBox.confirmPrimary('确认发起转账', '请确认已填写[收款账号][收款人姓名][转账金额][备注信息]，未填写的将按未转账处理！', () => {
      batchTransfer(0)
    })
    vdata.btnLoading = false
  })
}


function batchTransfer(i) {
  if (i >= vdata.receiverTableData.length) {
    vdata.btnLoading = false
    
    // 查询最新账户余额
    doTransferQueryBalance()
    return $infoBox.message.success('转账处理完成')
  }
  
  const item = vdata.receiverTableData[i]
  randomOrderNo() // 刷新订单号
  item.errMsg = ''
  
  // 检查收款账号\转账金额
  if (item && item.accountNo && item.amount && item.transferDesc) {
    // 通过校验，执行转账
    // 收款账号&收款人姓名&转账金额&备注信息 -不可为空
    vdata.reqData.amount = item.amount
    vdata.reqData.accountNo = item.accountNo
    vdata.reqData.accountName = item.accountName
    vdata.reqData.transferDesc = item.transferDesc
    
    $doTransfer(vdata.reqData).then(apiRes => {
      // randomOrderNo() // 刷新订单号
      if (apiRes.state === 2) {
        item.state = 2
        // const succModal = Modal.success({
        //   title:'转账成功',
        //   content:'2秒后自动关闭...'
        // })
        //   setTimeout(() => { succModal.destroy() }, 2000)
          // return 
      } else if (apiRes.state === 1) {
        item.state = 1
        // return $infoBox.modalWarning('转账处理中', '请前往转账订单列表查看最终状态')
      } else if (apiRes.state === 3) {
        item.state = 3
        // return $infoBox.modalError('转账处理失败', apiRes.errMsg)
      } else {
        item.state = 3
        // return $infoBox.message.error('转账异常')
      }
      if (apiRes.errMsg) {
        item.errMsg = apiRes.errMsg
      }
      batchTransfer(++i)
      }).catch(() => {
        randomOrderNo() // 刷新订单号
      })
  } else {
    item.state = 0
    item.errMsg = '转账必要信息未填写'
    batchTransfer(++i)
  }
}

// 查询转账余额接口
function doTransferQueryBalance () {
  if (!vdata.reqData.ifCode) {
    return $infoBox.message.error('请选择转账通道')
  }

  $doTransferQueryBalance(vdata.reqData).then(apiRes => {
    if (apiRes) {
      vdata.transferBalacne = apiRes
    }
  }).catch(() => {
    // randomOrderNo() // 刷新订单号
  })
}


// 添加一行账号信息
function addReceiverRow () {
  vdata.receiverTableData.push(Object.assign({}, defaultReceiverTemplate, { rowKey: genRowKey(), accountNo: '', accountName: '', amount: '', transferDesc: '', state: 0 }))
  getTransferTotal()
}
// 删除某一行
function delRow (item) {
  const index = vdata.receiverTableData.indexOf(item)
  if (index > -1) {
    vdata.receiverTableData.splice(index, 1)
  }
  getTransferTotal()
}
// 总笔数
function getTransferTotal() {
  vdata.transferCount = vdata.receiverTableData.length
}
// 重置转账信息
function reloadReceiverRow() {
  $infoBox.confirmDanger('确认重置转账信息？', '重置后将清空已填写的转账接收人信息及转账金额等信息！', () => {
    vdata.receiverTableData = []
    addReceiverRow()
  })
}
</script>

<style scoped lang="css">
  @import './MchTransferPage.css';
</style>
