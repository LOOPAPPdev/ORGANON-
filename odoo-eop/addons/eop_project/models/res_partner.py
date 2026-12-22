from odoo import fields, models


class ResPartner(models.Model):
    _inherit = "res.partner"

    eop_client_code = fields.Char(
        "Client code", index=True, copy=False,
        help="Stable client key (e.g. PRJ-01). One code per company.",
    )

    # COALESCE: partners shared by all companies (company_id NULL) also collide.
    _eop_client_code_uniq = models.UniqueIndex(
        "(eop_client_code, COALESCE(company_id, 0)) WHERE eop_client_code IS NOT NULL",
        "The client code must be unique per company.",
    )
