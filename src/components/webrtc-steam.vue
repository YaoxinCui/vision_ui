<script setup lang="ts">
import whepClient from '@/data-services/webrtc-stream-http/whep-common'
import { i18n } from '@/vue-i18n'


interface T_Props {
    cameraIp?: string;
    cameraId: string | number;
    isLoading: boolean;
    isReadContent: boolean;
    httpOfferApi?: string;
    httpStopStreamApi?: string;
}
const $t = i18n.global.t

const remoteVideo = ref()
const props = defineProps<T_Props>()

const $emit = defineEmits(
    ['update:isLoading', 'update:isReadContent']
)

const _isLoading = computed({
    get() {
        return props.isLoading
    },
    set(value: boolean) {
        $emit('update:isLoading', value)
    },
})
let pc: RTCPeerConnection | undefined
let resourceURN: string | ''
let offerSDP: string | undefined

const WHEP_REQUEST_TIMEOUT = 3000

const playStream = async () => {
    try {
        _isLoading.value = true
        pc = new RTCPeerConnection()
        pc.addTransceiver('video', { direction: 'recvonly' })
        const offer = await pc.createOffer()
        await pc.setLocalDescription(offer)
        offerSDP = offer.sdp

        pc.onicecandidate = onLocalIceCandidate
        pc.onicegatheringstatechange = onLocalIceGatheringStatechange
        pc.ontrack = onRcvdRemoteTrack

    } catch (e) {
        console.error(e)
    }
}

const stopStream = async () => {
    if (resourceURN) {
        try {
            const response = await whepClient.delete(resourceURN)
            if (response.status === 200) {
                if (pc) {
                    pc.close()
                    pc = undefined
                    resourceURN = ''
                    _isLoading.value = false
                    $emit('update:isReadContent', false)
                }
            }
        } catch (e) {
            console.error(e)
        }
    }
}

const onLocalIceCandidate = (event: RTCPeerConnectionIceEvent) => {
    // console.log('onLocalIceCandidate');
    if (event.candidate) {
        if (offerSDP) {
            offerSDP += ('a=' + event.candidate.candidate + '\r\n')
        }
    }
}

const onLocalIceGatheringStatechange = async () => {
    if (pc) {
        if (pc.iceGatheringState === 'complete') {
            try {
                const response = await whepClient.post(`${props.httpOfferApi}`, offerSDP, {
                    signal: AbortSignal.timeout(WHEP_REQUEST_TIMEOUT),
                })

                if(response.status === 201) {
                    await pc.setRemoteDescription(new RTCSessionDescription({
                        type: 'answer',
                        sdp: response.data,
                    }))

                    resourceURN = 'whep/' + response['headers']['location']
                }
            } catch (e) {
                // ElMessage({
                //     type: 'error',
                //     message: $t('The video stream resource fails to be loaded'),
                // })
                _isLoading.value = false
            }
        }
    }
}

const onRcvdRemoteTrack = (event: RTCTrackEvent) => {
    // console.log(event)
    const domVideo = remoteVideo.value // document.getElementById('remoteVideo') as HTMLVideoElement
    if (domVideo) {
        const [remoteStream] = event.streams
        domVideo.srcObject = remoteStream
        _isLoading.value = false
        $emit('update:isReadContent', true)
    }
}

watch(() => props.httpOfferApi, async(httpOfferApi /* , oldRtsp */) => {
    if(pc){
        await stopStream()
    }
    if(httpOfferApi) {
        nextTick(() => {
            remoteVideo.value && playStream()
        })
    }
}, { immediate: true })

onUnmounted(() => {
    _isLoading.value = false
    pc && stopStream()
    pc = undefined
})

defineExpose({
    playStream,
    stopStream,
})
</script>

<template>
    <div class="xme-camera-image--dynamic-image-from-video">
        <video
            ref="remoteVideo"
            :id="`remoteVideo_${props.cameraId}`"
            class="view-video"
            autoplay
            playsinline
            muted
        >
        </video>
    </div>
</template>

<style scoped lang="scss">
.xme-camera-image--dynamic-image-from-video {

    &,
    & > video {
        box-sizing: border-box;
        display: block;
        width: 100%;
        height: 100%;
        margin: 0;
    }

    > video {
        object-fit: contain;
        object-position: center;
    }
}
</style>
