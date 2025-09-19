<template>
    <section class="lix-event-wran-main">
        <div class="flex-direction-column main-left">
            <areaTitle :title="$t('现场监控')" />
            <div class="card-border camera-view-wrap">
                <centerViewCameraHome :isReadly="completeInit" />
                <div class="camera-pagination-wrap">
                    <!-- 分页 -->
                    <el-pagination v-bind="{
                        total: pageConfigCamera.totalCamera,
                        pageSize: pageConfigCamera.pageSize,
                        layout: 'total, prev, pager, next',
                        background: true,
                        small: true,
                    }" :prev-icon="CaretLeft" :next-icon="CaretRight" :page-size="pageConfigCamera.pageSize"
                        @current-change="handleSizeChange" class="GeneralTable-pagination">
                        <template #default>
                            <span class="total-number">{{ `共有 ${pageConfigCamera.totalCamera} 条` }}</span>
                        </template>
                    </el-pagination>
                </div>
            </div>
        </div>
        <div class="flex-direction-column main-right">
            <div class="flex-direction-column right-top">
                <areaTitle :title="$t('告警信息')" />
                <DataGatheringList ref="warnVideoListDom" :cameraIp="activeCamera" @getVideoRow="getVideoRow" />
            </div>
        </div>
    </section>
    <videoPreviewDialog v-model:video-dialog-visible="videoDialogVisible" :video-url="videoUrl" :img-list="phoneImgList"
    :renderVideo="dialogRenderVideo" :camera-results="cameraResultsTxt" :playStartTime="videoStartTime" />
</template>
<script setup lang="ts">
import { CaretLeft, CaretRight, WarnTriangleFilled } from '@element-plus/icons-vue'
import appEnvironment from '@/app-environments'
import areaTitle from '@/pages/components/area-title.vue'
import {
    socketIoClientInstance
} from '@/data-services/socket-io-1'

import type {
    // T_DeviceVideoSearch,
    T_DeviceBindSearch,
    T_PipelinesListItem,
} from '@/data-services/api/types'
import type {
    T_Camera_List_Item,
    T_SocketPipelineWarnReason,
} from './types'
import type {
    T_SocketPipelineMovementData,
    T_Device_ClientSide_Cam_NodeDetails,
} from '../components/types.ts'


import {
    xmeDSIC_Solutions_GetDevicesBind,
    GetEquipments_CameraList,
    getSingleCamera_RtspFullUri,
    xmeDSIC_Solutions_GetWarnList,
    xmeDSIC_Solutions_GetWorkList
    // GetDevicesVideoList,
    // warnStatistics,
} from '@/data-services/api/index'

import {
    CAMERA_STREAM_ID,
    getKonvaListOfGroup,
    formatStreamIdList,
} from '@/utils'

import {
    cameraWarnConfig,
    useStore_ViewportsGrid_Home,
} from '@/pages/pinia'
const vsp_ViewportsGrid = useStore_ViewportsGrid_Home()
const cameraWarnListStore = cameraWarnConfig()
const actionList = ref<TableRow[]>([]);  //工序列表
const actionTotalRecords = ref(0);
const actionCurrentPage = ref(1);
const actionPageSize = ref(10);
const {
    networkHosts: {
        apiServer1: {
            fullHost,
        },
    },
} = appEnvironment
let url_pro = new URL(fullHost)//服务器IP地址
// url_pro.href = 'http://192.168.1.34:8090'
url_pro.port = '5001'
const warnList = ref<TableRow[]>([]);   //报警列表
const warnTotalRecords = ref(0);
const warnCurrentPage = ref(1);
const warnPageSize = ref(5);


//视频播放相关
const videoDialogVisible = ref(false)
const videoUrl = ref('')
const dialogRenderVideo = ref(false)
const cameraResultsTxt = ref<T_RectGraphResultItem[]>([])
const videoStartTime = ref(0)
const videoCameraIp = ref('')

import { i18n } from '@/vue-i18n'
import axios from 'axios'
const $t = i18n.global.t
const completeInit = ref(false)
const cameraList = ref<T_Device_ClientSide_Cam_NodeDetails[]>()
const cameraViewData = ref<T_Device_ClientSide_Cam_NodeDetails[]>()
const pipelinesData = ref<T_PipelinesListItem[]>([])
// const cameraVideoList = ref<T_Camera_Video_Row[]>([])
const currentDate = new Date()
const endDate = new Date(currentDate)
currentDate.setHours(0, 0, 0, 0)
endDate.setHours(23, 59, 59, 999)

const pageConfigCamera = reactive({
    pageSize: 4,
    pageNumber: 0,
    totalCamera: 0,
})

const pageConfigBindCard = reactive({ // 已绑定卡片页参数
    pageSize: 20,
    currentPageNaum: 0,
    totalPipelines: 0,
    allPageNum: 0,
})
const warnHelmetTotal = ref(0)
const warnPhoneTotal = ref(0)


//获取报警列表
const getWarnList = async () => {
    try {
        const data = {
            page: warnCurrentPage.value - 1,
            size: warnPageSize.value
        };
        const res = await xmeDSIC_Solutions_GetWarnList(data)
        warnList.value = res.data.data;
        warnTotalRecords.value = res.data.totalRecords;
    } catch (error) {
        console.error('请求失败：', error);
    }
}


//获取工序列表  
const getWorkList = async () => {
    try {
        const data = {
            page: actionCurrentPage.value - 1,
            size: actionPageSize.value
        };
        const res = await xmeDSIC_Solutions_GetWorkList(data);

        actionList.value = res.data.data;
        actionTotalRecords.value = res.data.totalRecords;
    } catch (error) {
        console.error('请求失败：', error);
    }
};


// 处理分页变化
const actionHandlePageChange = (newPage) => {
    actionCurrentPage.value = newPage;
}
const warnHandlePageChange = (newPage) => {
    warnCurrentPage.value = newPage;
}
// 监听分页大小和当前页变化，重新获取数据
// watch([warnCurrentPage, warnPageSize], () => {
//     getWarnList();
// });
// watch([actionCurrentPage, actionPageSize], () => {
//     getWorkList();
// });

//视频播放
async function getVideoRow(videoRow: T_Warn_List_Row): Promise<void> {
    const videoPath = videoRow.video?.replace(/^\/+/, '');
    dialogRenderVideo.value = true
    // videoUrl.value = videoRow.video ? url_pro.href + videoRow.filename : ''
    const videoUrlValue = videoRow.video ? `${url_pro.href}${videoPath}` : ''
    videoUrl.value = videoUrlValue
    videoCameraIp.value = videoRow.addr
    videoStartTime.value = videoRow.videoStart || 0
    await axios.get(videoUrlValue).then(res => {
        cameraResultsTxt.value = res.data || []
    }).catch(error => {
        console.log(error)
    })
    videoDialogVisible.value = true
}


async function getCameraList(paginationPageIndex?: number): Promise<void> {
    const params = {
        entriesPerPage: pageConfigCamera.pageSize,
        pageNumber: paginationPageIndex === undefined ? pageConfigCamera.pageNumber : paginationPageIndex,
        condition: { ...{ device_type: 1 } },
    }
    return GetEquipments_CameraList(params).then(async (res) => {
        if (res && res.code == 0) {
            const {
                devicesList, totalDevices,
            } = res.data
            cameraList.value = devicesList || []
            pageConfigCamera.totalCamera = totalDevices

            if (cameraList.value) {
                cameraViewData.value = [...cameraList.value] //.filter(item => item.online)

                const cameraView = cameraViewData.value as T_Device_ClientSide_Cam_NodeDetails[]
                vsp_ViewportsGrid.initViewPort(cameraView.length)

                cameraViewData.value.forEach((camera) => {
                    camera.isWarning = false
                    camera.helmetStatus = {
                        isWarning: false
                    }
                    camera.phoneStatus = {
                        isWarning: false
                    }
                    if (!camera.konvaConfigMap) {
                        camera.konvaConfigMap = new Map()
                        camera.konvaConfigMap.set(CAMERA_STREAM_ID, { configKonvaList: [], })
                    }
                    if (!camera.konvaConfigRois) {
                        camera.konvaConfigRois = new Map()
                    }
                })

                await getBindDevice()
                await Promise.all(cameraViewData.value?.map(
                    async (camera) => {
                        const urlList = await getSingleCamera_RtspFullUri(camera._id)

                        camera.currentRtspUri = `/whep/endpoint/${urlList[0]}`
                        const cameraBindList = pipelinesData.value.filter(item => item.cameraList.includes(camera._id))
                        const pipelinesOption = cameraBindList.map(bind => {
                            return {
                                label: bind.bindName || '',
                                value: bind._id,
                            }
                        }) || []
                        const defaultOptions = [{
                            label: '- -',
                            value: '',
                        }]
                        camera.pipelineIds = [...defaultOptions, ...pipelinesOption]
                        camera.currentPipelineId = camera.pipelineIds[camera.pipelineIds.length - 1].value
                        camera.streamList = formatStreamIdList()
                        camera.currentStreamId = camera.streamList[camera.streamList.length - 1].value

                        const sortNum = camera.alias && camera.alias.match(/\d+/g)
                        if (sortNum?.length) {
                            camera.sortNum = +sortNum[0]
                        }
                    }
                ))
                cameraViewData.value = cameraViewData.value.sort((a, b) => {
                    return ((a.sortNum || 0) - (b.sortNum || 0))
                })
                assignCamerasToAllViewports_EachForEach(cameraView)
                getStatisticsHelmet() // 统计报警次数
                getStatisticsPhone()
                setCameraStatusHelmet()  // 设置安全帽相机报警状态
                setCameraStatusPhone() // 初始化手机拍照相机报警状态
            }
        }
    }).catch(error => {
        console.log('获取相机列表api异常==', error)
    })
}

function handleSizeChange(currentPage: number) {
    pageConfigCamera.pageNumber = currentPage - 1
    getCameraList()
}


async function getBindDevice(seachBindData?: T_DeviceBindSearch) {
    const params = {
        entriesPerPage: pageConfigBindCard.pageSize,
        pageNumber: pageConfigBindCard.currentPageNaum,
        condition: { ...seachBindData },
    }
    try {
        const res = await xmeDSIC_Solutions_GetDevicesBind(params)
        const {
            data: {
                pipelinesList,
                totalPipelines,
            },
        } = res
        pageConfigBindCard.totalPipelines = totalPipelines || 0
        pageConfigBindCard.allPageNum = Math.ceil(totalPipelines / pageConfigBindCard.pageSize)
        pipelinesData.value = pipelinesList || []
        return res
    } catch (error) {
        console.log('获取设备绑定关系api失败：', error)
    }
}

function assignCamerasToAllViewports_EachForEach(

    camerasList: Array<T_Device_ClientSide_Cam_NodeDetails>
): void {
    if (!Array.isArray(camerasList)) { camerasList = [] }
    completeInit.value = false
    vsp_ViewportsGrid.statesOfAllViewports.forEach((stateOfCertainViewport, arrayIndex) => {
        const {
            viewportIndex,
        } = stateOfCertainViewport
        const cameraAsContentSource = camerasList[arrayIndex]

        if (cameraAsContentSource) { //&& cameraAsContentSource.clientSideTempKey
            cameraAsContentSource.name = cameraAsContentSource.alias ? `${cameraAsContentSource.alias}(${cameraAsContentSource._id})` : cameraAsContentSource._id

            vsp_ViewportsGrid.assignContentSourceToViewport({
                viewportIndex,
                contentSource: {
                    contentSourceId: cameraAsContentSource._id!,
                    contentSourceDetails: cameraAsContentSource,
                },
            })
        }
        // else {
        //     vsp_ViewportsGrid.clearServingContentSourceOfViewport(viewportIndex)
        // }
    })
    nextTick(() => {
        completeInit.value = true
    })
}


// 获取安全帽告警统计
async function getStatisticsHelmet(): Promise<void> {
    const params = {
        reason_code: 1,
        dateRange: {
            start: currentDate.getTime(),
            end: endDate.getTime(),
        }
    }
    const res = await cameraWarnListStore.getWarnStatistics(params)
    if (res && res.data) {
        warnHelmetTotal.value = res.data.totalRecords || 0
    }
}
// 获取手机拍照告警统计
async function getStatisticsPhone(): Promise<void> {
    const params = {
        reason_code: 2,
        dateRange: {
            start: currentDate.getTime(),
            end: endDate.getTime(),
        }
    }
    const res = await cameraWarnListStore.getWarnStatistics(params)
    if (res && res.data) {
        warnPhoneTotal.value = res.data.totalRecords || 0
    }
}

async function setCameraStatusHelmet() {
    if (cameraViewData.value && cameraViewData.value.length) {
        await Promise.all(cameraViewData.value.map(async (cam, i) => {
            if (!cam.online) return
            const params = {
                camera_id: cam._id,
                reason_code: 1,
                confirmed: false,
            }
            const res = await cameraWarnListStore.getWarnStatistics(params)
            if (res && res.data && cameraViewData.value) {
                if (res.data.totalRecords) {
                    cameraViewData.value[i].helmetStatus!.isWarning = true
                }
            }
        }))
    }
}

async function setCameraStatusPhone() {
    if (cameraViewData.value && cameraViewData.value.length) {
        await Promise.all(cameraViewData.value.map(async (cam, i) => {
            if (!cam.online) return
            const params = {
                camera_id: cam._id,
                reason_code: 2,
                confirmed: false,
            }
            const res = await cameraWarnListStore.getWarnStatistics(params)
            if (res && res.data && cameraViewData.value) {
                if (res.data.totalRecords) {
                    cameraViewData.value[i].phoneStatus!.isWarning = true
                }
            }
        }))
    }
}

onMounted(async () => {
    // getWarnList();
    // getWorkList();
    socketIoClientInstance.on('inference/u-yolo/raw', (data: T_SocketPipelineMovementData) => {
        if (data && (data instanceof Object)) {
            vsp_ViewportsGrid.statesOfAllViewports.forEach((stateOfCertainViewport) => {
                const {
                    contentSource,
                } = stateOfCertainViewport
                const batched_results = data.batched_results
                if (contentSource && batched_results && batched_results.length) {
                    batched_results.forEach(item => {
                        const sourceDetails = contentSource.contentSourceDetails as unknown as T_Device_ClientSide_Cam_NodeDetails
                        if (item.camera_id === sourceDetails._id && item.results) {
                            let configMapVal = sourceDetails.konvaConfigMap?.get(CAMERA_STREAM_ID)
                            if (sourceDetails && configMapVal) {
                                configMapVal.configKonvaList = getKonvaListOfGroup(item) || []
                            }
                        }
                    })
                }
            })
        }
    })

    await getCameraList()

    // reason_code 1 - 未带安全帽  2 - 人员入侵  3 - 异常占用
    socketIoClientInstance.on('xdxk_record_ack', (data: T_SocketPipelineWarnReason) => {
        // 相机上报事件  更改相机报警状态
        if (data && (data instanceof Object)) {
            // console.log('lx_shizhi_record_ack', data)
            cameraViewData.value?.forEach((ele) => {
                if (ele._id === data.addr) {
                    if (data.reason_code == 1) { // 安全帽报警
                        ele.helmetStatus!.isWarning = true
                    } else if (data.reason_code == 2) { // 人员入侵复位
                        ele.phoneStatus!.isWarning = true
                    } else {
                        ele.isWarning = true
                    }
                    // ele.reason = data.reason
                }
            })
        }
    })

})


onUnmounted(() => {
    socketIoClientInstance.off('inference/u-yolo/raw')
    socketIoClientInstance.off('xdxk_record_ack')
    socketIoClientInstance.off('device-stream-list')
})

</script>
<style lang="scss">
@use '@/assets/style/button.scss';

.warning-content {
    display: flex;
    align-items: center;
    /* 垂直居中对齐 */
}

.warning-icon {
    color: #e6a23c;
    /* 警告图标颜色 */
    font-size: 24px;
    /* 图标大小 */
    margin-right: 10px;
    /* 图标与文本的间距 */
}

.dialog-footer {
    text-align: right;
    /* 按钮右对齐 */
}

.lix-event-wran-main {
    display: flex;
    width: 100%;
    height: 100%;
    padding: 12px 29px;

    .camera-view-wrap {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 10px;
        overflow: hidden;
    }

    .main-left,
    .main-right {
        height: 100%;
    }

    .main-left {
        flex: 1;
        margin-right: 14px;
    }

    .main-right {
        flex: 0 0 35%;

        .right-top {
            display: flex;
            flex: 1;

            .card-border {
                flex: 1;
                padding: 14px 20px;
            }

            .router-btn {
                display: flex;
                flex: 1;
                column-gap: 20px;
                row-gap: 90px;
                // justify-content: space-evenly;
                align-content: center;
                margin-bottom: 30px;

                .btn-default {
                    display: flex;
                    flex-direction: column;
                    align-items: center;

                    &::before {
                        display: none;
                    }

                    &::after {
                        box-shadow: 0 0 16px rgba(0, 0, 0, .5);
                    }
                }

                .reason {
                    height: 30px;
                    font-size: 16px;
                }
            }

            .phone-photo {
                flex: 1; //0 0 65%;

                .router-btn {
                    flex-wrap: wrap;

                    .btn {
                        width: 45%;
                        height: 100px;

                        span {
                            height: 100%;

                            &.reason {
                                height: 30px;
                            }
                        }
                    }
                }
            }

            .safety-hat {
                flex: 1;
                margin-left: 40px;
                padding-left: 40px;

                .router-btn {
                    flex-direction: column;

                    .btn {
                        width: 90%;
                        ;
                    }
                }

                border-left: 1px solid transparent;
                border-image: linear-gradient(180deg, transparent, rgb(169, 176, 242, 1), transparent);
                border-image-slice: 1;
            }

            .sub-title {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 16px;
                color: #FFF;
                text-shadow: 0px 0.5px 0px #B6B0A8;
                font-size: 24px;
                font-style: normal;
                font-weight: 400;
                line-height: normal;

                .svg-icon {
                    width: 1.5rem;
                    height: 1.5rem;
                }
            }

        }

        .right-bottom {
            margin-top: 18px;
        }

        .right-bottom-left,
        .right-bottom-right {
            flex: 1;
        }

        .right-bottom-left {
            margin-right: 22px;
        }

        .right-bottom-right {
            .card-border {
                padding: 24px 32px;
            }

            .btn {
                width: 100%;

                &:last-child {
                    margin-top: 26px;
                }
            }

            .svg-icon {
                width: 1.6rem;
                height: 1.6rem;
            }
        }
    }

    .card-border {
        border-radius: 10px;
        border: 1px solid #7E7DA3;
        background: #000E3E;
    }
}

.pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 10px;
}

@media screen and (max-width: 1700px) {
    .lix-event-wran-main {
        .main-right {
            .right-top .phone-photo {
                flex: 1; // 0 0 60%;
            }
        }
    }
}
</style>
