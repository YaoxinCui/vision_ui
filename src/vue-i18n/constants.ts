import type {
    T_I18n_LocaleId,
} from './types'

export const I18N_ALL_KNOWN_LOCALE_VALUES: T_I18n_LocaleId[] = []

export const DICT_MAPS_LOCALE_VALUES_INTO_UI_TEXTS: Record<string, string> = {
    'zh-Hans': '中文',
    'en':      'English',
}

export const DICT_MAPS_LOCALE_VALUES_INTO_HTML_LANG_ATTRIBUTE_VALUES: Record<string, string> = {
    'zh-Hans': 'zh-Hans-CN',
    'en': 'en-US',
}
