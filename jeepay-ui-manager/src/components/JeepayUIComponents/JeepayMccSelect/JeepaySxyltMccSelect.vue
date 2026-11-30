<template>
  <a-select
    show-search
    :value="props.value"
    :options="allList"
    placeholder="选择行业"
    @change="changeFunc"
  />
</template>
  <script lang="ts" setup>
  import { defineProps, defineEmits } from 'vue'
  import allList from './mccSxyltpay.json'
  
  // 定义组件的传入参数 
  const props = defineProps({
      value: { type: String, default: '' }
  })
  
  // emit： 向父组件进行通讯。 
  const emit = defineEmits(['update:value', 'change'])
  
  // 当属性发生了变化， 需要通过函数向父组件通信 --》 父组件再通知子组件进行数据的变化。 
  function changeFunc(value, selectedOptions){
      emit('change', selectedOptions)
      emit('update:value', value)
  }
  
  </script>
  
  