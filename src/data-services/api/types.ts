
import {
    T_Device_ClientSide_Cam_NodeDetails
} from '@/pages/components/types.ts'
export interface T_Camera_List_Request extends T_ServerSidePaginationConfigOnSubmission {
    condition: {device_type: number}
}

export interface T_Camera_Events_Request_Condition {
    event_name: string;
    event_time: string | number;
    dateRange?: {
        start: number;
        end: number;
    } | null;
}

export interface T_Camera_Events_Request {
    condition: T_Camera_Events_Request_Condition
}

export interface T_DeviceBindSearch {
    gpu?: string;
    model?: string;
    camera?: string[];
}

export interface T_DeviceVideoSearch {
    camera_id?: string;
    reason_code?: number;
    confirmed?: boolean;
    dateRange?: {
        start?: number;
        end?: number;
    };
    sort?: {
        video_start: string;
    };
}

export interface T_Camera_Statistics_Request {
    condition: T_DeviceVideoSearch
}

export interface T_GetDevicesBind_Request extends T_ServerSidePaginationConfigOnSubmission {
    condition:T_DeviceBindSearch;
}

export interface T_GetDevicesVideo_Request extends T_ServerSidePaginationConfigOnSubmission {
    condition: T_DeviceVideoSearch;
}

export interface T_ConfirmedCamera_Request {
    records: Array<string>;
}

export interface T_CameraItem_Api {
    addr: string;
    device_type: number;
    online: boolean;
    timeStamp: number;
    _id: string;
}

export interface T_PipelinesListItem {
    cameraList: string[];
    cameraListFull?: T_Device_ClientSide_Cam_NodeDetails[];
    gpu: string;
    model: string;
    modelName: string;
    timeStamp: number;
    _id: string;
    bindName?: string;
    running?: boolean;
    loading?: boolean;
    tootipVisible?: boolean;
    modelDetails?: Array<
        {
            create_time: number;
            input_size: string;
            name: string;
            notes: string;
            path: string;
            size: number;
            type: string;
            update_time: number;
            version: string;
            _id:string;
        }
    >
}

export  interface T_GetRoiBind_Request {
    cameraId: string;
    pipelineId?: string;
}