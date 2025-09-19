
<script setup lang="ts">
import {
    xmeDSIC_Solutions_GetRoiCameraBind,
} from '@/data-services/api/index'

import { toZebraLineConfig, CAMERA_STREAM_NULL } from '@/utils'
import type{
    T_GraphsConfigItem2,
} from '@/types/graphs-konva.ts'

import {
    XmeCameraImageViewport,
} from '@/components/CameraImageViewports'

import {
    useStore_ViewportsGrid_Detail,
} from '../pinia'
import type {
    T_Device_ClientSide_Cam_NodeDetails,
} from './types.ts'

import type { 
    T_RoiConfigItem_Api,
 } from '@/pages/event-warn/types'

interface T_Props {
    isReadly: boolean;
}

const props = defineProps<T_Props>()

const vsp_ViewportsGrid = useStore_ViewportsGrid_Detail()

function closeCameraSigal (): void {
    vsp_ViewportsGrid.clearOnPreviewingCamera()
}

async function changePipeline(cameraDetail: T_Device_ClientSide_Cam_NodeDetails) {
    const roiConfig = await getRoiConfig(cameraDetail._id, cameraDetail.currentPipelineId)
    setRoiLineConfig(roiConfig, cameraDetail)
}
async function getRoiConfig(cameraIp: string, pipelineId: string) {
    return await xmeDSIC_Solutions_GetRoiCameraBind({
        cameraId: cameraIp,
        pipelineId,
    })
}
function setRoiLineConfig(roiConfig: T_ResponseDataOfSuccess, singleCamera: T_Device_ClientSide_Cam_NodeDetails) {
    if(roiConfig && roiConfig.code===0 && roiConfig.data && roiConfig.data.configList) {
        const roiList = roiConfig.data.configList as Array<T_RoiConfigItem_Api>
        const cameraRoiLineConfig = singleCamera.konvaConfigRois
        const configList = [] as Array<T_GraphsConfigItem2>
        const currentPipelineId = singleCamera.currentPipelineId || ''

        if(roiList.length) {
            const roiConfig = roiList[0]
            roiConfig.rois.forEach((roi, i) => {
                const line = toZebraLineConfig({
                    points: roi.points.flat(),
                    class_id: 'line-roi'+i,
                    stroke: 'yellow',
                })
                const lineDash = toZebraLineConfig({
                    points: roi.points.flat(),
                    class_id: 'line-roi-copy'+i,
                    dash: [15, 14],
                    stroke: '#000',
                })
                const lineConfig = {
                    vueComponentName: 'v-line',
                    konvaGraphConfig: line,
                } as T_GraphsConfigItem2
                const lineConfigDash = {
                    vueComponentName: 'v-line',
                    konvaGraphConfig: lineDash,
                } as T_GraphsConfigItem2
                configList.push(lineConfig, lineConfigDash)
            })
            cameraRoiLineConfig?.set(currentPipelineId, configList)
        }
    }
}
function setRoiConfigBatch(){
    Promise.all(vsp_ViewportsGrid.statesOfAllViewports.map(async(singleCamera) => {
        const cameraIp  = singleCamera.contentSource?.contentSourceDetails._id || ''
        const currentPipelineId = singleCamera.contentSource?.contentSourceDetails.currentPipelineId || ''
        const roiConfig = await getRoiConfig(cameraIp, currentPipelineId)
        const singleCameraDetail = singleCamera.contentSource?.contentSourceDetails
        singleCameraDetail && setRoiLineConfig(roiConfig, singleCameraDetail)
    }))
}
watch(() => props.isReadly, (readly) => {
    if(readly){
        setRoiConfigBatch()        
    }
})
// const getCurrentKonvaConfig = computed(()=>(currentPipeId: string | undefined, contentSourceDetails: any) => {
//     if(!currentPipeId || currentPipeId === CAMERA_STREAM_NULL || !contentSourceDetails.konvaConfigMap) return []
//     return contentSourceDetails.konvaConfigMap.get(currentPipeId) || []
// })

const currentRtspUri = computed(() => (contentSourceDetails): string => {
    let url = contentSourceDetails.currentRtspUri
    if(contentSourceDetails.currentPipelineId && contentSourceDetails.currentPipelineId===CAMERA_STREAM_NULL){
        url = ''
    }
    return url
})

</script>
<template>
    <section class="viewport-content-wrap" :class="{'grid-two': vsp_ViewportsGrid.statesOfAllViewports.length>1}">
        <template v-for="(item) in vsp_ViewportsGrid.statesOfAllViewports">
            <XmeCameraImageViewport.Viewport_WithRtcVideoCanvas
                ref="webrtcStreamDom"
                :is-serving-a-content-source="!!item?.contentSource?.contentSourceDetails?.currentRtspUri || undefined"
                :camera-display-name="item?.contentSource?.contentSourceDetails?.name || ''"
                :is-loading="false"
                cameraId="listVideoItem"
                :cameraIp="item?.contentSource?.contentSourceDetails?.ipAddress"
                :httpOfferApi="currentRtspUri(item.contentSource?.contentSourceDetails)"
                :currentPipelineId="item.contentSource?.contentSourceDetails?.currentPipelineId || undefined" 
                :currentStreamId="item.contentSource?.contentSourceDetails?.currentStreamId || undefined"
                :graphConfigMap="item.contentSource?.contentSourceDetails.konvaConfigMap || undefined"
                :graphConfigMapforRoi="item.contentSource?.contentSourceDetails.konvaConfigRois || undefined"
                @camera-signal-closed="closeCameraSigal()"
            >
                <template v-slot:info-bottom-left>
                    <div class="toggle-rtsp-url-wrap" v-if="item.contentSource">
                        <span class="label">{{ $t('选择模型') }}:</span>
                        <RtspUriDropDownBox
                            v-model="item.contentSource.contentSourceDetails.currentPipelineId"
                            :options="item.contentSource.contentSourceDetails.pipelineIds"
                            @change="changePipeline(item.contentSource.contentSourceDetails)"
                        />
                    </div>
                    <div class="toggle-rtsp-url-wrap" v-if="item.contentSource">
                        <span class="label">{{ $t('检测结果') }}:</span>
                        <RtspUriDropDownBox
                            v-model="item.contentSource.contentSourceDetails.currentStreamId"
                            :options="item.contentSource.contentSourceDetails.streamList"
                        />
                    </div>
                </template>
            </XmeCameraImageViewport.Viewport_WithRtcVideoCanvas>
        </template>
    </section>
</template>
<style lang="scss">
.viewport-content-wrap {
    width: 100%;
    height: 100%;
    display: grid;
    overflow: auto;
    &.grid-two {
        grid-template-columns: repeat(2, 1fr);
    }
    .xme-layout--viewports-grid{
        grid-template-rows: auto;
    }
}
.viewport-tool-wrap {
    width: 90%;
    height: 48px;
    flex-shrink: 0;
    padding: 8px 2px;
    background: #191C1F;
    box-shadow: 0px -1px 0px 0px #090B0D inset;
    .viewport-btn-group {
        display: flex;
        align-items: center;
        width: 120px;
        height: 100%;
        border-radius: 2px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: #222529;
        .viewport-btn {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            flex: 1;
            height: 100%;
            margin-right: -1px;
            background-color: transparent;
            color: var(--default-text-color);
            cursor: pointer;
            &.active{
                background-color: var(--color-primary);
                &::after {
                    background-color: var(--color-primary);
                }
            }

            .svg-icon {
                width: 0.7rem;
                height: 0.7rem;
            }
            &:last-child {
                &::after {
                    display: none;
                }
            }
            &::after {
                position: absolute;
                right: 0;
                content: "";
                width: 1px;
                height: 13px;
                background-color: var(--grey-border-color-2);
            }
        }
    }
}

.camera-list-pagination-container {
    color: white;

    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;

    > p {
        font-size: 0.65rem;
        width: 14rem;
        text-align: right;
        margin-right: 1rem;

        span {
            margin-right: 0.5em;
        }
    }
    .el-pagination {
        margin-top: 0;
    }
}
</style>