declare module 'vue-konva' {
    interface T_VueKonvaTypes_XmeEnhanced__VirtualComponent<
        _T_KonveNodeKind extends T_KonvaTypes_XmeEnhanced__InstanceOf_Node = T_KonvaTypes_XmeEnhanced__InstanceOf_Node
    > {
        getStage (): _T_KonveNodeKind;
        getNode  (): _T_KonveNodeKind;
    }

    type T_VueKonvaTypes_XmeEnhanced__VirtualComponent_Stage        = T_VueKonvaTypes_XmeEnhanced__VirtualComponent<T_KonvaTypes_XmeEnhanced__InstanceOf_Stage>;
    type T_VueKonvaTypes_XmeEnhanced__VirtualComponent_Layer        = T_VueKonvaTypes_XmeEnhanced__VirtualComponent<T_KonvaTypes_XmeEnhanced__InstanceOf_Layer>;

    type T_VueKonvaTypes_XmeEnhanced__VirtualComponent_TransformRig = T_VueKonvaTypes_XmeEnhanced__VirtualComponent<T_KonvaTypes_XmeEnhanced__InstanceOf_Transformer>;

    type T_VueKonvaTypes_XmeEnhanced__VirtualComponent_Group        = T_VueKonvaTypes_XmeEnhanced__VirtualComponent<T_KonvaTypes_XmeEnhanced__InstanceOf_Group>;

    type T_VueKonvaTypes_XmeEnhanced__VirtualComponent_Rect         = T_VueKonvaTypes_XmeEnhanced__VirtualComponent<T_KonvaTypes_XmeEnhanced__InstanceOf_Rect>;
    type T_VueKonvaTypes_XmeEnhanced__VirtualComponent_Circle       = T_VueKonvaTypes_XmeEnhanced__VirtualComponent<T_KonvaTypes_XmeEnhanced__InstanceOf_Circle>;
    // type T_VueKonvaTypes_XmeEnhanced__VirtualComponent_Line         = T_VueKonvaTypes_XmeEnhanced__VirtualComponent<T_KonvaTypes_XmeEnhanced__InstanceOf_Line>;
    type T_VueKonvaTypes_XmeEnhanced__VirtualComponent_Polygon      = T_VueKonvaTypes_XmeEnhanced__VirtualComponent<T_KonvaTypes_XmeEnhanced__InstanceOf_Line>;
}
