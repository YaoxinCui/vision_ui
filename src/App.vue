<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const i18n = useI18n()

watch(i18n.locale, (locale: any)=> {
    if(locale==='zh-Hans'){
       document.documentElement.setAttribute('lang', 'zh-Hans-CN')
    }
    if(locale==='en'){
      document.documentElement.setAttribute('lang', 'en-US')
    }
}, {immediate: true})
</script>

<template>
  <router-view/>
</template>

<style>
#app {
  height: 100vh;
}
</style>
