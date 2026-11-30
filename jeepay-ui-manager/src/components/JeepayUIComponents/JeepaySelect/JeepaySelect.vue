<template>
  <div class="jee-select" :class="{'table-search-item': props.notTbaleSearchClass}">
    <a-select
      v-if="!props.onlyUseCss"
      v-model:value="vdata.value"
      :allowClear="props.allowClear" 
      :mode="props.mode"
      v-bind="attrs"
      @change="change"
    >
      <slot />
    </a-select>

    <slot v-if="props.onlyUseCss" />

    <label :class="{ 'select-up': isUp }" style="pointer-events: none;">{{ placeholder }}</label>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, reactive, useAttrs } from 'vue'

const emits = defineEmits(['update:value', 'change'])

const attrs = useAttrs() // 获取没有被props接收的值，透传给a-select

// 定义父组件的传参和类型
const props = defineProps({
  placeholder: { type: String, default: '' },
  value: { type: String, default: '' },
  mode: { type: String, default: '' }, // 模式 多选/单选/标签
  onlyUseCss: { type: Boolean, default: false }, // 仅使用样式
  allowClear: { type: Boolean, default: true }, // 清空叉号

  notTbaleSearchClass: { type: Boolean, default: true }, // 取消table-search-class 这个样式类
})
let isUp = ref(false) // 文字是否上移

const vdata: any = reactive({
  value: '',

  emptyFlag: false, // 用于‘全部’选项 ，全部的value一般都是空或undefined，也要让文字上移
})

// 1.进入页面时触发监听  2.重置时触发监听
watch(() => props.value, () => {

  // 非空值(单选时，不能是空字符串， 多选时不能是空数组)
  if (props.mode == 'multiple' && props.value.length != 0) {
    vdata.value = props.value
    isUp.value = true
  } else if (props.mode !== 'multiple' && props.value !== '') {
    vdata.value = props.value
    isUp.value = true
  } else {
    vdata.value = undefined
    isUp.value = false
  }
 
}, { immediate: true })

// 选中后的回掉
const change = (e) => {
  isUp.value = true
  emits('update:value', e) // 给父组件传值
  emits('change', e) // 给父组件传值
}

// 重置的方法，一般只给二次封装的组件使用，正常的页面不用
const reset = () => {
  vdata.value = undefined
  isUp.value = false
}

defineExpose({ reset })

</script>

<style scoped lang="less">
.jee-select {
  position: relative;
  min-width: 200px;

  /deep/ .ant-select {
    width: 100%;
    outline: 0;
    transition: all 0.2s ease;
    height: 34px;
    border-color: #e6e7ed;
  }

  label {
    user-select: none;
    position: absolute;
    left: 17px;
    bottom: 50%;
    transform: translateY(50%);
    padding: 0px 5px;
    color: #bfbfbf;
    font-size: 13px;
    transition: all 0.2s ease;
    border-radius: 3px;
    line-height: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: initial;
    z-index: 1;
  }

  .ant-select-open+label {
    font-weight: normal;
    font-size: 12px;
    letter-spacing: 0.05em;
    text-align: left;
    color: var(--ant-primary-color);
    background: #fff; // 更换背景色
    transform: translateY(-12px);
  }

  .select-up {
    font-size: 12px;
    background: #fff; // 更换背景色
    transform: translateY(-12px);
  }

}
</style>
