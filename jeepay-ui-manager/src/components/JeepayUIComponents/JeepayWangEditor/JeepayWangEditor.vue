<template>
  <div style="border: 1px solid #ccc">
    <Toolbar
      style="border-bottom: 1px solid #ccc"
      :mode="mode"
      :editor="editorRef"
      :defaultConfig="toolbarConfig"
    />
    <Editor
      v-model="valueHtml"
      :mode="mode"
      :defaultConfig="editorConfig"
      :style="{ height: props.height, 'overflow-y': 'hidden' }"
      @onCreated="handleCreated"
    />
  </div>
</template>
<script lang="ts" setup>
import '@wangeditor/editor/dist/css/style.css' // 引入 css
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { IToolbarConfig } from '@wangeditor/editor'
import { computed, shallowRef, onBeforeUnmount, getCurrentInstance, ref, h } from 'vue'
import storage from '@/utils/jeepayStorageWrapper'

import { $getUploadFormParams,  API_URL_UPLOAD_SINGLE_FILE_URL, } from '@/api/manage'
import axios from 'axios'

const { $infoBox } = getCurrentInstance()!.appContext.config.globalProperties

const props: any = defineProps({
  value: { type: String, default: '' },

  height: { type: String, default: '300px' },

  hideToolbar: {
    type: Array,
    default: () => ['fullScreen', 'uploadVideo', 'insertVideo', 'deleteVideo'],
  }, // 工具栏中隐藏项
})

const emit = defineEmits(['update:value'])

const valueHtml = computed({
  get() {
    return props.value
  },
  set(value: string) {
    emit('update:value', value)
  },
})

// 编辑器实例，必须用 shallowRef
const editorRef = shallowRef()

const mode = ref('simple')
// 隐藏编辑器菜单中，一些菜单项
const toolbarConfig: Partial<IToolbarConfig> = {
  // 隐藏 全屏放大  上传视频  等
  excludeKeys: props.hideToolbar,
}
const editorConfig = {
  placeholder: '请输入内容...',

  MENU_CONF: {
    /* 菜单配置，下文解释 */
  },
}

// 编辑器配置
editorConfig.MENU_CONF['uploadImage'] = {
  base64LimitSize: 10 * 1024, // 10kb以内的图片不上传
  // // 用户自定义上传图片
  customUpload(file, insertFn) {
    $getUploadFormParams(file, 'notice')
      .then((res) => {
        // 如果值为LOCAL_SINGLE_FILE_URL 则是本地存储
        if (res.formActionUrl == 'LOCAL_SINGLE_FILE_URL') {
          res.bizType = 'notice'
          res.formActionUrl = API_URL_UPLOAD_SINGLE_FILE_URL
        }
        //uploadRes没用处
        upLoadFile(res.formActionUrl,res.formParams,file,res.bizType,insertFn).then(
          (uploadRes) => {
          // 如果存在bizTye 则是本体存储 需要在 请求回来后显示图片
          if (res.bizType) return
          insertFn(res.ossFileUrl, file.name, res.ossFileUrl)
        }
      )
      })
      .catch((err) => {
        $infoBox.message.success('上传失败', err)
      })
  },
}

//上传图片
const upLoadFile = (url, data, file, bizType, insertFn) => {
  let formData = new FormData()
  if (bizType) formData.append('bizType', bizType)
  formData.append('OSSAccessKeyId', data.OSSAccessKeyId)
  formData.append('key', data.key)
  formData.append('Signature', data.Signature)
  formData.append('policy', data.policy)
  formData.append('success_action_status', data.success_action_status)
  formData.append('file', file)
  return axios({
    url: url,
    method: 'POST',
    data: formData,
    headers: {
      iToken: storage.getToken(),
      'content-type': 'multipart/form-data',
    },
  }).then(({ data }) => {
    // 如果为本地存储 显示图片
    if (bizType) {
      insertFn(data.data)
    }
  })
}

// 组件销毁时，也及时销毁编辑器
onBeforeUnmount(() => {
  const { value } = editorRef
  if (value === null) return
  value.destroy()
})
const handleCreated = (editor: any) => {
  editorRef.value = editor // 记录 editor 实例，重要！
}
</script>
<style lang="scss" scoped></style>
