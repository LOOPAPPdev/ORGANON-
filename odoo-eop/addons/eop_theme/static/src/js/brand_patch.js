/** @odoo-module **/
// Odoo branding off, ORGANON on: drop the user-menu links to odoo.com (core untouched, registry only).
import { registry } from "@web/core/registry";

const userMenu = registry.category("user_menuitems");
for (const key of ["support", "odoo_account"]) {
    if (userMenu.contains(key)) {
        userMenu.remove(key);
    }
}
