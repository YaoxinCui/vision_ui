<template>
    <div>
        <v-stage :config="konvaStageConfig">
            <v-layer ref="layerLevel-1">
                <template v-for="graph in drawConfig">
                    <component :is=graph.vueComponentName :config="graph.konvaGraphConfig" />
                </template>
            </v-layer>
        </v-stage>
    </div>
    <!-- <template v-if="graph.type==='skeleton'">
        <template v-if="graph.graphsSkeleton?.circleConfig">
            <v-circle
                v-for="(circle, cidx) in graph.graphsSkeleton?.circleConfig" :key="'circle'+cidx"
                :config="circle">
            </v-circle>
        </template>
        <template v-if="graph.graphsSkeleton?.lineConfig">
            <v-line
                v-for="(line, lineidx) in graph.graphsSkeleton?.lineConfig" :key="'line'+lineidx"
                :config="line">
            </v-line>
        </template>
    </template> -->
</template>
<script setup lang="ts">
import type {
    T_GraphsConfigItem2,
} from '@/types/graphs-konva.ts'

import Konva from 'konva'

const props = defineProps<{
    piniaOfDrawingGraphs?: T_GraphsConfigItem2[];
    stageWidthInPixels?:   number;
    stageHeightInPixels?:  number;
}>()

const stageSizeAllowedMin_InPixels = 200

const stage_W_Px_Precomputed = computed<number>(() => {
    if (!props.stageWidthInPixels) { return stageSizeAllowedMin_InPixels }
    return props.stageWidthInPixels
})

const stage_H_Px_Precomputed = computed<number>(() => {
    if (!props.stageHeightInPixels) { return stageSizeAllowedMin_InPixels }
    return props.stageHeightInPixels
})

const konvaStageConfig = reactive<Konva.ContainerConfig>({
    width:  stage_W_Px_Precomputed.value,
    height: stage_H_Px_Precomputed.value,
})

const drawConfig = computed(() => {
    if(props.piniaOfDrawingGraphs) {
        const list = [...props.piniaOfDrawingGraphs] || []
        list.forEach(item => {
            const realConfigItem = item.konvaGraphConfig.points?.map((val: number, i:number) => {
                return i % 2 === 0 ? Math.ceil(val * stage_W_Px_Precomputed.value) : Math.ceil(val * stage_H_Px_Precomputed.value)
            })
            item.konvaGraphConfig.points = realConfigItem
        })
        return list
    }
})

</script>