
declare interface T_ServerSidePaginationConfigOnSubmission {
    entriesPerPage: number;
    pageNumber: number;
}

declare interface T_Request<T> {
    bizParam: T
}

declare interface T_ResponseData<T> {
    code: number;
    message: string;
    currentTime: string;
    data: T;
}

declare type T_I18nLocaleId = (
    | 'zh-Hans-CN'
    | 'en-US'
)

interface T_ResponseData_TargetData_List {
    code: number;
    message: string;
    currentTime: string;
    data: T_ResponseData_CameraList_Item[];
}

declare interface T_ResponseData_CameraList_Item {
    /** 该相机的【编号】 */
    _id: T_DeviceOrRelated_EntityId;

    /** 该相机的名称。 **/
    alias?: string;
    // cameraName:     string;

    isEditAlias?: boolean;

    /** 该相机的 IP 地址。 **/
    addr?: string;
    // ipAddress:      T_Xme_IpV4 | '';

    rtsp?: string; // T_DeviceStreamUri_Rtsp;

    online?: boolean;

    /** 该相机的分组名称。 **/
    parent?: string;
}

declare interface _T_Server__AnyContext_GetNode_Full {
    addr: string;
    device_type: number;
    online: boolean;
    rtsp: string;
    timeStamp: number;
    _id: string;
}

declare type T_DeviceOrRelated_EntityId = string;

declare type T_DeviceOrRelated_EntityId = string;
declare type T_DeviceStreamUri_Rtsp = (
    | `rtsp://onvif:${string}`
);

declare type T_DeviceOrRelated_EntityKind_KeyAsAPicker = 'Geo' | 'Gpu' | 'Cam';

declare type _T_NodeKind_AllowAny = 'Any' | T_DeviceOrRelated_EntityKind_KeyAsAPicker;


/**
 * 该精心设计的类型，过于严格，故而对 TypeScript 解释器而言过于复杂。
 * 实用时，可能按需以下文定义的 `T_DeviceOrRelated_ServerSide__AnyContext_PickByKind_TreeNode_FullRough` 代替之。
 */
declare type _T_Server_GetNode_Full<
    _T_Kind                             extends _T_NodeKind_AllowAny     = 'Any',
    _T_CamDetails                       extends _T_Server_CamDetailsBase = _T_Server_CamDetailsBase,
    _T_ChildrenList_ThePropertyName     extends string                   = 'children',
    _T_ChildrenList_ValueOfNonOrOmitted extends null | undefined         = null
> = T_DeviceOrRelated_EitherSide__AnyContext_PickByKind_TreeNodeFull<
    _T_Kind,
    _T_CamDetails,
    _T_ChildrenList_ThePropertyName,
    _T_ChildrenList_ValueOfNonOrOmitted
>;

declare interface T_PaginationConfigFull {
    entriesCountPerPage: number;

    entriesTotalCount?: number;

    /** 从 1 开始计数。 */
    currentPageIndex: number;
}

declare interface T_LoginRequest
{
    name: string;
    password: string;
}

declare interface T_TimeStrings {
    year:   string;
    month:  string;
    day:    string;
    hour:   string;
    minute: string;
    second: string;
    weekday: string;
}
