<template>
  <a-modal v-model:visible="visible" title="权限列表" :footer="null" width="50vw">
    <a-row gutter="16" class="search-wrap">
      <a-col :span="12">
        <a-input v-model:value="vdata.entName" placeholder="请输入权限名称" @pressEnter="searchFunc" />
      </a-col>
      <a-col :span="2">
        <a-button type="primary" @click="searchFunc">搜索</a-button>
      </a-col>
      <a-col :span="2">
        <a-button @click="resetFunc">重置</a-button>
      </a-col>
    </a-row>
    <a-table :columns="columns" :data-source="vdata.dataSource">
      <template #bodyCell="{ column, record }">
        <a-button v-if="column.dataIndex === 'opt'" type="link" @click="copyEntId(record.entId)"> 复制 </a-button>
      </template>
    </a-table>
  </a-modal>
</template>
  
  <script setup>
  import { ref, reactive } from 'vue'
  import { $getEntTree } from '@/api/manage'
  const visible = ref(false)
  const vdata = reactive({
      dataSource: [],
      originData: [],
  })
  const columns = [
      { title: '权限名称', dataIndex: 'entName' },
      { title: '权限标识', dataIndex: 'entId' },
      { title: '操作', dataIndex: 'opt' },
  ]
  const close = () => {
      visible.value = false
  }
  const open = () => {
    vdata.dataSource= []
    vdata.originData = []
    getEntTree()
    visible.value = true
  }
  // 获取权限数据
  const getEntTree = () => {
      $getEntTree().then((res) => {
          formatData(res)
          vdata.dataSource = JSON.parse(JSON.stringify(vdata.originData))
      })
  }
  // 格式化数据 树形结构 转为 列表结构
  const formatData = (data) => {
      data.forEach((item) => {
          vdata.originData.push(item)
          if (item.children) {
              item.children.forEach((child) => {
                  child.entName = item.entName + '_' + child.entName
              })
              formatData(item.children)
              delete item.children
          }
      })
  }
  function copyEntId(val) {
      // 判断是否打开调试控制台
      const copyText = val
      const inputEl = document.createElement('input')
      inputEl.setAttribute('value', copyText)
      document.body.appendChild(inputEl)
      inputEl.select()
      if (document.execCommand('copy')) {
          document.execCommand('copy')
          document.body.removeChild(inputEl)
      } else {
          document.body.removeChild(inputEl)
      }
  }
  const searchFunc = () => {
      vdata.dataSource = vdata.originData.filter((item) => item.entName.includes(vdata.entName))
  }
  const resetFunc = () => {
      vdata.entName = ''
      vdata.dataSource = JSON.parse(JSON.stringify(vdata.originData))
  }
  defineExpose({ close, open })
  </script>
  
  <style lang="less" scoped>
  .search-wrap {
      margin-bottom: 20px;
      transform: translateX(30px);
  }
  </style>
  