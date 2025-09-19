
import socketIo from 'socket.io-client'
import type { Socket } from 'socket.io-client'
import appEnvironment from '@/app-environments'

export const socketIoClientInstance: Socket = socketIo(
    appEnvironment.networkHosts.webSocketServer1.fullHost
)
