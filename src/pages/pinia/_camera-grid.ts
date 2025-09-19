import {
    xmeLayout_ViewportsGrid_CreateSingleVsp,
} from '@xinmier/ui--layout-parts'

import {
    T_DeviceOrRelated_ClientSide_Tree2_Cam_NodeDetails,
} from '@/data-services/interfaces/devices/tree/tree-2-cameras-inspection-picker'

export const useStore_SystemOverview_ViewportsGrid = xmeLayout_ViewportsGrid_CreateSingleVsp<
    T_DeviceOrRelated_ClientSide_Tree2_Cam_NodeDetails
>({
    storeNameCorePart: '页 · 系统总览 · 相机四方联查看页',
    typicalLayout:     '四窗： 四方联',
})
