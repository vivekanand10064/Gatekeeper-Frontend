/**
 * Date-range helpers and filter wiring.
 */

import { DEFAULT_DATE_RANGE } from '../core/config.js';

/* Date range filter */

function formatLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function getDateRange() {
    const range = document.getElementById("dateRangeSelect").value;

    const today = new Date();
    const endDate = formatLocalDate(today);
if (range === "all") {
        return { startDate: null, endDate: null };
    }
    if (range === "custom") {
        const start = document.getElementById("startDateInput").value;
        const end = document.getElementById("endDateInput").value;

        if (!start || !end) {
            throw new Error("Please select both start and end dates.");
        }

        if (start > end) {
            throw new Error("Start date cannot be after end date.");
        }

        if (end > endDate) {
            throw new Error("End date cannot be in the future.");
        }

        return {
            startDate: `${start}T00:00:00`,
            endDate: `${end}T23:59:59`
        };
    }

    const start = new Date(today);
    start.setHours(0, 0, 0, 0);

    if (range === "7days") {
        start.setDate(start.getDate() - 6);
    } else if (range === "30days") {
        start.setDate(start.getDate() - 29);
    }

    return {
        startDate: `${formatLocalDate(start)}T00:00:00`,
        endDate: `${endDate}T23:59:59`
    };
}

// onApply: the page's data loader (loadDashboard or loadRoutePage).
export function initializeDateFilter(onApply) {
    const rangeSelect = document.getElementById("dateRangeSelect");
    const customFields = document.getElementById("customDateFields");
    const applyButton = document.getElementById("applyDateFilterButton");

    const today = formatLocalDate(new Date());

    document.getElementById("endDateInput").max = today;
    document.getElementById("startDateInput").max = today;
if ([...rangeSelect.options].some(option => option.value === DEFAULT_DATE_RANGE)) {
        rangeSelect.value = DEFAULT_DATE_RANGE;
    }
    rangeSelect.addEventListener("change", () => {
        const isCustom = rangeSelect.value === "custom";

        customFields.hidden = !isCustom;
        applyButton.textContent = isCustom ? "Apply Filter" : "Apply Filter";

        if (isCustom) {
            document.getElementById("endDateInput").value = today;

            const start = new Date();
            start.setDate(start.getDate() - 6);

            document.getElementById("startDateInput").value =
                formatLocalDate(start);
        }
    });

    applyButton.addEventListener("click", async () => {
        await onApply();
    });

    document.getElementById("startDateInput").addEventListener("change", event => {
        document.getElementById("endDateInput").min = event.target.value;
    });
}
