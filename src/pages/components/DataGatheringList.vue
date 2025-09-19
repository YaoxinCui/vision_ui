<template>
    <div class="data-gather-list-wrap card-border">
        <!-- <div class="search-table-tool">
            <div class="s-row">
                <div class="input-wrap">
                    <span class="label">{{ $t('告警事件') }}:</span>
                    <ElSelect v-model="searchForm.type"
                            popper-class="popper-style"
                            :teleported="false" placement="top"
                            :placeholder="$t('Select')"
                    >
                        <el-option
                            v-for="(option, i) in searchFormConfirmedOptions"
                            :key="i"
                            :label="getTranslatedText(option.label)"
                            :value="option.value"
                        />
                    </ElSelect>
                </div>
                <div class="input-wrap">
                    <span class="label">{{ $t('事件类型') }}:</span>
                    <ElSelect v-model="searchForm.reason_code"
                            popper-class="popper-style"
                            :teleported="false" placement="top"
                            :placeholder="$t('Select')"
                    >
                        <el-option
                            v-for="(option, i) in searchFormReasonOptions"
                            :key="i"
                            :label="getTranslatedText(option.label)"
                            :value="option.value"
                        />
                    </ElSelect>
                </div>
                <ElButton round type="primary" @click="resetSearch">
                    {{ $t('Reset') }}
                </ElButton>
            </div>
            
            <div class="s-row">
                <el-config-provider :locale="i18n_local">
                    <el-date-picker
                        v-model="pickerDate"
                        class="data-gather-picker-date"
                        type="datetimerange"
                        :start-placeholder="$t('Start Date')"
                        :end-placeholder="$t('End Date')"
                        :default-time="defaultTime1"
                        :prefix-icon="customPrefix"
                        @change="handleChangeTime"
                    />
                </el-config-provider>
                <ElButton round type="primary" @click="handleDownloadExcel">{{ $t('Download') }}</ElButton>
            </div>
        </div> -->
        <div class="table-visual-frame borders-are-thick">
            <GeneralTable :cols="colsMax" :data="tableData" :isShowPagination="true" :isShowSelection="false"
                :is-show-index="false" :pageConfig="{
                    layout: 'prev, pager, next, jumper, slot',
                    total: totalVideo,
                    background: true,
                    small: true,
                    pageSize: pageSize
                }" v-bind="$attrs" @getCurrentPage="handleSizeChange" @selection-change="handleSelectionChange">

                <template #filename>
                    <svg-icon :icon-class="searchForm.sort['filename'] === 'descending' ? 'descending' : 'ascending'"
                        @click="sortTable('filename')" />
                </template>
                <template #start_end_head>
                    <svg-icon :icon-class="searchForm.sort['video_start'] === 'descending' ? 'descending' : 'ascending'"
                        @click="sortTable('video_start')" />
                </template>
                <template #video_start>
                    <svg-icon :icon-class="searchForm.sort['video_start'] === 'descending' ? 'descending' : 'ascending'"
                        @click="sortTable('video_start')" />
                </template>
                <template #video_end>
                    <svg-icon :icon-class="searchForm.sort['video_end'] === 'descending' ? 'descending' : 'ascending'"
                        @click="sortTable('video_end')" />
                </template>
                <template #sizeView>
                    <svg-icon :icon-class="searchForm.sort['size'] === 'descending' ? 'descending' : 'ascending'"
                        @click="sortTable('size')" />
                </template>

                <template #video_start_format="{ row }">
                    <div>
                        <ElTooltip popper-class="td-time-tooltip">
                            <template #content>
                                <span>{{ row.video_start_format }}</span>
                            </template>
                            <span class="td-time-tooltip-title">
                                {{ row.video_start_format }}
                            </span>
                        </ElTooltip>
                    </div>
                </template>
                <template #video_end_format="{ row }">
                    <div>
                        <ElTooltip popper-class="td-time-tooltip">
                            <template #content>
                                <span>{{ row.video_end_format }}</span>
                            </template>
                            <span class="td-time-tooltip-title">
                                {{ row.video_end_format }}
                            </span>
                        </ElTooltip>
                    </div>
                </template>
                <template #doing="{ row }">
                    <div class="cell-btns">
                        <el-tooltip effect="dark" :content="$t('Preview')">
                            <svg-icon className="table-td-play" icon-class="play" @click="getRowData(row)" />
                        </el-tooltip>
                    </div>
                </template>
            </GeneralTable>
        </div>
    </div>
</template>

<script lang="ts" setup>
import mqtt from 'mqtt';

import router from '@/vue-router'

import { zhCn, en } from 'element-plus/es/locale/index.mjs'

import { debounce } from 'lodash'
import {
    getTimeComponentStrings,
    recursiveObjectValues,
} from '@/utils'

import {
    T_Camera_Video_Row,
    T_Camera_Video_List_Request_Condition
} from './types'

import {
    resetCamera,
    confirmedCamera,
    GetDevicesVideoList,
    xmeDSIC_Solutions_GetWarnList,
    downloadExcel
} from '@/data-services/api'
import fileClient from '../../data-services/file-http/index'
import { i18n } from '@/vue-i18n'
import appEnvironment from '@/app-environments'
import {
    useStore_ViewportsGrid_Detail,
} from '@/pages/pinia'
const vsp_ViewportsGrid = useStore_ViewportsGrid_Detail()

import { userConfig } from '@/pages/pinia/user/index'
const userConfigStore = userConfig()

// import videoList from './tableData.ts'


interface T_Props {
    cameraIp?: string;
}
interface T_Time_Result {
    year?: string;
    month?: string;
    day?: string;
    hour?: string;
    minute?: string;
    second?: string;
}

const props = defineProps<T_Props>()

const $emit = defineEmits([
    'getVideoRow',
])

const $t = i18n.global.t
const totalVideo = ref(0)
const pageSize = ref(10)

const tableData = ref<T_Camera_Video_Row[]>([])
const selCameraVideoVal = ref<T_Camera_Video_Row[]>([])

const pickerDate = ref('')
const defaultTime1 = new Date()
const searchForm = reactive<T_Camera_Video_List_Request_Condition>({
    addr: props.cameraIp || '',
    type: 'unfirmed',
    reason_code: -1,
    dateRange: {
        start: 0,
        end: 0,
    },
    sort: {
        // filename: 'ascending',
        // video_start: 'ascending',
        video_end: 'descending',
        // size: 'ascending',
    },
})

const pageConfigCameraVideo = reactive({
    pageSize: 10,
    pageNumber: 1,
    totalRecords: 0,
})

const {
    networkHosts: {
        apiServer1: {
            fullHost,
        },
    },
} = appEnvironment
const baseUrl = new URL(fullHost)
const host = baseUrl.hostname;
const mqttUrl = `ws://${host}:8083/mqtt`
// const mqttUrl = import.meta.env.VITE_MQTT_URL;
const mqttClientId = import.meta.env.VITE_MQTT_CLIENT_ID;
const mqttUsername = import.meta.env.VITE_MQTT_CLIENT_NAME;
const mqttPassword = import.meta.env.VITE_MQTT_CLIENT_PASSWORD;
const topic = 'saveAlarmMessage'//单个唯一主题订阅
const mqttClient = ref(null);
//通用订阅函数，订阅主题
function mqttSubscribeTopic(topic: string) {
    mqttClient.value.subscribe(topic, (err?: Error) => {
        if (err) {
            console.error(`Subscribe to ${topic} failed.\n`, err);
        } else {
            console.log(`Subscribed to ${topic}`);
        }
    });
}

const row = ref({});
const formRef = ref(null);
//设置mqtt客户端
const setupMqttClient = () => {
    mqttClient.value = mqtt.connect(mqttUrl, {
        clientId: mqttClientId, 
        username: mqttUsername,
        password: mqttPassword,
 });
mqttClient.value.on('error', (err) => {
    console.log('MQTT 连接错误:', err);
});
mqttClient.value.on('connect', () => {
    console.log('MQTT 客户端已连接1');
    mqttSubscribeTopic(topic)
});
mqttClient.value.on('message', (topic, message) => {
    const msg = message.toString();
    console.log(`接收到消息 from ${topic}: ${msg}`);
    try {
        // const data = JSON.parse(msg);/解析json
        // if (data.warn != false) {
        //     console.log(`MQ------',${topic}-----${msg}`)
        getVideoList()
        // }
    } catch (e) {
        console.log('解析消息失败', e);
    }

});
}

// 组件挂载时创建 MQTT 客户端
onMounted(() => {
    setupMqttClient();
});
// 组件卸载时断开 MQTT 客户端连接
onUnmounted(() => {
    if (mqttClient.value) {
        mqttClient.value.end();
    }
});
function goHome() {
    setTimeout(() => {
        router.replace({
            name: 'Index',
        })
        vsp_ViewportsGrid.clearOnPreviewingCamera()
    }, 2000)

}

function getTranslatedText(text: string) {
    if (!text) return
    return $t(text)
}

function handleSizeChange(currentPage: number, everyPageNumber: number) {
    pageConfigCameraVideo.pageSize = everyPageNumber
    pageConfigCameraVideo.pageNumber = currentPage
    searchFun(currentPage)
}

const handleChangeTime = () => {
    if (!pickerDate.value || !pickerDate.value.length) {
        searchForm.dateRange && (searchForm.dateRange.start = 0)
        searchForm.dateRange && (searchForm.dateRange.end = 0)
        return
    }
    const startTime = new Date(pickerDate.value[0])
    const endTime = new Date(pickerDate.value[1])

    searchForm.dateRange && (searchForm.dateRange.start = startTime.getTime())
    searchForm.dateRange && (searchForm.dateRange.end = endTime.getTime())
}
const formatTime = (time: string) => {
  const date = new Date(time);
  // 去掉毫秒，只保留到秒
  return date.toISOString().replace("T", " ").replace("Z", "").split(".")[0];
};



const getVideoList = async (paginationPageIndex?: number, seachData?: any) => {
    let res
    const params = {
        // entriesPerPage: pageConfigCameraVideo.pageSize,
        // pageNumber: paginationPageIndex===undefined ? pageConfigCameraVideo.pageNumber : paginationPageIndex,
        // condition: {...seachData},
        page: pageConfigCameraVideo.pageNumber,
        size: pageConfigCameraVideo.pageSize,
    }
    try {
        res = await xmeDSIC_Solutions_GetWarnList(params)
        const { records, total } = res.data
        if (res.data && records) {
            tableData.value = records
            totalVideo.value = total
console.log(tableData.value)
            tableData.value.map(item => {
                let start: T_Time_Result = {}
                let end: T_Time_Result = {}
                // if (typeof item.video_start === 'string') {
                //     start = getTimeComponentStrings(item.video_start)
                //     item.video_start_format = `${start.year}.${start.month}.${start.day} ${start.hour}:${start.minute}:${start.second}`
                // }
                // if (typeof item.video_end === 'string') {
                //     end = getTimeComponentStrings(item.video_end)
                //     item.video_end_format = `${end.year}.${end.month}.${end.day} ${end.hour}:${end.minute}:${end.second}`
                //     item.video_time_view = item.video_start && Math.ceil((item.video_end - item.video_start) / 1000)
                // }
                // if (!item.video_start && item.timestamp && typeof item.timestamp === 'string') {
                //     start = getTimeComponentStrings(item.timestamp)
                //     item.video_start_format = `${start.year}.${start.month}.${start.day} ${start.hour}:${start.minute}:${start.second}`
                // }
                 if (typeof item.video_start === 'string') {
                    // 格式化为本地时间
                    item.video_start_format = formatTime(item.video_start);
                }
                if (typeof item.video_end === 'string') {
                    // 格式化为本地时间
                    item.video_end_format = formatTime(item.video_end);
                    // 计算视频时长，使用本地时间
                    const start = new Date(item.video_start);
                    const end = new Date(item.video_end);
                    item.video_time_view = Math.ceil((end.getTime() - start.getTime()) / 1000);
                }
            })
        }
    } catch (error) {
        console.log(error)
    }
}

function getRowData(row: T_Camera_Video_Row): void {
    $emit('getVideoRow', row)
}

const handleSelectionChange = (selVal: T_Camera_Video_Row[]) => {
    selCameraVideoVal.value = selVal
}

async function submitConfirmed(): Promise<boolean | Array<string>> {
    const confirmedList = selCameraVideoVal.value.filter(item => !item.confirmed)
    if (!confirmedList.length) {
        ElMessage({
            type: 'warning',
            message: $t('暂无告警确认条目'),
            duration: 2000,
        })
        return false
    }
    let ids = confirmedList.map(item => {
        if (!item.confirmed && item._id) {
            return item._id
        }
    }) as Array<string>

    ids = ids.filter(item => item)

    if (ids && ids.length) {
        try {
            await confirmedCamera({ records: ids })
            ElMessage({
                type: 'success',
                message: $t('Successfully'),
                duration: 2000,
            })
            await searchFun()
            if (!tableData.value.length) {
                goHome()
            }
        } catch (error: any) {
            ElMessage({
                type: 'error',
                message: error.message || $t('error'),
            })
        }
    }
    return false
}

async function submitReseted(): Promise<boolean | Array<string>> {
    const confirmedList = selCameraVideoVal.value.filter(item => !item.reseted)
    if (!confirmedList.length) {
        ElMessage({
            type: 'warning',
            message: $t('暂无告警复位条目'),
            duration: 2000,
        })
        return false
    }
    let ids = confirmedList.map(item => {
        if (!item.reseted && item._id) {
            return item._id
        }
    }) as Array<string>

    ids = ids.filter(item => item)

    if (ids && ids.length) {
        try {
            await resetCamera({ records: ids })
            ElMessage({
                type: 'success',
                message: $t('Successfully'),
                duration: 2000,
            })
            await searchFun()
            if (!tableData.value.length) {
                goHome()
            }
        } catch (error: any) {
            ElMessage({
                type: 'error',
                message: error.message || $t('error'),
            })
        }
    }
    return false
}

const resetSearch = () => {
    pickerDate.value = ''
    // searchForm.addr = ''
    searchForm.confirmed = ''
    searchForm.reset = ''
    searchForm.type = '-1'
    searchForm.reason_code = -1
    searchForm.dateRange && (searchForm.dateRange.start = 0)
    searchForm.dateRange && (searchForm.dateRange.end = 0)
    searchForm.sort = {
        video_end: 'descending',
    }
}
// $t('事件时间:')
const customPrefix = shallowRef({
    render() {
        return h('p', { class: 'label' }, $t('事件时间:'))
    },
})

const downloadVideo = async (video_url?: string) => {
    let params = []
    if (video_url) {
        // 单个下载
        params[0] = video_url
    } else {
        params = selCameraVideoVal.value
    }

    params.forEach(async (item, i) => {
        try {
            const url = `/data/collection/download?video=${item}`
            const res = await fileClient.get(url)
            const filename = item.split('/').pop()
            if (res.data) {
                const link = document.createElement('a')
                const blob = new Blob([res.data], { type: 'video/mp4' })
                link.href = URL.createObjectURL(blob)
                link.download = filename || `video_${i}` // 设置下载文件名
                link.click()
            }
        } catch (error: any) {
            ElMessage({
                type: 'error',
                message: error?.message || $t('Download failure'),
            })
        }
    })
}

const handleDownloadExcel = async () => {
    try {
        const params = {
            entriesPerPage: '',
            pageNumber: '',
            condition: {
                camera_id: searchForm.addr,
                confirmed: searchForm.confirmed,
                type: searchForm.type,
                reason_code: searchForm.reason_code,
                dateRange: {
                    start: searchForm?.dateRange?.start,
                    end: searchForm?.dateRange?.end,
                },
                sort: { ...searchForm.sort },
            },
        }
        recursiveObjectValues(params)
        let downloadUrl = await downloadExcel(params)
        if (downloadUrl.code === 0 && downloadUrl.data) {
            const url = `${downloadUrl.data}`
            const res = await fileClient.get(url)
            const filename = downloadUrl.data.split('/').pop()
            if (res.data) {
                const link = document.createElement('a')
                const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
                link.href = URL.createObjectURL(blob)
                link.download = filename // 设置下载文件名
                link.click()
            }
        }
    } catch (error) {

    }
}

const sortTable = (sortType: string) => {
    const sort = searchForm.sort as Record<string, any>
    if (!sort) return
    for (const key in sort) {
        if (sort[key] && key !== sortType) {
            delete sort[key]
        }
    }
    if (!sort[sortType] || sort[sortType] === 'ascending') {
        sort[sortType] = 'descending'
    } else {
        sort[sortType] = 'ascending'
    }
    searchFun()
}

const searchFun = async (pageNum?: number) => {
    const params: any = {
        camera_id: searchForm.addr,
        confirmed: searchForm.confirmed,
        type: searchForm.type === '-1' ? '' : searchForm.type,
        reason_code: searchForm.reason_code === -1 ? '' : searchForm.reason_code,
        dateRange: {
            start: searchForm?.dateRange?.start,
            end: searchForm?.dateRange?.end,
        },
        sort: { ...searchForm.sort },
    }
    recursiveObjectValues(params)
    return getVideoList(pageNum || 0, params)
}

const debounceSearchFun = debounce(() => { searchFun() }, 600)

watch([
    () => searchForm.reason_code,
    () => searchForm.type,
    () => searchForm?.dateRange?.start,
    () => searchForm?.dateRange?.end,
    () => searchForm.sort,
], debounceSearchFun
)
watch(() => props.cameraIp, (val) => {
    if (val) {
        resetSearch()
        searchForm.addr = val
        searchForm.type = 'unfirmed'
        searchForm.reason_code = ''
    }
    searchFun()
}, { immediate: true })

defineExpose({ getVideoList, searchFun, submitConfirmed, submitReseted })

const searchFormConfirmedOptions = ref<{
    label: any;
    value: string | '';
}[]>([
    {
        label: '全部', // $t('全部')
        value: '-1',
    },
    {
        label: '未确认', // $t('未确认')
        value: 'unfirmed',
    },
    {
        label: '已确认', // $t('已确认')
        value: 'confirmed',
    },
    {
        label: '已复位', // $t('已复位')
        value: 'reset',
    },
])

const searchFormReasonOptions = ref<{
    label: any;
    value: number | '';
}[]>([
    {
        label: '全部',
        value: -1,
    },
    {
        label: '未戴安全帽', // $t('未戴安全帽')
        value: 1,
    },
    {
        label: '手机拍照', // $t('手机拍照')
        value: 2,
    }
])

let colsMax = [
    // {
    //     label: 'Name',
    //     prop: 'filename',
    //     headSlot: true,
    //     propHead: 'filename',
    //     showOverflowTooltip: true,
    // },
    {
        label: 'Start time',
        prop: 'video_start_format',
        propHead: 'video_start',
        width: '190px',
        headSlot: true,
        slot: true,
        showOverflowTooltip: false,
    },
    // {
    //     label: 'End time',
    //     prop: 'video_end_format',
    //     propHead: 'video_end',
    //     width: '180px',
    //     headSlot: true,
    //     slot: true,
    //     showOverflowTooltip: false,
    // },
    {
        label: 'Reason',
        prop: 'eventMessage',
        width: 'fit-content',
        headSlot: false,
        slot: false,
        showOverflowTooltip: false,
    },
    // {
    //     label: 'File Size',
    //     propHead: 'sizeView',
    //     prop: 'sizeView',
    //     width: '110px',
    //     headSlot: true,
    // },
]
// $t('Controls')  $t('Start time')  $t('Reason') 

const permission = computed(() => userConfigStore.permission)

watch(permission, (val) => {
    if (val == 0) {
        const columnBtn = [
            {
                label: 'Controls',
                propHead: '',
                prop: 'doing',
                width: '120px',
                slot: true,
                headSlot: false,
                fixed: 'right',
                showOverflowTooltip: false,
            }
        ]
        colsMax = [...colsMax, ...columnBtn]
    }
}, { immediate: true })

let i18n_local = zhCn

watch(() => i18n.global.locale, (local: any) => {
    if (local.value === 'zh-Hans') {
        i18n_local = zhCn
    }
    if (local.value === 'en') {
        i18n_local = en
    }
}, { immediate: true, deep: true })
</script>
<style lang="scss" scoped>
@use 'sass:map';

.table-tool-btn {
    display: flex;
    justify-content: end;
    margin-top: -12px;
    margin-bottom: 8px;
}

.data-gather-list-wrap {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    flex: 1;

    .table-visual-frame {
        display: flex;
        flex-direction: column;
        overflow: auto;
        height: 100%;

        .el-icon {
            font-size: 18px;
            color: #2E7FAC;
        }
    }

    .table-bottomb-btn-wrap {
        flex: 0;
        margin-top: 10px;
    }
}
</style>
<style lang="scss">
$checkedColor: #7688C9;
$grayTextColorTip: #B5B5BE;

.el-popper.is-dark {
    font-size: 15px;
    color: $grayTextColorTip;
}

.td-time-tooltip-title {
    display: flex;
    align-items: center;
    padding-left: 12px;
    font-size: 14px;
    cursor: pointer;
}

.search-table-tool {
    display: flex;
    flex: 0;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 600px;
    box-sizing: border-box;
    margin-bottom: 10px;
    border-radius: 8px;

    .s-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        gap: 10px;

        .el-date-editor .el-range__icon {
            white-space: nowrap;
            padding: 0 25px;
        }

        .el-date-editor .el-range-separator {
            font-size: 20px;
            color: var(--el-text-color-regular);
        }

        .label {
            font-size: 14px;
            color: var(--el-text-color-regular);
        }
    }

    .el-link {
        font-size: 20px;
        color: #fff;
        font-weight: bold;

        &:hover {
            color: #fff5;
        }

        &:active {
            color: #46B0DD;
        }
    }

    .input-wrap {
        display: flex;
        align-items: center;
        flex: 1;

        .label {
            white-space: nowrap;
            margin-right: 0;
            color: var(--el-text-color-regular);
        }
    }
}

.data-gather-list-wrap {
    .cell-btns {
        display: flex;
        align-items: center;
        gap: 14px;

        .table-td-download,
        .cell-del {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 22px;
            height: 22px;
            flex-shrink: 0;
            border-radius: 6px;
            background-color: var(--color-primary);

            .svg-icon {
                width: 16px;
                height: 16px;
            }
        }

        .cell-del {
            background-color: transparent;
            border: solid 1px rgba(252, 90, 90, 1);

            .svg-icon {
                width: 16px;
                height: 16px;
            }
        }

        .table-td-play {
            width: 22px;
            height: 22px;
        }

        .svg-icon {
            color: #46B0DD;
        }

        &:last-child {
            // justify-content: center;
            margin-top: 10px;
        }
    }

    .cell {
        .svg-icon {
            cursor: pointer;
        }
    }

    .record-code {
        width: 160px;
        height: 1.5rem;
        margin-top: 5px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding: 2px 10px;
        font-size: 16px;
        color: #fff;
        border-radius: 4px;
        border: 1px solid #5571D4;
        background: var(--primary-opacity-4, rgba(56, 85, 179, 0.04));
    }
}

.code-error-popper.el-popover.el-popper.top-user-popper {
    width: 100%;
    min-width: 350px;

    h4 {
        display: flex;
        gap: 10px;
        color: #FAFAFB;
        font-size: 20px;
        font-style: normal;
        font-weight: 800;
        line-height: normal;
        letter-spacing: 0.1px;
    }

    .code-warning {
        animation: none;
        width: 30px;
        height: 30px;
    }

    .el-radio.is-bordered {
        flex-shrink: 0;
        width: 100%;
        height: auto;
        margin-top: 10px;
        color: #fff;
        padding: 6px 19px 6px 11px;
        border-color: $checkedColor;

        &.el-radio--large {
            .el-radio__label {
                p {
                    font-size: 18px;
                }
            }
        }
    }

    .btn-wrap {
        display: flex;
        justify-content: flex-end;
        margin-top: 12px;
    }
}

.record-code-wrap {
    position: relative;
    display: flex;
    align-items: center;
    padding-left: 12px;

    .code-warning {
        position: absolute;
        left: -12px;
        animation: none;
        width: 18px;
        height: 18px;
    }
}
</style>
