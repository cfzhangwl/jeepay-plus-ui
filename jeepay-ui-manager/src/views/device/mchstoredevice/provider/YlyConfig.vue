<template>
  <a-form v-if="vdata.currentConfig" ref="formRef" :model="vdata.currentConfig" layout="horizontal" :rules="vdata.formRules">
    <a-divider orientation="left">
      <a-tag color="#FF4B33">设备参数配置</a-tag>
    </a-divider>
    <a-row v-if="vdata.isAdd" justify="space-between" type="flex">
      <a-col :span="24">
        <a-form-item label="设备参数" name="deviceNo">
          <a-textarea v-model:value="vdata.currentConfig.deviceNo" placeholder="请输入" />
          <span class="jeepay-tip-text">请按照“deviceNo_deviceKey”格式填入，多个设备请以英文逗号隔开</span>
        </a-form-item>
      </a-col>
    </a-row>
    <a-row v-else justify="space-between" type="flex">
      <a-col :span="11">
        <a-form-item label="设备号" name="deviceNo_c">
          <a-input v-model:value="vdata.currentConfig.deviceNo_c" placeholder="请输入设备号" />
        </a-form-item>
      </a-col>
      <a-col :span="11">
        <a-form-item label="终端秘钥" name="deviceKey_c">
          <a-input v-model:value="vdata.currentConfig.deviceKey_c" placeholder="请输入终端秘钥" />
        </a-form-item>
      </a-col>
    </a-row>
    <div v-if="!vdata.isAdd">
      <a-row justify="space-between" type="flex">
        <a-col :span="24">
          <a-form-item label="是否配置打印机参数" name="configFlag">
            <a-radio-group v-model:value="vdata.currentConfig.configFlag">
              <a-radio :value="1">是</a-radio>
              <a-radio :value="0">否</a-radio>
            </a-radio-group>
          </a-form-item>
        </a-col>
      </a-row>
      <a-row v-if="vdata.currentConfig.configFlag == 1" justify="space-between" type="flex">
        <a-divider orientation="left">
          <a-tag color="#FF4B33">支付配置信息</a-tag>
        </a-divider>
        <a-col :span="24">
          <a-form-item label="打印logo" name="printSetIcon">
            <JeepayUpload v-model:src="vdata.currentConfig.printSetIcon" bizType="applyment" />
            <span class="jeepay-tip-text">建议尺寸：宽度最大350px，大小不超过40kb</span>
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="推送开关" name="qrPushStatus">
            <a-radio-group v-model:value="vdata.currentConfig.qrPushStatus">
              <a-radio :value="1">开启</a-radio>
              <a-radio :value="0">关闭</a-radio>
            </a-radio-group>
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="USB打印设置" name="usbPrintMode">
            <a-radio-group v-model:value="vdata.currentConfig.usbPrintMode">
              <a-radio :value="0">直接打印</a-radio>
              <a-radio :value="1">扫码支付后打印</a-radio>
            </a-radio-group>
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="USB输入方式设置" name="usbInputMode">
            <a-radio-group v-model:value="vdata.currentConfig.usbInputMode">
              <a-radio :value="0">键盘输入</a-radio>
              <a-radio :value="1">刷脸或扫码设备输入</a-radio>
            </a-radio-group>
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="扫码输出设置" name="cameraDecodeTxMode">
            <a-radio-group v-model:value="vdata.currentConfig.cameraDecodeTxMode">
              <a-radio :value="0">输出到服务器</a-radio>
              <a-radio :value="1">输出到收银机</a-radio>
            </a-radio-group>
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="收银系统厂商" name="softProvider">
            <a-select
              :value="vdata.currentConfig.softProvider"
              placeholder="选择收银系统厂商"
              @change="changeFunc"
            >
              <a-select-option v-for="(item) in allList" :key="item.label" :value="item.value">
                {{ item.label }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-row v-if="vdata.currentConfig.softProvider" style="width: 100%;" justify="space-between" type="flex">
          <a-divider orientation="left"><a-tag color="green">【支付】关键字</a-tag></a-divider>
          <a-col :span="24">
            <a-input-group compact>
              <a-input v-model:value="vdata.payment.white.classA" placeholder="请输入一级关键字" addon-before="【白名单】" style="width: 40%" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.payment.white.classA, 'payment', 'white', 'classA')">设置</a-button>
              <a-input v-model:value="vdata.payment.white.classB" placeholder="请输入二级关键字" style="width: 30%;margin-left: 5px;" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.payment.white.classB, 'payment', 'white', 'classB')">设置</a-button>
            </a-input-group>
          </a-col>
          <a-col style="margin-top: 10px;" :span="24">
            <a-input-group compact>
              <a-input v-model:value="vdata.payment.black.classA" placeholder="请输入一级关键字" addon-before="【黑名单】" style="width: 40%" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.payment.black.classA, 'payment', 'black', 'classA')">设置</a-button>
              <a-input v-model:value="vdata.payment.black.classB" placeholder="请输入二级关键字" style="width: 30%;margin-left: 5px;" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.payment.black.classB, 'payment', 'black', 'classB')">设置</a-button>
            </a-input-group>
          </a-col>
          <span v-if="vdata.payment.white.label" class="jeepay-tip-text">{{ vdata.payment.white.label }}</span>
          <a-divider orientation="left"><a-tag color="green">【重打】关键字</a-tag></a-divider>
          <a-col :span="24">
            <a-input-group compact>
              <a-input v-model:value="vdata.reprint.white.classA" placeholder="请输入一级关键字" addon-before="【白名单】" style="width: 40%" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.reprint.white.classA, 'reprint', 'white', 'classA')">设置</a-button>
              <a-input v-model:value="vdata.reprint.white.classB" placeholder="请输入二级关键字" style="width: 30%;margin-left: 5px;" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.reprint.white.classB, 'reprint', 'white', 'classB')">设置</a-button>
            </a-input-group>
          </a-col>
          <a-col style="margin-top: 10px;" :span="24">
            <a-input-group compact>
              <a-input v-model:value="vdata.reprint.black.classA" placeholder="请输入一级关键字" addon-before="【黑名单】" style="width: 40%" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.reprint.black.classA, 'reprint', 'black', 'classA')">设置</a-button>
              <a-input v-model:value="vdata.reprint.black.classB" placeholder="请输入二级关键字" style="width: 30%;margin-left: 5px;" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.reprint.black.classB, 'reprint', 'black', 'classB')">设置</a-button>
            </a-input-group>
          </a-col>
          <span v-if="vdata.reprint.white.label" class="jeepay-tip-text">{{ vdata.reprint.white.label }}</span>
          <a-divider orientation="left"><a-tag color="green">【退款】关键字</a-tag></a-divider>
          <a-col :span="24">
            <a-input-group compact>
              <a-input v-model:value="vdata.refund.white.classA" placeholder="请输入一级关键字" addon-before="【白名单】" style="width: 40%" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.refund.white.classA, 'refund', 'white', 'classA')">设置</a-button>
              <a-input v-model:value="vdata.refund.white.classB" placeholder="请输入二级关键字" style="width: 30%;margin-left: 5px;" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.refund.white.classB, 'refund', 'white', 'classB')">设置</a-button>
            </a-input-group>
          </a-col>
          <a-col style="margin-top: 10px;" :span="24">
            <a-input-group compact>
              <a-input v-model:value="vdata.refund.black.classA" placeholder="请输入一级关键字" addon-before="【黑名单】" style="width: 40%" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.refund.black.classA, 'refund', 'black', 'classA')">设置</a-button>
              <a-input v-model:value="vdata.refund.black.classB" placeholder="请输入二级关键字" style="width: 30%;margin-left: 5px;" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.refund.black.classB, 'refund', 'black', 'classB')">设置</a-button>
            </a-input-group>
          </a-col>
          <span v-if="vdata.refund.white.label" class="jeepay-tip-text">{{ vdata.refund.white.label }}</span>
          <a-divider orientation="left"><a-tag color="green">【特定】关键字</a-tag></a-divider>
          <a-col :span="24">
            <a-input-group compact>
              <a-input v-model:value="vdata.specific.white.classA" placeholder="请输入一级关键字" addon-before="【白名单】" style="width: 40%" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.specific.white.classA, 'specific', 'white', 'classA')">设置</a-button>
              <a-input v-model:value="vdata.specific.white.classB" placeholder="请输入二级关键字" style="width: 30%;margin-left: 5px;" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.specific.white.classB, 'specific', 'white', 'classB')">设置</a-button>
            </a-input-group>
          </a-col>
          <a-col style="margin-top: 10px;" :span="24">
            <a-input-group compact>
              <a-input v-model:value="vdata.specific.black.classA" placeholder="请输入一级关键字" addon-before="【黑名单】" style="width: 40%" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.specific.black.classA, 'specific', 'black', 'classA')">设置</a-button>
              <a-input v-model:value="vdata.specific.black.classB" placeholder="请输入二级关键字" style="width: 30%;margin-left: 5px;" />
              <a-button :loading="vdata.btnLoading" type="primary" ghost @click="setKey(vdata.specific.black.classB, 'specific', 'black', 'classB')">设置</a-button>
            </a-input-group>
          </a-col>
          <span v-if="vdata.specific.white.label" class="jeepay-tip-text">{{ vdata.specific.white.label }}</span>
        </a-row>
        <a-alert style="margin-top: 15px;" message="多个关键字请以英文逗号隔开，如需清空某项配置，参数留空点击配置即可" type="warning" />
      </a-row>
    </div>
  </a-form>
</template>

<script lang="ts" setup>
import {reactive, ref, defineExpose, getCurrentInstance} from 'vue'
import { API_URL_STORE_DEVICE, req } from '@/api/manage'
import allList from './ylyConfig.json'

const { $infoBox } = getCurrentInstance()!.appContext.config.globalProperties

  // 当前的form
  const formRef = ref()
  const activeKey = ref([])

  // 通用的对象
  const deaultConfig = reactive({
    white: {classA: '',classB: ''},
    black: {classA: '',classB: ''}
  }) as any

  const vdata = reactive({
    // 配置对象
    currentConfig: {
      configFlag: 0,  // 是否配置打印机
      printSetIcon: '', // 打印logo
      softProvider: '', // 软件厂商选择
      usbPrintMode: 0,  // USB打印设置 0=直接打印；1=扫码支付后打印
      usbInputMode: 0,  // USB输入方式设置 0=键盘输入；1=刷脸或扫码设备输入
      cameraDecodeTxMode: 0,  // 扫码输出设置 0=输出到服务器；1=输出到收银机 
      qrPushStatus: 1,  // 推送开关 1=开启；0=关闭
      payment:{deaultConfig},  // 支付关键字
      reprint:{deaultConfig}, // 重打关键字
      refund:{deaultConfig},  // 退款关键字
      specific:{deaultConfig},  // 交班关键字

    } as any,
    btnLoading: false,
    recordId: '',
    allList: [] as any,
    isAdd: true, // 新增 or 修改页面标志
    softProvider: {} as any,
    payment:{deaultConfig}, // 支付关键字
    reprint:{deaultConfig}, // 重打关键字
    refund:{deaultConfig},  // 退款关键字
    specific:{deaultConfig},  // 交班关键字
    // 表单规则
    formRules: {
      deviceNo: [{ required: true, message: '请输入设备参数', trigger: 'blur' }],
      deviceKey: [{ required: true, message: '请输入终端秘钥', trigger: 'blur' }],
      deviceNo_c: [{ required: true, message: '请输入设备参数', trigger: 'blur' }],
      deviceKey_c: [{ required: true, message: '请输入终端秘钥', trigger: 'blur' }],
      softProvider: [{ required: true, message: '请选择收银系统厂商', trigger: 'blur' }],
      configFlag: [{ required: true, message: '请选择是否配置打印机参数', trigger: 'blur' }],
    },
  }) as any

  // 对外提供的页面的渲染函数 （ currentConfig = 当前配置项 ）
function pageRender(currentConfig: any, deviceType: any, isAdd:boolean, recordId: any){
  vdata.recordId = recordId
  vdata.isAdd = isAdd

  // 编辑默认不配置打印机参数
  if (!vdata.isAdd) {
    vdata.currentConfig.configFlag = 0
  }
  
  // 赋值
  if (currentConfig) {
    const arr = currentConfig.deviceNo.split('_')
    if (arr.length > 1) {
      vdata.currentConfig.deviceNo_c = arr[0]
      vdata.currentConfig.deviceKey_c = arr[1]
    }else {
      vdata.currentConfig.deviceNo_c = currentConfig.deviceNo
      vdata.currentConfig.deviceKey_c = currentConfig.deviceKey
      // 设备号信息重写
      vdata.currentConfig.deviceNo = vdata.currentConfig.deviceNo_c+'_'+vdata.currentConfig.deviceKey_c
    }

    // 已配置的关键字回显
    if (currentConfig.payment) {
      vdata.payment = currentConfig.payment
      vdata.reprint = currentConfig.reprint
      vdata.refund = currentConfig.refund
      vdata.specific = currentConfig.specific
    }
    // 已选择的厂商配置
    if (currentConfig.softProvider) {
      vdata.currentConfig.softProvider = currentConfig.softProvider
    }

    if (currentConfig.configFlag) {
      vdata.currentConfig.configFlag = currentConfig.configFlag
    }

    // 选项配置回显
    if (currentConfig.printSetIcon) {
      vdata.currentConfig.printSetIcon = currentConfig.printSetIcon
    }
    if (currentConfig.usbPrintMode) {
      vdata.currentConfig.usbPrintMode = currentConfig.usbPrintMode
    }
    if (currentConfig.usbInputMode) {
      vdata.currentConfig.usbInputMode = currentConfig.usbInputMode
    }
    if (currentConfig.qrPushStatus) {
      vdata.currentConfig.qrPushStatus = currentConfig.qrPushStatus
    }
    if (currentConfig.cameraDecodeTxMode) {
      vdata.currentConfig.cameraDecodeTxMode = currentConfig.cameraDecodeTxMode
    }

  }else {
      // 无参数显示默认
      vdata.payment = vdata.payment
      vdata.reprint = vdata.reprint
      vdata.refund = vdata.refund
      vdata.specific = vdata.specific
  }

  // 重置form验证
  if (formRef.value !== undefined && formRef.value !== null) {
    formRef.value.resetFields()
  }
}

// 对外提供的获取配置参数函数 （返回JSON类型）
function getConfigParams(){
  return formRef.value.validate().then( () => {
    
    if(vdata.isAdd) {
      return vdata.currentConfig
    }else {
      // 重写设备号
      vdata.currentConfig.deviceNo = vdata.currentConfig.deviceNo_c + '_' + vdata.currentConfig.deviceKey_c
      vdata.currentConfig.payment = vdata.payment
      vdata.currentConfig.reprint = vdata.reprint
      vdata.currentConfig.refund = vdata.refund
      vdata.currentConfig.specific = vdata.specific

      return vdata.currentConfig
    }
  })
}

// 厂商默认配置赋值
function changeFunc(value, option){
  vdata.currentConfig.softProvider = option.key
  const softConfigJson = JSON.parse(value)
  // 支付
  vdata.payment = softConfigJson.payment
  // 重打
  vdata.reprint = softConfigJson.reprint
  // 退款
  vdata.refund = softConfigJson.refund
  // 特定
  vdata.specific = softConfigJson.specific
}

function setKey(value, type, configType, classType) {
  vdata.btnLoading = true
  req.add(API_URL_STORE_DEVICE + `/ylyConfig/` + vdata.recordId , 
  { 
    deviceNo: vdata.currentConfig.deviceNo_c, 
    keys: value, 
    keyType: type, 
    configType: configType, 
    classType: classType,
  }).then((res: any) => {
    vdata.btnLoading = false
    $infoBox.message.success('设置成功')
  }).catch((err: any) => {
    vdata.btnLoading = false
  })

}

function setNum(num) {
  vdata.currentConfig.deviceNo = num
}

defineExpose({ getConfigParams, pageRender,setNum })

</script>
