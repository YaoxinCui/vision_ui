
export * from './message-helpers'
export * from './data-transformers'
export * from './constants'
export * from './auth'

import type Konva from "konva"

import {
    T_GraphsOptions,
    T_GraphsConfigItem2,
    T_GraphsOptionsSet,
    T_KonvaGroupConfig,
} from '@/types/graphs-konva.ts'

import type { 
    T_SocketPipelineData,
 } from '@/pages/event-warn/types'
import {
    T_RectGraphResultItem,
    T_Device_ClientSide_Cam_NodeDetails,
    // T_Camera_Video_Row,
    // rectGraphResultItem,
    // T_RectDelayListItem,
} from '@/pages/components/types.ts'


import { CAMERA_STREAM_NULL, KONVA_BORDER_COLOR_RED, CAMERA_STREAM_ID } from './constants'


//匹配http或者 https
export function isExternal(path: string) {
    return /^(https?:|mailto:|tel:)/.test(path)
}

/** 字符串中的数字会转换成“真正的”数字。另，结果为 NaN 。 */
export function getNumberSafely (input?: unknown): number {
    if (typeof input === 'number') { return input }
    if (typeof input === 'string') {
        if (input.trim()) { return +input }
    }
    return NaN
}

export function formatStreamList(streamList: string[]) {
    let uiStreamList = []
    const apiStreamList = streamList.map(url => {
        const stream = url.split('-')[1]
        const name = stream.includes('raw')? '原始画面': stream
        return {
            label: name,
            value: `/whep/endpoint/${url}`,
        }
    })
    const defaultList = [{
        label: '- -',
        value: CAMERA_STREAM_NULL,
    }]
    uiStreamList = (apiStreamList && apiStreamList.length)? [...defaultList, ...apiStreamList] : defaultList
    return uiStreamList
}

export function formatPipeList(pipeList: string[]) {
    let uiStreamList = []
    const apiStreamList = pipeList.map(pipe => {
        const stream = pipe.split('-')[1]
        const name = stream.includes('raw')? '原始画面': stream
        return {
            label: name,
            value: name==='原始画面'? '' : stream,
        }
    })
    const defaultList = [{
        label: '- -',
        value: CAMERA_STREAM_NULL,
    }]
    uiStreamList = (apiStreamList && apiStreamList.length)? [...defaultList, ...apiStreamList] : defaultList
    return uiStreamList
}

export function formatStreamIdList() {
    const defaultList = [
        {
            label: '- -',
            value: CAMERA_STREAM_NULL,
        },
        {
            label: '原始画面',
            value: '',
        },
        {
            label: '检测结果',
            value: CAMERA_STREAM_ID,
        },
    ]
    return defaultList
}

export function generateUUID() {
    let d = new Date().getTime()
    if (window.performance && typeof window.performance.now === 'function') {
        d += performance.now() // use high-precision timer if available
    }
    const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = (d + Math.random() * 16) % 16 | 0
        d = Math.floor(d / 16)
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16)
    })
    return uuid
}

const rectStrokeWidth = 5
export function toRectConfig(options: T_GraphsOptions): Konva.RectConfig{
    const isGroupPart = options.isGroupPart || false
    return {
        x: isGroupPart? 0 : options.left,
        y: isGroupPart? 0 : options.top,
        width: options.width,
        height: options.height,
        fill: 'rgba(0,0,0,0)',
        stroke: options.color,
        strokeWidth: rectStrokeWidth,
        uiType: 'rectBoxTarget',
        name: options.class_name || options.class_id || 'rectGraph',
    }
}

export function toRectLabelConfig(options: T_GraphsOptions): Konva.TextConfig{
    const isGroupPart = options.isGroupPart || false
    return {
        text: options.class_name || options.class_id || 'rectGraph',
        textSubInfo: options.class_name_title || '',
        padding: 1,
        fontSize: 12,
        height: 12,
        shadowColor: 'rgba(0, 0, 0, 1)',
        shadowBlur: 10,
        fill: '#fff',
        align: 'left',
        x: isGroupPart? 0 : options.left,
        y: isGroupPart? 0 : options.top,
        strokeWidth: rectStrokeWidth,
        uiType: 'labelText',
        uiDirection: options.uiDirection || 'top',
    }
}
export function toRectLabelBgConfig(options: T_GraphsOptions): Konva.RectConfig{
    const isGroupPart = options.isGroupPart || false
    return {
        x: isGroupPart? 0 : options.left,
        y: isGroupPart? 0 : options.top,
        width: options.width,
        height: 14,
        fill: options.color,
        strokeWidth: rectStrokeWidth,
        name: options.class_name || options.class_id || 'rectLabelBg',
        uiDirection: options.uiDirection || 'top',
    }
}
export function toRectGroupConfig(options: T_GraphsOptions): Konva.GroupConfig{
    return {
        x: options.left,
        y: options.top,
        width: options.width,
        height: options.height,
        name: `group-rect-${options.class_id}`,
        uiType: 'rectGroup',
        id: `group-rect-${options.class_id}`,
        strokeWidth: rectStrokeWidth,
    }
}

export function toZebraLineConfig(options: T_GraphsOptionsSet<number>): Konva.LineConfig{
    return {
        // x: options.left,
        // y: options.top,
        points: options.points,
        stroke: options.stroke || 'green', // 根据y坐标切换颜色
        strokeWidth: 3,
        lineCap: 'square',
        name: options.class_name || options.class_id || 'roi-line',
        closed: true, // 将线闭合形成多边形
        dash: options.dash || [],
    }
}
export function coordinateFormat(options: {
    left: number;
    top: number;
    width: number;
    height: number;
    frame: {
        width: number;
        height: number;
    }
}) : {
    scaleX: number;
    scaleY: number;
    scaleW: number;
    scaleH: number;
} {
    const {
        left, top, width, height, frame
    } = options
    let scaleX = left / frame.width
    let scaleY = top / frame.height
    let scaleW = width / frame.width
    let scaleH = height / frame.height
    scaleX = scaleX? +scaleX.toFixed(3) : 0
    scaleY = scaleY? +scaleY.toFixed(3) : 0
    scaleW = scaleW? +scaleW.toFixed(3) : 0
    scaleH = scaleH? +scaleH.toFixed(3) : 0
    return {
        scaleX,
        scaleY,
        scaleW,
        scaleH,
    }
}
export function formatSocketDataToKonvaConfig(socketData: T_SocketPipelineData, sourceCameraList: T_Device_ClientSide_Cam_NodeDetails[])
: Array<T_Device_ClientSide_Cam_NodeDetails> | null{
    if(!socketData.camera_id) return null
    const list = [...sourceCameraList]
    list?.forEach((item) => {
        if(item._id === socketData.camera_id) {
            const konvaList: T_GraphsConfigItem2[] = []
            socketData.results.forEach(res => {
                const {
                    class_name,
                    class_id,
                    bbox: {
                        left, top, height, width,
                    },
                    frame,
                    color,
                } = res

                const coordinate = coordinateFormat({left, top, width, height, frame})
                const graphColor = color? `rgba(${color.join(',')})` : `rgba(${KONVA_BORDER_COLOR_RED})`

                const graphOptions = {
                    left: coordinate.scaleX,
                    top: coordinate.scaleY,
                    width: coordinate.scaleW,
                    height: coordinate.scaleH,
                    class_id: class_id || generateUUID(),
                    class_name: class_name,
                    color: graphColor,
                    unconverted: {
                        width,
                        height,
                        top,
                        left,
                        frame,
                    }
                }

                const label   = toRectLabelConfig(graphOptions)
                const labelBg = toRectLabelBgConfig(graphOptions)
                const rect    = toRectConfig(graphOptions)

                if(res.bbox) {
                    const rectConfig: T_GraphsConfigItem2 = {
                        vueComponentName: 'v-rect',
                        konvaGraphConfig: rect,
                    }
                    const textBgConfig: T_GraphsConfigItem2 = {
                        vueComponentName: 'v-rect',
                        konvaGraphConfig: labelBg,
                    }
                    const textConfig: T_GraphsConfigItem2 = {
                        vueComponentName: 'v-text',
                        konvaGraphConfig: label,
                    }
                    konvaList.push(rectConfig, textBgConfig, textConfig)
                }  
            })
            if(item.konvaConfigMap) {
                item.konvaConfigMap.set(socketData.pipeline_id, konvaList)
            }
        }
    })
    return list
}

export function formatDataToKonvaConfig(sourceRectData: T_RectGraphResultItem[])
:T_GraphsConfigItem2[] | []{
    if(!sourceRectData.length || !sourceRectData[0].bbox) return []
    const konvaList: T_GraphsConfigItem2[] = []
    // console.log(121, sourceRectData)
    sourceRectData.forEach(res => {
        const {
            class_name,
            action_idx,
            class_id,
            bbox: {
                left, top, height, width,
            },
            frame,
            color,
        } = res
        const customFrame = frame? frame : { width: 1920, height: 1080 }
        const coordinate = coordinateFormat({left, top, width, height, frame:customFrame})
        const graphColor = color? `rgba(${color.join(',')})` : `rgba(${KONVA_BORDER_COLOR_RED})`

        const graphOptions = {
            left: coordinate.scaleX,
            top: coordinate.scaleY,
            width: coordinate.scaleW,
            height: coordinate.scaleH,
            class_id: class_id || generateUUID(),
            class_name: action_idx || class_name,
            color: graphColor,
            unconverted: {
                width,
                height,
                top,
                left,
                frame: customFrame,
            }
        }

        const label   = toRectLabelConfig(graphOptions)
        const labelBg = toRectLabelBgConfig(graphOptions)
        const rect    = toRectConfig(graphOptions)

        if(res.bbox) {
            const rectConfig: T_GraphsConfigItem2 = {
                vueComponentName: 'v-rect',
                konvaGraphConfig: rect,
            }
            const textBgConfig: T_GraphsConfigItem2 = {
                vueComponentName: 'v-rect',
                konvaGraphConfig: labelBg,
            }
            const textConfig: T_GraphsConfigItem2 = {
                vueComponentName: 'v-text',
                konvaGraphConfig: label,
            }
            konvaList.push(rectConfig, textBgConfig, textConfig)
        }  
    })
    return konvaList
}

export const findBindName = (id: string, sourceList: any[]): string => {
    if(!sourceList.length) return ''

    const bindName = sourceList.find(item => item._id.includes(id))

    return bindName?.bindName || ''
}

export function findClosestItem(array:any, target: number) {
    // 初始化最小差值为无穷大
    let minDifference = Infinity;
    // 初始化最接近的项为null
    let closestItem = null;

    // 遍历数组对象
    for (let item of array) {
        // 计算当前项与目标数字的差值
        let difference = Math.abs(item.timestamp - target);
        // 如果当前差值比最小差值小，则更新最小差值和最接近的项
        if (difference < minDifference && difference < 1000) {
            minDifference = difference;
            closestItem = item;
        }
    }

    // 返回具有最小差值的项
    return closestItem;
}

export function getKonvaListOfGroup(socketData: T_SocketPipelineData) : T_KonvaGroupConfig[] {
    const konvaList: T_KonvaGroupConfig[] = []
    socketData.results.forEach((res, index) => {
        const {
            class_name,
            class_id,
            bbox: {
                left, top, height, width,
            },
            confidence,
            color,
        } = res

        // const coordinate = coordinateFormat({left, top, width, height, frame})
        const graphColor = color? `rgba(${color.join(',')})` : `rgba(${KONVA_BORDER_COLOR_RED})`
        const uiConfidence = confidence? (confidence* 100).toFixed(2): 0
        const graphOptions = {
            left: left,
            top: top,
            width: width,
            height: height,
            class_id: class_id || generateUUID(),
            class_name: `${class_name}`,
            class_name_title: '',
            color: graphColor,
            isGroupPart: true,
        }

        const graphOptionsConfidence = { ...graphOptions, ...{class_name: `${uiConfidence}%`, class_name_title: '置信度:', uiDirection: 'bottom'}}
        const label   = toRectLabelConfig(graphOptions)
        const labelBg = toRectLabelBgConfig(graphOptions)
        const rect    = toRectConfig(graphOptions)
        const group   = toRectGroupConfig(graphOptions)
        const labelConfidence   = toRectLabelConfig(graphOptionsConfidence)
        const labelBgConfidence = toRectLabelBgConfig(graphOptionsConfidence)


        if(res.bbox) {
            const rectConfig: T_GraphsConfigItem2 = {
                vueComponentName: 'v-rect',
                konvaGraphConfig: rect,
            }
            const textBgConfig: T_GraphsConfigItem2 = {
                vueComponentName: 'v-rect',
                konvaGraphConfig: labelBg,
            }
            const textConfig: T_GraphsConfigItem2 = {
                vueComponentName: 'v-text',
                konvaGraphConfig: label,
            }
            const textBgConfigConfidence: T_GraphsConfigItem2 = {
                vueComponentName: 'v-rect',
                konvaGraphConfig: labelBgConfidence,
            }
            const textConfigConfidence: T_GraphsConfigItem2 = {
                vueComponentName: 'v-text',
                konvaGraphConfig: labelConfidence,
            }
            const rectGroupConfig: T_KonvaGroupConfig = {
                vueComponentName: 'v-group',
                konvaGraphConfig: group,
                GraphsConfigItems: [rectConfig,  textBgConfigConfidence, textConfigConfidence, textBgConfig, textConfig],
            }

            konvaList.push(rectGroupConfig)
        }
    })
    return konvaList || []
}