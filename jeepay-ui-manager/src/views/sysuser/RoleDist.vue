<template>
  <a-drawer
    v-model:visible="vdata.isShow"
    title="分配角色"
    width="30%"
    :mask-closable="true"
    @close="vdata.isShow = false"
  >
    <div>
      <div :style="{ borderBottom: '1px solid #E9E9E9' }">
        <a-checkbox
          :checked="vdata.checkedVal.length != 0 && vdata.allRoleList.length === vdata.checkedVal.length"
          :indeterminate="vdata.checkedVal.length != 0 && vdata.allRoleList.length != vdata.checkedVal.length"
          @change="onCheckAllChange"
        >
          全选
        </a-checkbox>
      </div>
      <br>
      <a-checkbox-group v-model:value="vdata.checkedVal" :options="vdata.allRoleList" />
    </div>

    <div class="drawer-btn-center">
      <a-button :style="{ marginRight: '8px' }" @click="vdata.isShow = false">
        <close-outlined />
        取消
      </a-button>
      <a-button type="primary" :loading="vdata.confirmLoading" @click="handleOkFunc">
        <check-outlined />
        保存
      </a-button>
    </div>
  </a-drawer>
</template>

<script lang="ts" setup>
import { $uSysUserRoleRela, req, reqLoad, API_URL_ROLE_LIST, API_URL_USER_ROLE_RELA_LIST } from '@/api/manage'
import {ref,reactive} from 'vue'
import {message} from 'ant-design-vue'

  const props =defineProps({
    callbackFunc: { type: Function,default:null }
  })

  
    const vdata = reactive ({
      confirmLoading: false, // 显示确定按钮loading图标
      isShow: false, // 是否显示弹层/抽屉
      recordId: null, // 更新对象ID

      allRoleList: []as any[], // 全部的角色集合 {label: '', value: ''}
      checkedVal: []as any[] // 已选择的数据集合
    })


defineExpose({show})
  function show (recordId) { // 弹层打开事件
      // 重置数据
     vdata.allRoleList = []
     vdata.checkedVal = []
      vdata.confirmLoading = false // 关闭loading
      vdata.recordId = recordId

      // 查询所有角色列表
      reqLoad.list(API_URL_ROLE_LIST, { pageSize: -1, roleType: 1 }).then(res => {
        if (res.total <= 0) {
          return message.error(`当前暂无角色，请先行添加`)
        }

        vdata.allRoleList = []
        res.records.map(role => {
          vdata.allRoleList.push({ label: role.roleName, value: role.roleId })
          vdata.isShow = true
        })

        // 查询已分配的列表
        req.list(API_URL_USER_ROLE_RELA_LIST, { pageSize: -1, userId: recordId }).then(relaRes => {
          relaRes.records.map(rela => {
             vdata.checkedVal.push(rela.roleId)
          })
        })
      })
    }

   function handleOkFunc () { // 点击【确认】按钮事件
     

      vdata.confirmLoading = true // 显示loading
      $uSysUserRoleRela(vdata.recordId, vdata.checkedVal).then(res => {
        message.success('更新成功！')
        vdata.isShow = false

        if (props.callbackFunc !== undefined) {
          props.callbackFunc() // 刷新列表
        }
      }).catch(res => { vdata.confirmLoading = false }) // 恢复loading
    }

  function  onCheckAllChange (e) { // 点击全选/非全选的状态更改
     

      vdata.checkedVal = []
      if (e.target.checked) { // 全选
        vdata.allRoleList.map(role => { vdata.checkedVal.push(role.value) })
      }
    }
</script>
