/**
 * Layout helpers.
 */
import { store } from '../core/store.js';

export function resizeCharts() {
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            if (store.performanceChart) store.performanceChart.resize();
            if (store.statusChart) store.statusChart.resize();
            if (store.trafficTrendChart) store.trafficTrendChart.resize();
            if (store.routeTrafficChart) store.routeTrafficChart.resize();
            if (store.routeDetailChart) store.routeDetailChart.resize();
        });
    });
}
