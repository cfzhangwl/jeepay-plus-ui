<template>
  <div>
    <!-- <span>这是一个中转页面，用于刷新页面</span> -->
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const { params, query } = route

let allPath: any = params.path

if (allPath.length > 1) {
  allPath = allPath.join('/')
}
router.replace({ path: '/' + allPath, query })
</script>
