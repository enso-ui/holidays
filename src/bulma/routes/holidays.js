const Holidays = () => import('../pages/holidays/Index.vue');

export default {
    name: 'holidays.index',
    path: '/holidays',
    component: Holidays,
    meta: {
        breadcrumb: 'holidays',
        title: 'Holidays',
    },
};
