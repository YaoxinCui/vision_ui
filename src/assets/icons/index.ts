
import SvgIcon from '@/components/svg-icon/index.vue'
import { app } from '@/app'
import 'virtual:svg-icons-register'

app.use({
    install (App: any) {
        App.component('svg-icon', SvgIcon)
    }
})



