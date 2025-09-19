
import { reactive } from 'vue'

// import assets_Page_LogIn_Deco1               from './assets/ui/page-log-in-deco-1.png'
// import appOwnerLogoImageURI_1                from '@/assets/images/app-default-stuffs/icon-user-logging-in-sub-title.png'
import assets_CameraEmptyFrame_FallbackImage from '@/assets/images/viewport-fallback-splash.jpg'


const _appSettings: T_Xme_AppSettings = {
    appName: {
        short: 'VisionCtrl',

        longPureText: '',
        longWords: [ '' ],
    },

    appVersion: '0.2.4-fa3e78', //  待做  改为采用真实的数据。

    appDefaultHtmlTitle: '辛米尔 SEDC精准数据采集',

    appOwner: {
        title: {
            regularCase: '辛米尔',
            caseInCopyright: '辛米尔视觉科技（上海）有限公司',
        },

        logo: {
            defaultImage: {
                uri: '', // appOwnerLogoImageURI_1,
                // uri: appOwnerLogoImageURI_1,
                description: '',
            },
        },
    },

    colorThemes: {
        initialColorThemeName: 'theme-default',
    },

    uiLayout: {
        layoutOfLeftNavAndTopBar: {
            topBarHeight_CssValue: '2.6rem',
            sideBarWidth_CssValue: '8rem',
            sideBarOwnerLogoContainerHeight_CssValue: '2.6rem',
            sideBarOwnerLogoImageWidth_CssValue: '100%',
            sideBarOwnerLogoImageHeight_CssValue: '70%',
        },
    },

    uiDetails: {
        page_Login_Decoration1: '', //assets_Page_LogIn_Deco1,
        cameraEmptyFrame_FallbackImage: assets_CameraEmptyFrame_FallbackImage,
    },
}

export const appSettings = reactive(_appSettings)
