<template>
  <div class="result-err">
    <img src="~@/assets/svg/404.svg" alt="">
    <div>
      抱歉，您访问的页面不存在。
    </div>
    <a-button type="primary" style="margin-top:30px" @click="toHome">
      返回首页
    </a-button>
  </div>
</template>

<script setup lang="ts" name="Exception404">
import { useRouter } from 'vue-router'

const router = useRouter()

function toHome () {
  router.push({ path: '/' })
}

</script>