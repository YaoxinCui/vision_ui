import {
    _T_SingleViewport,
    viewportsGrid_CreateSingle,
} from './_camera-grid--1'


export const useStore_ViewportsGrid_Home = viewportsGrid_CreateSingle({
    storeName: 'home-store',
    viewportsNum: 6,
})

export type T_ViewportsGrid_Home = _T_SingleViewport
