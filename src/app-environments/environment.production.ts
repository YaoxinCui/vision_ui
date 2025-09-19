import type { AppEnvironment } from './types'

import {
    apiServerDefault,
    webSocketServerDefault,
} from './network-hosts/hosts._default'

import {
    apiServer,
    webSocketServer,
} from './network-hosts/hosts.production'

import {
    evaluateFullHost,
} from './network-hosts/utils'

const appEnvironment: AppEnvironment = {
    isProduction: true,

    envName: {
        humanFriendly: '',
        scriptSafe: 'env-prod',
    },

    networkHosts: {
        apiServer1:       evaluateFullHost<'http:'>(apiServer,       apiServerDefault),
        webSocketServer1: evaluateFullHost<'ws:'  >(webSocketServer, webSocketServerDefault),
    },
}

export default appEnvironment
