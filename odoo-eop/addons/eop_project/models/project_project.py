from odoo import _, api, fields, models
from odoo.exceptions import AccessError


class ProjectProject(models.Model):
    _inherit = "project.project"

    # Client data isolated per project: only invited internal users see a new project.
    privacy_visibility = fields.Selection(default="followers")
    eop_client_code = fields.Char(related="partner_id.commercial_partner_id.eop_client_code", store=True)

    @api.ondelete(at_uninstall=False)
    def _eop_unlink_only_by_person(self):
        """Project deletion is a human decision: agents (MCP/API) are refused."""
        if self.env["res.users"]._eop_acting_is_agent():
            raise AccessError(_("EOP governance: only a person can delete a project."))
