<template>
  <div>
    <a-card style="box-sizing:border-box;padding:30px">
      <!-- 选择下单的应用列表 -->
      <a-form>
        <div style="display:flex;flex-direction:row">
          <!-- <p style="margin-top:9px;margin-right:10px;"></p> -->
          <a-form-item label="" class="table-head-layout">
            <span>应用：</span>
            <a-select v-model:value="vdata.appId" style="width:300px" @change="changeAppId">
              <a-select-option key="">应用APPID</a-select-option>
              <a-select-option v-for="(item) in vdata.mchAppList" :key="item.appId">{{ item.appName }} [{{ item.appId }}]</a-select-option>
            </a-select>
            <span style="margin-left: 30px;">门店：</span>
            <a-select v-model:value="vdata.storeId" style="width:300px;">
              <a-select-option key="">选择门店</a-select-option>
              <a-select-option v-for="(item) in vdata.mchStoreList" :key="item.storeId">{{ item.storeName }} [{{ item.storeId }}]</a-select-option>
            </a-select>
          </a-form-item>
        </div>
      </a-form>

      <!-- 未配置支付方式提示框 -->
      <a-divider v-if="!vdata.appId">请选择应用APPID</a-divider>
      <a-divider v-else-if="vdata.noConfigText">您尚未配置任何支付方式</a-divider>
      <a-divider v-else />

      <!-- 支付测试面板 v-if=""-->
      <div v-if="payTestShow()" style="width: 100%;" class="paydemo">
        <div class="paydemo-type-content">
          <div v-show="showTitle('WX')" class="paydemo-type-name article-title">微信支付</div>
          <div class="paydemo-type-body">
            <div
              v-show="vdata.appPaywayList.indexOf('WX_NATIVE') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'WX_NATIVE')}"
              @click="changeCurrentWayCode('WX_NATIVE', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/wx_native.svg" class="paydemo-type-img"><span class="color-change">微信二维码</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('WX_BAR') >= 0" 
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'WX_BAR')}"
              @click="changeCurrentWayCode('WX_BAR', '')"
            >
              <img src="@/assets/payTestImg/wx_bar.svg" class="paydemo-type-img"><span class="color-change">微信条码</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('WX_JSAPI') >= 0" 
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'WX_JSAPI')}"
              @click="changeCurrentWayCode('WX_JSAPI', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/wx_jsapi.svg" class="paydemo-type-img"><span class="color-change">公众号/小程序</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('WX_H5') >= 0"
              class="paydemo-type-h5" 
              :class="{this:(vdata.currentWayCode === 'WX_H5')}"
              @click="changeCurrentWayCode('WX_H5', 'payurl')"
            >
              <img src="@/assets/payTestImg/wx_h5.svg" class="paydemo-type-img"><span class="color-change">微信H5</span>
            </div>
          </div>

          <div v-show="showTitle('ALI')" class="paydemo-type-name article-title">支付宝支付</div>
          <div class="paydemo-type-body">
            <div
              v-show="vdata.appPaywayList.indexOf('ALI_QR') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'ALI_QR')}" 
              @click="changeCurrentWayCode('ALI_QR', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/ali_qr.svg" class="paydemo-type-img"><span class="color-change">支付宝二维码</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('ALI_PREQR') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'ALI_PREQR')}" 
              @click="changeCurrentWayCode('ALI_PREQR', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/ali_qr.svg" class="paydemo-type-img"><span class="color-change">支付宝预授权二维码</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('ALI_BAR') >= 0" 
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'ALI_BAR')}"
              @click="changeCurrentWayCode('ALI_BAR', '')"
            >
              <img src="@/assets/payTestImg/ali_bar.svg" class="paydemo-type-img"><span class="color-change">支付宝条码</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('ALI_PREBAR') >= 0" 
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'ALI_PREBAR')}"
              @click="changeCurrentWayCode('ALI_PREBAR', '')"
            >
              <img src="@/assets/payTestImg/ali_bar.svg" class="paydemo-type-img"><span class="color-change">支付宝预授权条码</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('ALI_JSAPI') >= 0" 
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'ALI_JSAPI')}"
              @click="changeCurrentWayCode('ALI_JSAPI', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/ali_jsapi.svg" class="paydemo-type-img"><span class="color-change">支付宝生活号</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('ALI_PC') >= 0" 
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'ALI_PC')}"
              @click="changeCurrentWayCode('ALI_PC', 'payurl')"
            >
              <img src="@/assets/payTestImg/ali_pc.svg" class="paydemo-type-img"><span class="color-change">支付宝PC网站</span>
            </div>

            <div>
              <div
                v-show="vdata.appPaywayList.indexOf('ALI_WAP') >= 0" 
                class="paydemo-type-h5"
                :class="{this:(vdata.currentWayCode === 'ALI_WAP')}"
                @click="changeCurrentWayCode('ALI_WAP', 'payurl')"
              >
                <img src="@/assets/payTestImg/ali_wap.svg" class="paydemo-type-img"><span class="color-change">支付宝WAP</span>
              </div>
            </div>

            <div>
              <div
                v-show="vdata.appPaywayList.indexOf('ALI_OC') >= 0"
                class="paydemo-type color-change"
                :class="{this:(vdata.currentWayCode === 'ALI_OC')}"
                @click="changeCurrentWayCode('ALI_OC', 'codeImgUrl')"
              >
                <img src="@/assets/payTestImg/ali_qr.svg" class="paydemo-type-img"><span class="color-change">支付宝订单码</span>
              </div>
            </div>
          </div>

          <div v-show="showTitle('WX')" class="paydemo-type-name article-title">银联支付</div>
          <div class="paydemo-type-body">
            <div
              v-show="vdata.appPaywayList.indexOf('UP_QR') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'UP_QR')}"
              @click="changeCurrentWayCode('UP_QR', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/upacp_qr.svg" class="paydemo-type-img"><span class="color-change">银联二维码</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('UP_BAR') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'UP_BAR')}"
              @click="changeCurrentWayCode('UP_BAR', '')"
            >
              <img src="@/assets/payTestImg/upacp_bar.svg" class="paydemo-type-img"><span class="color-change">银联条码</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('UP_WAP') >= 0"
              class="paydemo-type-h5"
              :class="{this:(vdata.currentWayCode === 'UP_WAP')}"
              @click="changeCurrentWayCode('UP_WAP', 'payurl')"
            >
              <img src="@/assets/payTestImg/upacp_wap.svg" class="paydemo-type-img"><span class="color-change">银联手机网站支付</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('UP_PC') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'UP_PC')}"
              @click="changeCurrentWayCode('UP_PC', 'payurl')"
            >
              <img src="@/assets/payTestImg/upacp_pc.svg" class="paydemo-type-img"><span class="color-change">银联网关支付</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('UP_B2B') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'UP_B2B')}"
              @click="changeCurrentWayCode('UP_B2B', 'payurl')"
            >
              <img src="@/assets/payTestImg/upacp_b2b.svg" class="paydemo-type-img"><span class="color-change">银联企业网银支付</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('YSF_JSAPI') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'YSF_JSAPI')}"
              @click="changeCurrentWayCode('YSF_JSAPI', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/upacp_qr.svg" class="paydemo-type-img"><span class="color-change">云闪付JS</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('YSF_BAR') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'YSF_BAR')}"
              @click="changeCurrentWayCode('YSF_BAR', '')"
            >
              <img src="@/assets/payTestImg/upacp_bar.svg" class="paydemo-type-img"><span class="color-change">云闪付条码</span>
            </div>
          </div>

          <div v-show="showQtTitle()" class="paydemo-type-name article-title">数字人民币</div>
          <div class="paydemo-type-body">
            <div
              v-show="vdata.appPaywayList.indexOf('DCEP_BAR') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'DCEP_BAR')}" 
              @click="changeCurrentWayCode('DCEP_BAR', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/dcep_bar.svg" class="paydemo-type-img"><span class="color-change">数币条码</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('DCEP_QR') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'DCEP_QR')}"
              @click="changeCurrentWayCode('DCEP_QR', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/dcep_qr.svg" class="paydemo-type-img"><span class="color-change">数币二维码</span>
            </div>
          </div>

          <div v-show="showQtTitle()" class="paydemo-type-name article-title">其它支付</div>
          <div class="paydemo-type-body">
            <div
              v-if="vdata.webCashierIsShow"
              v-show="vdata.appPaywayList.length > 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'WEB_CASHIER')}"
              @click="changeCurrentWayCode('WEB_CASHIER', 'payUrl')"
            >
              <img src="@/assets/payTestImg/web_cashier.svg" class="paydemo-type-img"><span class="color-change">WEB统一收银台</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('WX_JSAPI') >= 0 || vdata.appPaywayList.indexOf('ALI_JSAPI') >= 0 || vdata.appPaywayList.indexOf('YSF_JSAPI') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'QR_CASHIER')}"
              @click="changeCurrentWayCode('QR_CASHIER', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/qr_cashier.svg" class="paydemo-type-img"><span class="color-change">聚合主扫</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('WX_BAR') >= 0 || vdata.appPaywayList.indexOf('ALI_BAR') >= 0 || vdata.appPaywayList.indexOf('UP_BAR') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'AUTO_BAR')}" 
              @click="changeCurrentWayCode('AUTO_BAR', 'codeImgUrl')"
            >
              <img src="@/assets/payTestImg/auto_bar.svg" class="paydemo-type-img"><span class="color-change">聚合被扫</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('AUTO_POS') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'AUTO_POS')}" 
              @click="changeCurrentWayCode('AUTO_POS', '')"
            >
              <img src="@/assets/payTestImg/auto_pos.svg" class="paydemo-type-img"><span class="color-change">智能POS</span>
            </div>

            <div
              v-show="vdata.appPaywayList.indexOf('PP_PC') >= 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'PP_PC')}"
              @click="changeCurrentWayCode('PP_PC', 'payurl')"
            >
              <img src="@/assets/payTestImg/pp_pc.svg" class="paydemo-type-img"><span class="color-change">PayPal支付</span>
            </div>

            <div
              v-show="vdata.appPaywayList.length > 0"
              class="paydemo-type color-change"
              :class="{this:(vdata.currentWayCode === 'CHANNEL_CASHIER')}"
              @click="changeCurrentWayCode('CHANNEL_CASHIER', 'payUrl')"
            >
              <img src="@/assets/payTestImg/web_cashier.svg" class="paydemo-type-img"><span class="color-change">渠道收银台</span>
            </div>
          </div>
        </div>

        <a-divider />
        <!-- 订单信息 -->
        <div class="paydemo-type-content">
          <div class="paydemo-type-name article-title">支付信息</div>
          <form class="layui-form">
            <div class="paydemo-form-item">
              <label>订单编号：</label><span id="payMchOrderNo">{{ vdata.mchOrderNo }}</span>
              <span class=" paydemo-btn" style="padding:0 3px" @click="randomOrderNo">刷新订单号</span>
            </div>
            <div class="paydemo-form-item">
              <label>订单标题：</label>
              <a-input v-model:value="vdata.orderTitle" style="width: 200px" />
            </div>

            <div class="paydemo-form-item">
              <label>分账方式：</label>
              <a-radio-group v-model:value="vdata.divisionMode" style="display:flex">
                <div style="display:flex">
                  <a-radio :value="0">订单不分账</a-radio>
                  <a-radio :value="1">支付完成自动分账（需包含自动分账接收方）</a-radio>
                  <a-radio :value="2">手动分账（冻结商户资金， 只能通过API发起分账后解冻）</a-radio>
                </div>
              </a-radio-group>
            </div>

            <a-divider />

            <div class="paydemo-form-item">
              <span>支付金额(元)：</span>

              <a-radio-group v-model:value="vdata.divisionMode1" name="radioGroup" :default-value="0.01" style="display:flex" @change="amountInputShow">
                <div style="display:flex" @click="vdata.amountInput=false">
                  <a-radio :value="0.01" @click="vdata.paytestAmount=0.01">￥0.01</a-radio>
                  <a-radio :value="0.15" @click="vdata.paytestAmount=0.15">￥0.15</a-radio>
                  <a-radio :value="0.21" @click="vdata.paytestAmount=0.21">￥0.21</a-radio>
                  <a-radio :value="0.29" @click="vdata.paytestAmount=0.29">￥0.29</a-radio>
                  <a-radio :value="0.64" @click="vdata.paytestAmount=0.64">￥0.64</a-radio>
                </div>
                <a-radio :value="0">
                  <span style="margin-right:3px">自定义金额</span>
                  <a-input-number
                    v-show="vdata.amountInput"
                    ref="amountInputFocus"
                    v-model:value="vdata.paytestAmount"
                    :max="100000"
                    :min="0.01"
                    :precision="2"
                  />
                </a-radio>
              </a-radio-group>
            </div>

            <div style="margin-top:20px;text-align: left">
              <!-- <span style="color: #FD482C;font-size: 18px;padding-right: 10px;" id="amountShow">{{ paytestAmount }}</span> -->
              <a-button v-if="$access('ENT_MCH_PAY_TEST_DO')" style="padding:5px 20px;background-color: #1953ff;border-radius: 5px;color:#fff" @click="immediatelyPay">立即支付</a-button>
            </div>
          </form>
        </div>
      </div>
    </a-card>
    <!-- 二维码弹窗 -->
    <pay-test-modal ref="payTestModal" @closeBarCode="closeBarCodeFunc" />

    <!-- 条码弹框 -->
    <pay-test-bar-code ref="payTestBarCode" @barCodeValue="barCodeChange" />
    
    <!-- 智能POS弹框 -->
    <pay-test-auto-pos ref="payTestAutoPos" @autoPosBizData="autoPosBizDataSelected" />
  </div>
</template>

<script setup lang="ts">
import { API_URL_MCH_APP, API_URL_MCH_STORE_LIST, req, $payTest, $payTestOrder } from '@/api/manage' // 接口
import PayTestModal from './PayTestModal.vue' // 二维码对话框组件
import PayTestBarCode from './PayTestBarCode.vue' // 条码对话框组件
import PayTestAutoPos from './PayTestAutoPos.vue' // 智能POS对话框组件
import {ref, onMounted, reactive, getCurrentInstance,nextTick} from 'vue'
import {useRoute} from 'vue-router'
// 获取全局函数
const { $infoBox,$access } = getCurrentInstance()!.appContext.config.globalProperties


    const route = useRoute()
    const vdata =  reactive({
      mchAppList: [] as any, // app列表
      mchStoreList: [] as any, // 门店列表
      appId: '', // 已选择的appId
      storeId: '', // 已选择的门店ID
      appPaywayList: [] as any, // 商户app支持的支付方式
      currentWayCode: '', // 以何种方式进行支付，默认是微信二维码
      currentPayDataType: '', // 支付参数
      mchOrderNo: '', // 模拟商户订单号
      authCode: '', // 条码的值
      autoPosExtra: {}, // 智能POS参数
      paytestAmount: 0.01, // 支付金额，默认为0.01
      amountInput: false, // 自定金额输入框是否展示
      noConfigText: false, // 尚无任何配置分割线提示文字
      divisionMode: 0, // 订单分账模式
      orderTitle: '接口调试', // 订单标题
      divisionMode1:0.01,  //默认支付金额绑定
      webCashierIsShow: true  // 是否显示web统一收银台

    })
    const payTestBarCode =ref()
    const payTestModal = ref()
    const payTestAutoPos = ref()
    const amountInputFocus = ref()
      onMounted(()=>{
      // 获取传入的参数，如果参数存在，则为appId 重新赋值
          const appId = route.params.appId as string
          console.log(appId)
          
          if (appId) {
            vdata.appId = appId // appId赋值
            
            appPaywayListHandle(appId) // 调用appPaywayListHandle，展示支付方式
          }

      
          // 请求接口，获取所有的appid，只有此处进行pageSize=-1传参
          req.list(API_URL_MCH_APP, { pageSize: -1 }).then(res => {
            vdata.mchAppList = res.records
            if (vdata.mchAppList.length > 0) {
              // 赋予默认值
              //vdata.appId = vdata.mchAppList[0].appId
              //TODO
              if(vdata.appId == '') vdata.appId = vdata.mchAppList[0].appId
              console.log(vdata.appId)
              
              // 根据appId的值，动态显示支付方式
              appPaywayListHandle(vdata.appId)
            }
          })

          // 请求接口，获取商户所有门店，只有次数进行pageSize=-1传参
          req.list(API_URL_MCH_STORE_LIST, { pageSize: -1 }).then(res => {
            vdata.mchStoreList = res.records
            if (vdata.mchStoreList.length > 0) {
              // 赋予默认值
              if(vdata.storeId == '') vdata.storeId = vdata.mchStoreList[0].storeId
            }
          })

          // 在进入页面时刷新订单号
          randomOrderNo()
    })


    // 支付板块是否展示
   function payTestShow () {
      // 如果未选择appid，或者支付方式列表为0，则不显示支付体验板块
      if (vdata.appId === '' || vdata.appPaywayList.length === 0) {
        return false
      } else {
        return true
      }
    }

  function  changeCurrentWayCode (wayCode, currentPayDataType) { // 切换支付方式
      vdata.currentWayCode = wayCode
      vdata.currentPayDataType = currentPayDataType
    }

    // 变更 appId的事件
  function  changeAppId (value) {
      appPaywayListHandle(value) // 根据appId的值，动态显示支付方式
    }

    // 刷新订单号
  function  randomOrderNo () {
      vdata.mchOrderNo = 'M' + new Date().getTime() + Math.floor(Math.random() * (9999 - 1000) + 1000)
    }

    // 获取条码的值
  function  barCodeChange (value) {
      vdata.authCode = value
      immediatelyPay()
    }

    // 获取智能pos参数
    function autoPosBizDataSelected (value) {
      vdata.autoPosExtra = value
      immediatelyPay()
    }

    // 根据不同的appId展示不同的支付方式(在下拉框切换时和在携带参数进入页面时调用)
  function appPaywayListHandle (value) {
      if (!value) {
        vdata.appPaywayList = []
        return false
      }

      $payTest(value).then(res => {
        vdata.appPaywayList = res.payWaySet
        vdata.webCashierIsShow = res.webCashierIsShow
        if (res.payWaySet.length === 0) {
          vdata.noConfigText = true
        } else {
          vdata.noConfigText = false
        }
      })
    }
    // 立即支付按钮
  function  immediatelyPay () {
      // 判断支付金额是否为0
      if (!vdata.paytestAmount || vdata.paytestAmount === 0.00) {
        return $infoBox.message.error('请输入支付金额')
      }

      // 判断是否选择支付方式
      if (vdata.currentWayCode === '') {
        return $infoBox. message.error('请选择支付方式')
      }

      // 判断是否选择门店
      if (vdata.storeId === '') {
        return $infoBox. message.error('请选择一个门店')
      }

      // 请输入订单标题
      if (!vdata.orderTitle || vdata.orderTitle.length > 20) {
        return $infoBox. message.error('请输入正确的订单标题[20字以内]')
      }

      // 判断是否为条码支付
      if (!payTestBarCode.value.getVisible() && (vdata.currentWayCode === 'WX_BAR' || vdata.currentWayCode === 'ALI_BAR'  || vdata.currentWayCode === 'ALI_PREBAR' 
              || vdata.currentWayCode === 'UP_BAR' || vdata.currentWayCode === 'YSF_BAR' || vdata.currentWayCode === 'AUTO_BAR' || vdata.currentWayCode === 'DCEP_BAR')) {
          payTestBarCode.value.showModal()
          return
      }

      // 判断是否为智能POS
      if (!payTestAutoPos.value.getVisible() && vdata.currentWayCode === 'AUTO_POS') {
          payTestAutoPos.value.showModal(vdata.appId)
          return
      }

      $payTestOrder({
        // jsapi 默认使用聚合二维码支付
        wayCode: (vdata.currentWayCode === 'WX_JSAPI' || vdata.currentWayCode === 'ALI_JSAPI' || vdata.currentWayCode === 'YSF_JSAPI') ? 'QR_CASHIER' : vdata.currentWayCode, // 支付方式
        amount: vdata.paytestAmount, // 支付金额
        appId: vdata.appId, // appId
        storeId: vdata.storeId, // storeId
        mchOrderNo: vdata.mchOrderNo, // 订单编号
        payDataType: vdata.currentPayDataType, // 支付参数（二维码，条码）
        authCode: vdata.authCode,
        divisionMode: vdata.divisionMode,
        orderTitle: vdata.orderTitle,
        autoPosExtra: vdata.autoPosExtra
      }).then(res => {
        payTestModal.value.showModal(vdata.currentWayCode, res) // 打开弹窗
       randomOrderNo() // 刷新订单号
      }).catch(() => {
        payTestBarCode.value.processCatch()
       randomOrderNo() // 刷新订单号
      })
    }

    // 此处判断，微信，支付宝，聚合码，哪种支付方式一个都没配置，如果未配置，则不显示该板块，若等于-1 则表示不存在
  function  showTitle (parameterA) {
        if (vdata.appPaywayList.toString().indexOf(parameterA) === -1) {
          return false
        } else {
          return true
        }
    }
    // 其它支付标题显示
  function  showQtTitle () {
      if (vdata.appPaywayList.toString().indexOf('WX') !== -1 || vdata.appPaywayList.toString().indexOf('ALI') !== -1 || vdata.appPaywayList.toString().indexOf('PP') !== -1) {
          return true
        } else {
          return false
        }
    }


  // 自定义金额输入框是否展示
  function  amountInputShow (event) {
    if(event.target.value === 0){
      nextTick(() => { // 输入框默认展示焦点
        amountInputFocus.value.focus()
      })
      vdata.amountInput = true
      vdata.paytestAmount = 0.01
    }
  }

    // handleCloseBarCode () {
    //   this.$refs.payTestBarCode.visible = false
    // }

function closeBarCodeFunc(){
  if(payTestBarCode.value){
    payTestBarCode.value.closeVisible()
  }
  
  if(payTestAutoPos.value){
    payTestAutoPos.value.closeVisible()
  }
}

</script>

<style scoped lang="css">
  @import './payTest.css';
</style>
