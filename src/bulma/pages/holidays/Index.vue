<template>
    <div class="columns is-centered is-multiline"
        v-if="years.length > 0">
        <div class="column is-one-fifth">
            <enso-select v-model="year"
                :options="years"
                placeholder="Select Year"
                @update:model-value="fetch(); month = null"/>
        </div>
        <div class="column is-one-fifth">
            <enso-select v-model="month"
                :options="months"
                placeholder="Month"/>
        </div>
        <div class="column is-full">
            <div v-if="loading && holidays.length < 1"
                class="has-text-centered py-5">
                <span class="icon">
                    <fa icon="spinner"
                        pulse/>
                </span>
            </div>
            <div>
                <article v-if="!year"
                    class="message is-info">
                    <div class="message-body">
                        {{ i18n('Please select a year') }}
                    </div>
                </article>
                <article v-else-if="holidays.length === 0"
                    class="message is-warning">
                    <div class="message-body">
                        {{ i18n('No holidays yet registered') }}
                    </div>
                </article>
                <div v-else>
                    <div v-for="(holiday, index) in filteredHolidays"
                        :key="holiday.id">
                        <divider v-if="index === 0
                            || filteredHolidays[index - 1].month !== holiday.month"
                            :title="monthLabel(holiday)"
                            class="my-5"/>
                        <div class="columns is-multiline">
                            <div class="column is-full">
                                <div class="card">
                                    <header class="card-header">
                                        <div class="card-header-title is-flex
                                            is-align-items-center
                                            is-justify-content-space-between">
                                            <div>
                                                <span class="tag is-light mr-2">
                                                    {{ holiday.date }}
                                                </span>
                                                <span class="has-text-weight-bold mr-2"
                                                    v-tooltip="holiday.description">
                                                    {{ holiday.name }}
                                                </span>
                                                <span class="tag"
                                                    v-tooltip="
                                                        holiday.sunrise_at + ' - ' + holiday.sunset_at
                                                    "
                                                    :class="holiday.isWorkingDay
                                                        ? 'is-warning'
                                                        : 'is-success'">
                                                    {{ holiday.isWorkingDay
                                                        ? i18n('Working day')
                                                        : i18n('Holiday') }}
                                                </span>
                                            </div>
                                            <div class="is-flex is-align-items-center">
                                                <vue-switch class="is-small"
                                                    :disabled="loading"
                                                    v-model="holiday.isWorkingDay"
                                                    @update:model-value="toggle(holiday)"/>
                                            </div>
                                        </div>
                                    </header>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <article v-else
        class="message is-warning">
        <div class="message-body">
            {{ i18n('No holiday years currently registered') }}.
        </div>
    </article>
</template>

<script setup>
import { FontAwesomeIcon as Fa } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import {
    computed, defineOptions, onBeforeMount, ref, inject,
} from 'vue';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import { EnsoSelect } from '@enso-ui/select/bulma';
import VueSwitch from '@enso-ui/switch/bulma';
import { VTooltip } from 'v-tooltip';
import Divider from '@enso-ui/divider';

library.add(faSpinner);

defineOptions({
    directives: {
        tooltip: VTooltip,
    },
});

const year = ref(null);
const month = ref(null);
const loading = ref(false);
const years = ref([]);
const months = ref([]);
const holidays = ref([]);

const errorHandler = inject('errorHandler');
const http = inject('http');
const route = inject('route');
const i18n = inject('i18n');

const filteredHolidays = computed(() => (month.value
    ? holidays.value.filter(holiday => holiday.month === month.value)
    : holidays.value));

const monthLabel = ({ month }) => months.value
    .find(monthOption => monthOption.id === month)
    ?.name;

const init = () => {
    loading.value = true;

    http.get(route('holidays.index'))
        .then(({ data }) => (years.value = data.years))
        .catch(errorHandler)
        .finally(() => (loading.value = false));
};

const fetch = () => {
    if (!year.value) {
        return;
    }

    loading.value = true;

    http.get(route('holidays.show', { year: year.value }))
        .then(({ data }) => {
            holidays.value = data.holidays;
            months.value = data.months;
        })
        .catch(errorHandler)
        .finally(() => (loading.value = false));
};

const toggle = holiday => {
    if (!year.value) {
        return;
    }

    loading.value = true;

    http.patch(route('holidays.toggle', { holiday: holiday.id }))
        .catch(error => {
            holiday.isWorkingDay = !holiday.isWorkingDay;
            errorHandler(error);
        })
        .finally(() => (loading.value = false));
};

onBeforeMount(init);
</script>
