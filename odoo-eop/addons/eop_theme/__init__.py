import base64

from odoo.tools.misc import file_path


def post_init_hook(env):
    """Replace Odoo's default company logo with the ORGANON lockup (only where still default)."""
    path = file_path("eop_theme/static/src/img/generated/organon-lockup-blue.png")
    with open(path, "rb") as f:
        logo = base64.b64encode(f.read())
    env["res.company"].search([("uses_default_logo", "=", True)]).write({"logo": logo})
