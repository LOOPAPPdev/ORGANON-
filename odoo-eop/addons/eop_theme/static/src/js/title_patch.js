/** @odoo-module **/
// Patch (not fork) of the core title service: replaces the "Odoo" fallback in the tab title.
import { registry } from "@web/core/registry";
import { patch } from "@web/core/utils/patch";

const BRAND = "ORGANON";
const rebrand = () => {
    if (/\bOdoo$/.test(document.title)) {
        document.title = document.title.replace(/\bOdoo$/, BRAND);
    }
};

patch(registry.category("services").get("title"), {
    start() {
        const api = super.start(...arguments);
        for (const fn of ["setParts", "setCounters"]) {
            const original = api[fn];
            api[fn] = (...args) => {
                original(...args);
                rebrand();
            };
        }
        return api;
    },
});
