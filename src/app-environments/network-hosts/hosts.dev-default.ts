import type { T_Xme_NetworkHostConfig_Unresolved } from '@xinmier/lei-xing--tong-yong'

/**
 * 参阅 ./hosts._defaults.ts 。
 */

export const apiServer: null | T_Xme_NetworkHostConfig_Unresolved<'http:'> = {
    protocol: 'http:',
   nameOrIp: '127.0.0.1',
    // nameOrIp: '192.168.100.190',
    port: 3333,
}

export const webSocketServer: null | T_Xme_NetworkHostConfig_Unresolved<'ws:'>   = {
    protocol: 'ws:',
   nameOrIp: '127.0.0.1',
  // nameOrIp: '192.168.100.190',
    port: 3333,
}
