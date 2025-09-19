import type {
    LocaleMessages,
    VueMessageType,
} from 'vue-i18n'

export type T_I18n_LocaleId = (
    | 'zh-Hans'
    | 'en'
);

export type T_I18n_MessagesDict = Record<T_I18n_LocaleId, LocaleMessages<VueMessageType>>;
