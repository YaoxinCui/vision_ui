import type { AppEnvironment } from './types'

import {
    apiServerDefault,
    webSocketServerDefault,
} from './network-hosts/hosts._default'

import {
    apiServer,
    webSocketServer,
} from './network-hosts/hosts.dev-default'

import {
    evaluateFullHost,
} from './network-hosts/utils'

const appEnvironment: AppEnvironment = {
    isProduction: false,

    envName: {
        humanFriendly: '研发环境（默认）',
        scriptSafe: 'env-dev-default',
    },

    networkHosts: {
        apiServer1:       evaluateFullHost<'http:'>(apiServer,       apiServerDefault),
        webSocketServer1: evaluateFullHost<'ws:'  >(webSocketServer, webSocketServerDefault),
    },
}

export default appEnvironment
