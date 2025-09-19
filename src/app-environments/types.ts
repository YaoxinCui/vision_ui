import type {
    T_Xme_NetworkHost,
} from '@xinmier/lei-xing--tong-yong'

export interface AppEnvironment {
    isProduction: boolean;

    envName: {
        humanFriendly: string;
        scriptSafe: string;
    };

    networkHosts: {
        apiServer1:       T_Xme_NetworkHost<'http:'>;
        webSocketServer1: T_Xme_NetworkHost<'ws:'>;
    };
}
