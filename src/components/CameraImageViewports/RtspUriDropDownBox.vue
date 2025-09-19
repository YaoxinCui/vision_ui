<template>
    <ElSelect
        v-bind="$attrs"
        popper-class="popper-style"
        :popper-append-to-body="false"
    >
        <ElOption
            v-for="(item, index) in props.options"
            :key="index"
            :label="item.label"
            :value="item.value"
        >
            <slot name="default" :option="item"></slot>
        </ElOption>
    </ElSelect>
</template>

<script lang="ts" setup>
export interface I_options {
    label: string | number,
    value: string | number | object | boolean,
}

const props = defineProps<{
    options: I_options[]
}>()

</script>

<style lang="scss">
.toggle-rtsp-url-wrap {
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    gap: 6px;
    margin: 0.5rem;
    .label {
        display: inline-block;
        width: 5rem;
        color: #eee;
    }
}
.viewport-content-wrap .el-select {
    border: none;
    .el-input {
        height: 20px;
        .el-input__wrapper {
            background-color: #24262D;
            padding-right: 10px;
            width: 120px;
            user-select: none;
            .el-input__inner {
                color: #ccc;
                font-size: 12px;
                pointer-events: none;
            }
        }
    }
}

.el-popper {
    inset: 40.6px auto auto 20px;
    .popper-style {
        background-color: #24262D;
        color: #fff;
        .el-select-dropdown__list {
            .el-select-dropdown__item {
                padding: 0 10px;
                color: #fff;
                &:hover {
                    background-color: #444;
                }
                &.hover {
                    background-color: #444;
                }
            }
        }
        .el-popper__arrow::before {
            background-color: transparent;
        }
    }
}
</style>