from odoo import api, fields, models


class ResUsers(models.Model):
    _inherit = "res.users"

    eop_is_agent = fields.Boolean(
        string="EOP agent (MCP/API)",
        compute="_compute_eop_is_agent",
        help="Automation account. Governance rules deny it human-only actions.",
    )

    @api.depends("group_ids")
    def _compute_eop_is_agent(self):
        agent = self.env.ref("eop_core.group_eop_agent")
        for user in self:
            user.eop_is_agent = agent in user.all_group_ids

    @api.model
    def _eop_acting_is_agent(self):
        """True when the user acting in THIS env is an agent.

        Call it on a non-sudo model (``self.env["res.users"]``): ``env.user`` is always sudo,
        so the check must read ``su`` from the caller's env. Superuser (cron, install) is never an agent.
        """
        return not self.env.su and self.env.user.has_group("eop_core.group_eop_agent")
