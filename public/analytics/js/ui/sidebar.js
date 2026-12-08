/**
 * Sidebar collapse and section navigation.
 */
import { resizeCharts } from './layout.js';

/* Sidebar */

function getSidebarToggleControl() {
    const icon = document.getElementById("sidebarToggleIcon");

    // Support both the intended button markup and the current markup where
    // only the span#sidebarToggleIcon exists.
    return document.getElementById("sidebarToggleButton")
        || icon?.closest("button")
        || icon;
}

export function initializeSidebar() {
    const toggleButton = getSidebarToggleControl();

    if (!toggleButton) {
        console.warn("GateKeeper: sidebar toggle control was not found.");
        return;
    }

    const toggleSidebar = () => {
        const collapsed =
            document.body.classList.toggle("sidebar-collapsed");

        updateSidebarButton(collapsed);
        resizeCharts();
    };

    toggleButton.addEventListener("click", toggleSidebar);

    // A span is not keyboard-accessible by default. Add button behavior when
    // the icon itself is the clickable control.
    if (toggleButton.tagName === "SPAN") {
        toggleButton.setAttribute("role", "button");
        toggleButton.setAttribute("tabindex", "0");
        toggleButton.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleSidebar();
            }
        });
    }

    document.addEventListener("mousemove", event => {
        if (
            document.body.classList.contains("sidebar-collapsed") &&
            event.clientX <= 10
        ) {
            document.body.classList.remove("sidebar-collapsed");
            updateSidebarButton(false);
            resizeCharts();
        }
    });

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            !document.body.classList.contains("sidebar-collapsed")
        ) {
            document.body.classList.add("sidebar-collapsed");
            updateSidebarButton(true);
            resizeCharts();
        }
    });

    document.querySelectorAll(".sidebar .nav-item").forEach(item => {
        item.addEventListener("click", event => {
            const targetId = item.getAttribute("href");

            if (!targetId || !targetId.startsWith("#")) return;

            const target = document.querySelector(targetId);

            if (!target) return;

            event.preventDefault();

            document.querySelectorAll(".sidebar .nav-item").forEach(link => {
                link.classList.toggle("active", link === item);
            });

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            document.body.classList.add("sidebar-collapsed");
            updateSidebarButton(true);

            window.history.replaceState(null, "", targetId);

            setTimeout(resizeCharts, 280);
        });
    });
}

function updateSidebarButton(collapsed) {
    const button = getSidebarToggleControl();
    const icon = document.getElementById("sidebarToggleIcon");

    if (icon) {
        icon.textContent = "☰";
    }

    if (!button) return;

    button.setAttribute(
        "aria-label",
        collapsed ? "Expand sidebar" : "Collapse sidebar"
    );

    button.setAttribute(
        "title",
        collapsed ? "Show navigation" : "Hide navigation"
    );
}
