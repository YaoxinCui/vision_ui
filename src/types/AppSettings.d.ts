import type {
    T_Xme_UiTextConfigStatic,
} from '@xinmier/lei-xing--tong-yong'

declare  global {
    interface T_Xme_AppSettings_Image {
        uri: string;
        description?: string;
    }

    interface T_Xme_AppSettings {
        appName: {
            short: string;
            longPureText: string;
            longWords: T_Xme_UiTextConfigStatic & any[]; //  待做：吴乐川  去掉 & any[] 。并修改相关组件中的处理程序。例如， AppHeadingBar.vue 。
        };

        appVersion: string;

        appDefaultHtmlTitle: string;

        appOwner: {
            title: {
                regularCase: string;
                caseInCopyright: string;
            };

            logo: {
                defaultImage: T_Xme_AppSettings_Image;
                [nameOfOtherFormat: string]: T_Xme_AppSettings_Image;
            };
        };

        colorThemes: {
            initialColorThemeName: string;
        };

        uiLayout: {
            layoutOfLeftNavAndTopBar: {
                sideBarWidth_CssValue: string;
                sideBarOwnerLogoContainerHeight_CssValue: string;
                sideBarOwnerLogoImageWidth_CssValue: string;
                sideBarOwnerLogoImageHeight_CssValue: string;
                topBarHeight_CssValue: string;
            };
        };

        uiDetails: {
            page_Login_Decoration1:         string;
            cameraEmptyFrame_FallbackImage: string;
        };
    }
}
