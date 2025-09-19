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
                v-if="shouldShowButtonOfRepair"
                type="primary"
                round
                size="small"
                @click="requestToInspectingRepair()"
            >{{ $t('相机画面.功能.按钮.修复') }}</ElButton>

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
                    ref="webrtcStreamDom"
                    class="webrtc-stream-view-video"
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
                <!-- 结果canvas层 -->
                <webrtcStreamKonva
                    v-if="isVideoReadContent && konvaConfigVal?.length"
                    class="webrtc-stream-view-konva-graph"
                    :stageWidthInPixels="slotProps.imageRenderingW"
                    :stageHeightInPixels="slotProps.imageRenderingH"
                    :piniaOfDrawingGraphs="konvaConfigVal"
                />

                <!-- roi识别区域canvas层 -->
                <webrtcSteamKonvaRois v-if="isVideoReadContent && konvaConfigValRoisList?.length"
                    class="video-konva-rois"
                    :stageWidthInPixels="slotProps.imageRenderingW"
                    :stageHeightInPixels="slotProps.imageRenderingH" 
                    :piniaOfDrawingGraphs="konvaConfigValRoisList || []" 
                />

                <span style="opacity: 0;">{{ realCanvasSize(slotProps.imageRenderingW, slotProps.imageRenderingH) }}</span>
            </div>
            <slot v-bind="slotProps"></slot>
        </template>

        <template v-slot:image-viewing-window-outer-frame="slotProps">
            <slot name="image-viewing-window-outer-frame" v-bind="slotProps"></slot>
        </template>
    </XmeImageViewport.Viewport>
</template>

<script lang="ts" setup>
import webrtcStreamView from '@/components/webrtc-steam.vue'
import webrtcStreamKonva from '@/components//webrtc-steam-konva.vue'
import webrtcSteamKonvaRois from '@/components/webrtc-steam-konva-rois.vue'

import type { StyleValue } from 'vue'
import { appSettings } from '@/app-settings'

import WaitingHint_Equalizer from '@/components//WaitingHint_Equalizer.vue'

import {
    XmeImageViewport,
} from '@xinmier/ui--layout-parts'

import type {
    T_KonvaGroupConfig,
    T_GraphsConfigItem2,
} from '@/types/graphs-konva'

import {
    CAMERA_STREAM_NULL,
} from '@/utils'

import { cloneDeep } from 'lodash'
// import {
//     Xme_CameraWebrtcRepair,
// } from '@/data-services/interfaces/videos-and-images'

import { i18n } from '@/vue-i18n'
const $t = i18n.global.t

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
    shouldHaveButtonOfRepair?: boolean;
    graphConfig?: T_GraphsConfigItem2[] | [];
    /** 当前检测结果id */
    currentStreamId: string | undefined;
    /** 当前roi区域模型id */
    currentPipelineId: string | undefined;
    /** 检测结果序列 */
    graphConfigMap?: Map<string, {
        configKonvaList? : Array<T_KonvaGroupConfig>;
    }>;
    /** roi识别区域序列 */
    graphConfigMapforRoi?: Map<string, Array<T_GraphsConfigItem2>>;
    // graphConfigMap: Map<string, Array<T_GraphsConfigItem2> | [] | undefined> | undefined;
}>()

const $emits = defineEmits<{
    (eventType: 'request-to-inspecting-repair'): void;
    (eventType: 'camera-signal-closed'): void;
    (eventType: 'request-to-inspecting-details'): void;
    (eventType: 'request-to-enlarge'): void;
    (eventType: 'request-to-enter-full-screen'): void;
    (eventType: 'update:isLoading', value: boolean): void;
}>()

const isVideoReadContent = ref(false)
const isVideoLoading     = ref(false)

const konvaConfigVal         = ref<T_KonvaGroupConfig[]>() // 目标结果组
const konvaConfigValRoisList = ref<T_GraphsConfigItem2[]>() // roi识别区组

const canvasSize = reactive({
    w: 0, h: 0,
})
const realCanvasSize = computed(()=>(w?:number,  h?:number) => {
    canvasSize.w = w || 0
    canvasSize.h = h || 0
})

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
const shouldShowButtonOfRepair = computed<boolean>(() => {
    return !!(props.isServingAContentSource && props.shouldHaveButtonOfRepair)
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
// const isRepairLock = ref(false)
function requestToInspectingRepair(): void {
    // isVideoLoading.value = true
    $emits('request-to-inspecting-repair')
}
// $t('已修复')

// async function requestedTo_InspectRepair (): Promise<void> {
//     if (!props.httpOfferApi) { return }
//     isRepairLock.value = true
//     const cameraStreamUrl = props.httpOfferApi.split('/')
//     if(cameraStreamUrl.length){
//         const cameraStreamId  = cameraStreamUrl[cameraStreamUrl.length-1]
//         try {
//             const res = await Xme_CameraWebrtcRepair({
//                 stream_id: cameraStreamId,
//             })
//             if(res && res.code===0) {
//                 ElMessage({
//                     type: 'success',
//                     message: $t('已修复'),
//                 })
//             }
//         } catch (error) {
//             console.log(error)
//         }
//         setTimeout(() => {
//             isRepairLock.value = false
//         }, 1000)
//     }
// }


const webrtcStreamDom = ref()

const cssInlineStyleOfEmptyFrameFallbackImage = computed<StyleValue>(() => {
    return {
        '--xme-image-viewport--fallback-bg-image--when-no-content-source': `url('${appSettings.uiDetails.cameraEmptyFrame_FallbackImage}')`,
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

// watch(()=> props.graphConfigMap, () => {
//     const pipelineId = props.currentPipelineId
//     if(!pipelineId || pipelineId === CAMERA_STREAM_NULL || !props.graphConfigMap) return []
//     konvaConfigVal.value = props.graphConfigMap?.get(pipelineId)
// }, {immediate: true, deep: true})

// watch(()=> props.currentPipelineId, (val) => {
//     if(!val || val === CAMERA_STREAM_NULL) {
//         konvaConfigVal.value = []
//     }
// }, {immediate: true, deep: true})

watch([()=> props.graphConfigMap, () => canvasSize], (val) => {
    const streamId = props.currentStreamId
    if(!streamId || streamId === CAMERA_STREAM_NULL || !props.graphConfigMap){
        konvaConfigVal.value = []
        return
    }
    const streamVal = props.graphConfigMap?.get(streamId)

    const piniaOfDrawingGraphs = streamVal?.configKonvaList || []
    if(!piniaOfDrawingGraphs.length){
        konvaConfigVal.value = []
        return
    }

    const list = cloneDeep(piniaOfDrawingGraphs)
    const newConfigList = [] as T_KonvaGroupConfig[]
    list.forEach(item => {
        const konvaItemGroupConfig = item.konvaGraphConfig
        const newConfig = {
            vueComponentName: item.vueComponentName,
            konvaGraphConfig: {...item.konvaGraphConfig},
            GraphsConfigItems:  item.GraphsConfigItems ?[...item.GraphsConfigItems] : [],
        }
        const boxX = Number(( canvasSize.w * (konvaItemGroupConfig.x || 0)).toFixed(1)) // 转换后-组-相对画面的x坐标
        const boxY = Number((canvasSize.h * (konvaItemGroupConfig.y || 0)).toFixed(1)) // 转换后-组-相对画面的y坐标
        const boxW = Number(( canvasSize.w * (konvaItemGroupConfig.width || 0)).toFixed(1)) - (konvaItemGroupConfig.strokeWidth || 0)  // 转换后-组内-矩形框的宽
        const boxH = Number((canvasSize.h * (konvaItemGroupConfig.height || 0)).toFixed(1)) - (konvaItemGroupConfig.strokeWidth || 0) // 转换后-组内-矩形框的高

        if(konvaItemGroupConfig) {
            newConfig.konvaGraphConfig.x = boxX
            newConfig.konvaGraphConfig.y = boxY
        }
        newConfig.GraphsConfigItems.forEach(child => {
            const chlidConfig = child.konvaGraphConfig

            if(chlidConfig) {
                if(chlidConfig.uiDirection && chlidConfig.uiDirection==='bottom') {
                    chlidConfig.y = boxH - chlidConfig.height!
                }
                chlidConfig.width  = boxW
                chlidConfig.height = chlidConfig.height! <1? boxH : chlidConfig.height
                if(boxW > 70 && chlidConfig.text && chlidConfig.textSubInfo) {
                    chlidConfig.text = chlidConfig.textSubInfo + chlidConfig.text
                }
            }
        })
        newConfigList.push(newConfig)
    })
    konvaConfigVal.value = newConfigList
    // console.log('konvaConfigVal', konvaConfigVal.value)

}, {immediate: true, deep: true})

function updataKonvaConfigValRoisList() {
    const currentPipelineId = props.currentPipelineId
    if(!currentPipelineId || currentPipelineId === CAMERA_STREAM_NULL || !props.graphConfigMapforRoi) {
        konvaConfigValRoisList.value = []
        return
    }
    const roisVal = props.graphConfigMapforRoi?.get(currentPipelineId)
    const piniaOfDrawingGraphsRoi = roisVal || []

    if(!piniaOfDrawingGraphsRoi.length){
        konvaConfigValRoisList.value = []
        return
    }

    const list = cloneDeep(piniaOfDrawingGraphsRoi)
    konvaConfigValRoisList.value = list
}

/** 监听检测结果streamId的变化 清空检测结果数据 */
watch(()=> props.currentStreamId, (val) => {
    if(!val || val === CAMERA_STREAM_NULL) {
        konvaConfigVal.value = []
    }
}, {immediate: true, deep: true})

/** 监听模型pipelineId的变化, 更新roi数据序列 */
watch(()=> props.currentPipelineId, () => {
    updataKonvaConfigValRoisList()
}, {immediate: true, deep: true})

/** 监听父级roi数据变化, 更新roi数据序列 */
watch(()=> props.graphConfigMapforRoi, () => {
    updataKonvaConfigValRoisList()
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
            z-index: 9;
            left: 0;
            top: 0;
        }
        .video-konva-rois {
            position: absolute;
            z-index: 3;
        }
        .webrtc-stream-view-movement {
            position: absolute;
            width: 100%;
            height: 100%;
            z-index: 5;
            left: 10px;
            top: 25px;
            text-shadow: 0 0 2px #333;
            font-size: 18px;
        }
    }
}
</style>
