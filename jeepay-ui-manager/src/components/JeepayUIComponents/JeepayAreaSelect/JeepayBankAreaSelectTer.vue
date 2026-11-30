<!--
  省市二级动态联动选择  星驿付 获取支行省市编码（懒加载，用于获取银行联行号信息）
  v-model:value 绑定 [省编码, 市编码]。

  @author yr
  @site https://www.jeequan.com
  @date 2022/10/20 17:34
-->

<template>
  <a-cascader
    :value="vdata.selectedList"
    :options="vdata.allList"
    :load-data="loadDataFunc"
    placeholder="选择省市"
    @change="changeFunc"
  />
</template>
<script lang="ts" setup>
import { reactive, onMounted, watch, inject } from 'vue'
import { $getAreaCodeList } from '@/api/manage'

const props = defineProps({
    value: { type: Array, default: null },
})

const vdata = reactive({
    allList: [] as any, // 省列表
    selectedList: [] as any, // 选中的 [省编码, 市编码]
})

// emit 父组件使用： v-model="val" 进行双向绑定。
const emit = defineEmits(['update:value', 'change'])

// 接收进件参数（包含 商户号， ifCode ）
const mchApplymentDataRef: any = inject('mchApplymentData')
const mchApplymentData: any = mchApplymentDataRef.value

// 当属性发生了变化， 需要通过函数向父组件通信 --》 父组件再通知子组件进行数据的变化。
function changeFunc(value, selectedOptions) {
    vdata.selectedList = value
    // 先更新绑定值， 父组件 change 回调中需读取完整的 [省编码, 市编码]
    emit('update:value', value ? [...value] : value)
    emit('change', selectedOptions, value)
}

onMounted(() => {
    refData()
})

watch(() => props.value, (newVal, oldVal) => {
    if (!newVal) {
        // 外部清空时同步清空
        vdata.selectedList = []
    } else if (newVal.length == 2 && !isArrayEqual(newVal, vdata.selectedList)) {
        // 外部异步赋值（编辑回显）： 省列表就绪后回显选中项
        vdata.selectedList = [...newVal]
        echoChildren(newVal[0])
    }
})

// 回显： 加载省对应的市列表， cascader 懒加载模式下不预载 options 无法显示名称
function echoChildren(provinceCode) {
    const province = vdata.allList.find((item) => item.value == provinceCode)
    if (province) {
        getCityList(province.value).then((cityRes) => {
            province.children = convert(cityRes, true)
        })
    }
}

// 数组值是否相等
function isArrayEqual(arr1, arr2) {
    return JSON.stringify(arr1) === JSON.stringify(arr2)
}

// 延迟加载函数。
// selectedOptions 包含了所有节点
function loadDataFunc(selectedOptions) {
    // 目标节点（最后一个）
    const targetOption = selectedOptions[selectedOptions.length - 1]

    targetOption.loading = true
    getCityList(targetOption.value).then((res) => {
        targetOption.loading = false
        targetOption.children = convert(res, true)
    })
}

// 加载省列表
function refData() {
    $getAreaCodeList(mchApplymentData.ifCode, { mchNo: mchApplymentData.mchNo}).then((res) => {
        vdata.allList = convert(res, false)
        // 回显： 编辑时已保存省市编码， 省列表就绪后预载对应市列表
        // （value 在挂载前已有值时 watch 不触发， 需在此处设置选中项）
        if (props.value && props.value.length == 2) {
            vdata.selectedList = [...props.value]
            echoChildren(props.value[0])
        }
    })
}

// 获取市列表
function getCityList(provinceCode) {
    return $getAreaCodeList(mchApplymentData.ifCode, { mchNo: mchApplymentData.mchNo, code: provinceCode })
}

// 转换为： antdv 支持的数据结构， 支持延迟加载。
// isLeaf: 是否为叶子节点， 也就是最下面的节点了， 不包含 children
function convert(resData, isLeaf) {
    let result: any = []
    if (!resData) {
        return result
    }

    resData.forEach((r) => {
        result.push({ label: r.areaName, value: r.areaId, children: [], isLeaf: isLeaf })
    })
    return result
}
</script>
