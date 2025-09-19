<template>
    <XmeImageViewport.Viewport
        class="camera-image-viewport-with-content--rtc"
        ref="waikuang"
        :style="cssInlineStyleOfEmptyFrameFallbackImage"

        :is-waiting-for-something="isVideoLoading"
        :is-serving-a-content-source="!!isServingAContentSource"
        :content-is-really-available="isVideoReadContent"

        :image-aspect-ratio="16 / 9"
        :should-crop-image-by-viewing-window="true"
        :should-enable-image-panning="false"
        image-viewing-scaling-policy="不允许缩放"
        :top-info-bar-should-exist="true"
        :bottom-info-bar-should-exist="true"
        :allowed-log-max-level_-or_-log-levels-triage="2"
    >
        <template v-slot:cover-of-waiting-hint>
            <WaitingHint_Equalizer
                :animation-pulse-duration-unit-in-seconds="1.25"
            />

            <Transition :mode="'out-in'" name="fade">
                <p :key="cameraDisplayName"><span>{{ $t('相机画面.界面状态.正在连接某相机') }}</span>&nbsp;<em>{{ cameraDisplayName }}</em>&nbsp;<span>...</span></p>
            </Transition>

            <ElButton v-if="shouldHaveButtonOfClose" type="primary" round @click="requestToCloseSignal()">{{ $t('相机画面.功能.按钮.取消连接') }}</ElButton>
        </template>

        <template v-slot:info-top-left>
            <XmeImageViewport.InfoBarItem :label="$t('相机画面.属性名.相机名称：')" :value="cameraDisplayName" />
        </template>

        <template v-slot:info-top-right>
            <slot name="info-top-right"></slot>

            <ElButton
                v-if="shouldShowButtonOfDetails"
                type="primary"
                round
                size="small"
                @click="requestToInspectingDetails()"
            >{{ $t('相机画面.功能.按钮.详情') }}</ElButton>

            <ElButton
                v-if="shouldShowButtonOfClose"
                type="primary"
                round
                size="small"
                @click="requestToCloseSignal()"
            >{{ $t('相机画面.功能.按钮.关闭') }}</ElButton>

            <ElButton
                v-if="shouldShowButtonOfEnlarging"
                type="primary"
                round
                size="small"
                @click="requestToEnlarge()"
            >{{ $t('相机画面.功能.按钮.单窗') }}</ElButton>

            <ElButton
                v-if="shouldShowButtonOfFullScreen"
                type="primary"
                round
                size="small"
                @click="requestToEnterFullScreen()"
            >{{ $t('相机画面.功能.按钮.全屏') }}</ElButton>
        </template>

        <template v-slot:info-bottom-left="slotProps">
            <slot name="info-bottom-left" v-bind="slotProps"></slot>
            <!-- <template v-if="contentIsReallyAvailable">
                <XmeImageViewport.InfoBarItem :label="$t('相机画面.属性名.分辨率：')" :value="" />
                <XmeImageViewport.InfoBarItem :label="$t('相机画面.属性名.帧率：')" :value="" />
                <XmeImageViewport.InfoBarItem :label="$t('相机画面.属性名.字节率：')" :value="" />
            </template> -->
        </template>

        <!-- <template v-slot:info-bottom-right>
            <XmeImageViewport.InfoBarItem :label="$t('相机画面.属性名.信道：')" :value="" />
        </template> -->

        <template v-slot:default="slotProps">
            <div class="webrtc-stream-view-layout">
                <webrtc-stream-view
                    class="webrtc-stream-view-video"
                    ref="webrtcStreamDom"
                    v-model:isLoading="isVideoLoading"
                    v-model:isReadContent="isVideoReadContent"
                    :cameraId="cameraId"
                    :cameraIp="cameraIp"
                    :httpOfferApi="httpOfferApi"
                    :allowed-log-max-level_-or_-log-levels-triage="2"
                    :style="slotProps.imageInlineStyle_Full"
                    @dblclick="slotProps.imageReset()"
                    @click.ctrl="slotProps.imageMoveToCenter()"
                />

                <webrtcStreamKonva
                    v-if="isVideoReadContent && konvaConfigVal?.length"
                    class="webrtc-stream-view-konva-graph"
                    :stageWidthInPixels="slotProps.imageRenderingW"
                    :stageHeightInPixels="slotProps.imageRenderingH"
                    :piniaOfDrawingGraphs="konvaConfigVal"
                />
            </div>
            <slot v-bind="slotProps"></slot>
        </template>

        <template v-slot:image-viewing-window-outer-frame="slotProps">
            <slot name="image-viewing-window-outer-frame" v-bind="slotProps"></slot>
        </template>
    </XmeImageViewport.Viewport>
</template>

<script lang="ts" setup>
import webrtcStreamKonva from '@/components/webrtc-steam-konva.vue'
import webrtcStreamView from '@/components/webrtc-steam.vue'

import type { StyleValue } from 'vue'
import { appSettings } from '@/app-settings'

import WaitingHint_Equalizer from '@/components/WaitingHint_Equalizer.vue'

import {
    XmeImageViewport,
} from '@xinmier/ui--layout-parts'

import type {
    T_GraphsConfigItem2,
} from '@/types/graphs-konva.ts'

import { CAMERA_STREAM_NULL } from '@/utils/constants'

const props = defineProps<{
    cameraId: string | number;
    cameraIp?: string;
    httpOfferApi?: string;
    httpStopStreamApi?: string;
    isConnecting?: boolean;
    cameraDisplayName: string;
    isServingAContentSource?: boolean;
    shouldHaveButtonOfClose?: boolean;
    shouldHaveButtonOfDetails?: boolean;
    shouldHaveButtonOfEnlarging?: boolean;
    shouldHaveButtonOfFullScreen?: boolean;
    graphConfig?: T_GraphsConfigItem2[] | [];
    currentPipelineId: string | undefined;
    graphConfigMap: Map<string, Array<T_GraphsConfigItem2> | [] | undefined> | undefined;
}>()

const $emits = defineEmits<{
    (eventType: 'camera-signal-closed'): void;
    (eventType: 'request-to-inspecting-details'): void;
    (eventType: 'request-to-enlarge'): void;
    (eventType: 'request-to-enter-full-screen'): void;
    (eventType: 'update:isLoading', value: boolean): void;
}>()

const isVideoReadContent = ref(false)

const isVideoLoading = ref(false)

const countOfAllowedButtons = computed<number>(() => {
    let count = 0
    if (props.shouldHaveButtonOfClose) { count++ }
    if (props.shouldHaveButtonOfDetails) { count++ }
    if (props.shouldHaveButtonOfEnlarging) { count++ }
    if (props.shouldHaveButtonOfFullScreen) { count++ }
    return count
})

const shouldShowButtonOfClose = computed<boolean>(() => {
    const {
        shouldHaveButtonOfClose,
        isServingAContentSource,
        isConnecting,
    } = props

    if (countOfAllowedButtons.value === 1 && isConnecting) {
        return false
    }

    return !!(
        shouldHaveButtonOfClose && isServingAContentSource
    )
})

const shouldShowButtonOfDetails = computed<boolean>(() => {
    return !!(props.isServingAContentSource && props.shouldHaveButtonOfDetails)
})

const shouldShowButtonOfEnlarging = computed<boolean>(() => {
    return !!(props.isServingAContentSource && props.shouldHaveButtonOfEnlarging)
})

const shouldShowButtonOfFullScreen = computed<boolean>(() => {
    return !!(props.isServingAContentSource && props.shouldHaveButtonOfFullScreen)
})

function requestToInspectingDetails (): void {
    $emits('request-to-inspecting-details')
}

function requestToCloseSignal (): void {
    stopStream()
    isVideoLoading.value = false

    $emits('camera-signal-closed')
}

function requestToEnlarge (): void {
    $emits('request-to-enlarge')
}

function requestToEnterFullScreen (): void {
    $emits('request-to-enter-full-screen')
}

const konvaConfigVal = ref<T_GraphsConfigItem2[] >()

const webrtcStreamDom = ref()


const cssInlineStyleOfEmptyFrameFallbackImage = computed<StyleValue>(() => {
    if(appSettings.uiDetails.cameraEmptyFrame_FallbackImage){
        return {
            '--xme-image-viewport--fallback-bg-image--when-no-content-source': `url('${appSettings.uiDetails.cameraEmptyFrame_FallbackImage}')`,
        }
    }else {
        return {}
    }

})

const playStream = () => {
    webrtcStreamDom.value && webrtcStreamDom.value.playStream()
}
const stopStream = () => {
    webrtcStreamDom.value && webrtcStreamDom.value.stopStream()
}
const waikuang = ref()
defineExpose({
    playStream,
    stopStream,
})
watch(isVideoReadContent, () => {
    waikuang.value.imageReset()
})

watch(()=> props.graphConfigMap, () => {
    const pipelineId = props.currentPipelineId
    if(!pipelineId || pipelineId === CAMERA_STREAM_NULL || !props.graphConfigMap) return []
    konvaConfigVal.value = props.graphConfigMap?.get(pipelineId)
}, {immediate: true, deep: true})

watch(()=> props.currentPipelineId, (val) => {
    if(!val || val === CAMERA_STREAM_NULL) {
        konvaConfigVal.value = []
    }
}, {immediate: true, deep: true})

</script>

<style lang="scss">
.camera-image-viewport-with-content--rtc {
    height: 100%;

    > .shi-ti--cover-of-waiting-hint {
        display: flex;
        flex-direction: column;
        justify-content: center;

        p {
            margin: 0.5rem 0;
        }
    }

    > .shi-ti--info-bar--top,
    > .shi-ti--info-bar--bottom {
        align-items: center;
        flex-basis: 2rem;
    }

    .shi-ti--info-bar--left-part {
        padding-right: 0.25rem;
    }

    .shi-ti--info-bar--right-part {
        padding-right: 0.25rem;
    }

    .el-button {
        margin: 0.25rem;
        height: 1rem;
    }
    .webrtc-stream-view-layout {
        position: relative;
        .webrtc-stream-view-video {
            position: absolute;
            z-index: 0;
            left: 0;
            top: 0;
        }
        .webrtc-stream-view-konva-graph {
            position: absolute;
            z-index: 3;
            left: 0;
            top: 0;
        }
    }
}

.xme-image-viewport-layout > .shi-ti--image-region-with-spacing > .shi-ti--fallback-image-of-invalid-content{
    background-image: var(--xme-image-viewport--fallback-bg-image--when-no-content-source, none);
    background-size: cover;
}
</style>
