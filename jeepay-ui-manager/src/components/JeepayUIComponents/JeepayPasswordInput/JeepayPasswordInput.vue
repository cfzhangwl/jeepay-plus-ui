<template>
  <div class="input-wrapper" :style="{ marginBottom: mb }">
    <div class="label">{{ label }}</div>
    <div class="input-main">
      <a-input
        ref="refPasInput"
        v-model:value="vdata.inputValue"
        type="number"
        :autofocus="focus"
        :maxlength="maxL"
        class="pasworrd-input"
        @change="changeInput"
      />
      <template v-for="v in maxL" :key="v">
        <div class="input-item" :class="{ active: v <= vdata.inputValue.length }" />
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
const emits = defineEmits(['update:value'])
const props = defineProps({
    maxL: {
        type: Number,
        default: 6,
    },
    disabled: {
        type: Boolean,
        default: false,
    },
    label: {
        type: String,
        default: '',
    },
    mb: {
        type: String,
        default: '0px',
    },
    value: {
        type: [String, Number],
        default: '',
    },
    focus: {
        type: Boolean,
        default: false,
    },
})
watch(
    () => props.value,
    () => {
     
        vdata.inputValue = props.value
    }
)
const refPasInput = ref(null)
const vdata = reactive({
    inputValue: '',
})
const changeInput = (e) => {
    if (props.disabled) return
    if (vdata.inputValue.length > props.maxL) {
        vdata.inputValue = vdata.inputValue.slice(0, props.maxL)
        return false
    }
    emits('update:value', e.target.value)
}
const focusInput = () => {
    refPasInput.value.focus()
}
defineExpose({ focusInput })
</script>

<style lang="less" scoped>
.input-wrapper {
    .label {
        margin-bottom: 10px;
        font-size: 14px;
        color: rgba(0, 0, 0, 0.7);
    }
    .input-main {
        position: relative;
        display: flex;
        gap: 0 10px;
        width: max-content;
        height: 36px;
        .pasworrd-input {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            z-index: 99;
            opacity: 0;
        }
    }
    .input-item {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 6px;
        border: 1px solid rgba(0, 0, 0, 0.12);
        background: #fff;
        &::after {
            content: '';
            display: block;
            width: 10px;
            height: 10px;
            border-radius: 50%;
        }
    }
    .active {
        &::after {
            background: #000;
        }
    }
}
</style>
