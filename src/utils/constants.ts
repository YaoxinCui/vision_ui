'use strict'

// import { generateUUID } from './data-parsers'

export const CAMERA_STREAM_ID   = `cameraStreamId-${123456789}`

export const CAMERA_STREAM_NULL = '--' // `camera-null-stream-${generateUUID()}`

export const WARN_MSG_TYPE_UN_SAFETY_HAT = 1 // 未佩戴安全帽警告
export const WARN_MSG_TYPE_PICTURE = 2 // 人员入侵警告
export const WARN_MSG_TYPE_INTRUDE = 3 // 异常占用警告


export const KONVA_BORDER_COLOR_RED   = '204, 68, 68'

export const KONVA_BORDER_COLOR_GREEN = '136, 204, 136'

export const REASON_CODE_HAT   = 1 // 未佩戴安全帽警告
export const REASON_CODE_PHONE = 2 // 手机偷拍


// export const socketPipelineResultData = {
//     camera_id: "192.168.5.2",
//     model: "lx-yolov8",
//     pipeline_id: "65952f29189d4bda767ab835",
//     pipeline: "理想安全帽",
//     Warning: false,
//     results_resp: [
//         {
//             class_name: "安全帽",
//             class_id: "111",
//             confidence: 1,
//             bbox: {
//                 left: 37.641,
//                 top: 72.109,
//                 width: 94.612,
//                 height: 86.3511,
//             },
//             color: [240, 0, 0]
//         },
//     ],
// }

// export const socketPipeData = {
//     camera_id: "192.168.5.2",
//     model: "lx-yolov8",
//     pipeline_id: "65952f29189d4bda767ab835",
//     Warning: false,
//     results: [
//         {
//             class_name: "安全帽",
//             class_id: "111",
//             confidence: 1,
//             bbox: {
//                 left: 37.641,
//                 top: 72.109,
//                 width: 94.612,
//                 height: 86.3511,
//             },
//             frame: {
//                 width: 2560,
//                 height: 1440,
//             },
//             color: [240, 0, 0]
//         },
//     ],
// }