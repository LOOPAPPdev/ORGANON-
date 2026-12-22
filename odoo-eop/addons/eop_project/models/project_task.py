from odoo import _, api, models
from odoo.exceptions import AccessError

HUMAN_ONLY_STATES = {"1_done"}


class ProjectTask(models.Model):
    _inherit = "project.task"

    def _eop_check_state(self, vals):
        if vals.get("state") in HUMAN_ONLY_STATES and self.env["res.users"]._eop_acting_is_agent():
            raise AccessError(_("EOP governance: an agent never marks a task Done. Ask a person."))

    @api.model_create_multi
    def create(self, vals_list):
        for vals in vals_list:
            self._eop_check_state(vals)
        return super().create(vals_list)

    def write(self, vals):
        self._eop_check_state(vals)
        return super().write(vals)
