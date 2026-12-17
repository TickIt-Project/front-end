
import { createApp } from 'vue'
import App from './App.vue'
import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';
import '@/style.css'

import i18n from "@/i18n.js";
import router from "./router/index.js";
import { createPinia } from 'pinia';

import 'primeicons/primeicons.css'

//components
import Menubar from 'primevue/menubar';
import {Form, FormField} from "@primevue/forms";
import {
    Avatar,
    Button,
    Card, Column, DataTable, DatePicker, Dialog, Fieldset,
    FileUpload,
    FloatLabel,
    Inplace,
    InputText,
    Message, MultiSelect,
    Password,
    Select,
    Tag, ToastService, Tooltip
} from "primevue";
import {definePreset} from "@primeuix/themes";

import Stepper from 'primevue/stepper';
import StepList from 'primevue/steplist';
import StepPanels from 'primevue/steppanels';
import StepItem from 'primevue/stepitem';
import Step from 'primevue/step';
import StepPanel from 'primevue/steppanel';
import Editor from "primevue/editor";


// Default App Instance
const app = createApp(App);

const pinia = createPinia();

// TickIT theme: one light scheme, brand blue #1F5F99 as primary-600.
const MyPreset = definePreset(Aura, {
    semantic: {
        primary: {
            50: '#EEF4FA',
            100: '#D6E4F2',
            200: '#ADC9E5',
            300: '#7FA9D2',
            400: '#4F86BD',
            500: '#2D6DA8',
            600: '#1F5F99',
            700: '#1A4F80',
            800: '#163F66',
            900: '#11304D',
            950: '#0B1F33'
        },
        colorScheme: {
            light: {
                primary: {
                    color: '{primary.600}',
                    contrastColor: '#ffffff',
                    hoverColor: '{primary.700}',
                    activeColor: '{primary.800}'
                },
                text: {
                    color: '#17212B',
                    mutedColor: '#5B6673'
                },
                content: {
                    borderColor: '#DCE2E8'
                }
            }
        }
    }
});

app.use(PrimeVue, { theme: {
        preset: MyPreset,
        // The app is designed for one light scheme. This class is never set,
        // so the OS dark mode no longer mixes dark components with light styles.
        options: { darkModeSelector: '.app-dark' },
        ripple: true,

    }})
    .component('pv-menubar', Menubar)
    .component('pv-form', Form)
    .component('pv-form-field',FormField)
    .component('pv-input-text',InputText)
    .component('pv-message', Message)
    .component('pv-password', Password)
    .component('pv-button',Button)
    .component('pv-avatar', Avatar)
    .component('pv-stepper',Stepper)
    .component('pv-step-list',StepList)
    .component('pv-step-panels', StepPanels)
    .component('pv-step-item', StepItem)
    .component('pv-step', Step)
    .component('pv-step-panel', StepPanel)
    .component('pv-card', Card)
    .component('pv-select', Select)
    .component('pv-file-upload', FileUpload)
    .component('pv-float-label',FloatLabel)
    .component('pv-editor',Editor)
    .component('pv-tag', Tag)
    .component('pv-inplace', Inplace)
    .component('pv-data-table', DataTable)
    .component('pv-column', Column)
    .component('pv-input', InputText)
    .component('pv-date-picker', DatePicker)
    .component('pv-multi-select',MultiSelect)
    .component('pv-dialog', Dialog)
    .component('pv-fieldset', Fieldset)




// Vue Router
app.use(router);

// Vue i18n
app.use(i18n);

//ToastService
app.use(ToastService);

//ToastService
app.directive('tooltip', Tooltip);


// Mount App
app.mount('#app');
