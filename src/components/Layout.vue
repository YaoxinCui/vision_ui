<template>
    <section class="lix-sh-shizhi-layout">
        <header class="layout-top-head">
            <img src="../assets/images/logo.png" alt="" id="logoImage">
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            <div class="logo">
                <span>理想&AI动作防错</span>
                <span>Li Auto</span>
            </div>
            <Topbar />
        </header>
        <div class="layout-main">
            <RouterView />
        </div>
    </section>
</template>
<script setup lang="ts">
import { socketIoClientInstance } from '@/data-services/socket-io-1'

import { userConfig } from '@/pages/pinia/user/index'
const userConfigStore = userConfig()

import { getToken } from '@/utils'

import { i18n } from '@/vue-i18n'
const $t = i18n.global.t

onMounted(() => {
    socketIoClientInstance.on('user/login/repeat', (data: Blob | string | any) => {
        if (data && (data instanceof Object)) {
            const {
                token,
                userName,
            } = data

            if (userConfigStore.userName === userName && token === getToken()) {
                userConfigStore.logOut()
            }
        }
    })
})

onUnmounted(() => {
    socketIoClientInstance.off('user/login/repeat')
})
</script>
<style lang="scss">
.lix-sh-shizhi-layout {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    min-width: 1280px;
    background: linear-gradient(180deg, #0D1539 -9.87%, rgba(13, 21, 57, 0.50) 49.38%, #0D1539 117.37%);

    .layout-top-head {
        flex: 0 0 auto;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        min-height: 90px;
        flex-shrink: 0;
        padding: 0 29px;
        background: #0E1430;
        box-shadow: 0px -1px 0px 0px #090B0D inset;
        #logoImage{
            width: 120px;
            height: auto;
        }
        .title {
            color: #FFF;
            text-shadow: 0px 2px 6px #1433D2;
            font-size: 48px;
            font-style: normal;
            font-weight: 700;
            line-height: 46px;
            /* 95.833% */
            letter-spacing: 6.731px;
            margin-left: 10px;
        }

        .logo {
            color: #FFF;
            text-shadow: 0px 2px 6px #1433D2;
            font-size: 24px;
            font-weight: 700;
            display: block;
            text-align: left;
            letter-spacing: 0.1rem;
        }

        .logo span {
            display: block;
            margin: 5px 0;
        }

        .top-head-right {
            position: absolute;
            top: 0;
            right: 0;
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 300px;
        }
    }

    .layout-main {
        flex: 1 1;
        overflow: auto;
    }

    .xme-image-viewport-layout.zhuang-tai--is-serving-a-content-source--content-ok {
        color: #184bba;
    }

    .xme-image-viewport-layout.zhuang-tai--is-serving-a-content-source--no-content {
        color: var(--xme-image-viewport--status-color--when-source-no-content, #333);
    }

    .xme-image-viewport-layout>.shi-ti--info-bar--top {
        color: #eee;
    }
}

.el-select {
    margin-left: 6px;
    border: none;
    
    .el-select__wrapper {
        background-color: #191C1F;
        padding-right: 10px;
        min-width: 120px;
        user-select: none;
        box-shadow: none;

        .el-input__inner {
            color: #ccc;
            font-size: 12px;
            pointer-events: none;
        }
    }
}

.input-wrap,
.data-gather-picker-date.el-range-editor.el-input__wrapper {
    height: 40px;
    padding: 0 15px;
    border-radius: 6px;
    border: 1px solid #627293;
    background: #191C1F;
    box-shadow: none;

    .el-input__wrapper {
        background-color: transparent;
        border: 0;
        box-shadow: none;
    }
}

.el-date-editor .el-range__icon {
    font-size: 20px;
    color: #CADCFF;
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

                &:hover,
                &.is-hovering {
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

@media screen and (max-width: 1700px) {
    .lix-sh-shizhi-layout {
        .layout-top-head {
            .title {
                letter-spacing: 2px;
                font-size: 38px;

                &:lang(en-US) {
                    font-size: 30px;
                }
            }
        }

        .lix-shizhi-area-title {
            font-size: 34px;

            &:lang(en-US) {
                letter-spacing: 2px;
                font-size: 28px;
            }
        }

        .lix-event-wran-main .main-right .right-top .sub-title {
            font-size: 22px;

            &:lang(en-US) {
                font-size: 18px;
            }
        }
    }
}
</style>