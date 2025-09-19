<template>
    <h2 class="lix-shizhi-area-title">
        {{ prop.title }}
    </h2>
</template>
<script setup lang="ts">
interface T_Prop {
    title: string;
}

const prop = defineProps<T_Prop>()
</script>
<style lang="scss">
.lix-shizhi-area-title {
    flex: 0;
    margin-bottom: 15px;
    padding-bottom: 10px;
    color: #FFF;
    text-shadow: 0px 2px 6px #1433D2;
    font-size: 40px;
    font-style: normal;
    font-weight: 700;
    line-height: 46px; /* 115% */
    letter-spacing: 6.731px;
    background: url(@/assets/icons/svg/lix-shizhi-area-title-line.svg) left bottom no-repeat;
}
</style>