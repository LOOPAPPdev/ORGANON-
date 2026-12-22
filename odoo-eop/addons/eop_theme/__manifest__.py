{
    "name": "ORGANON EOP — Theme",
    "summary": "ORGANON identity for the Odoo backend and login, from @organon/design-system.",
    "version": "19.0.1.0.0",
    "category": "Hidden/Tools",
    "license": "LGPL-3",
    "author": "ORGANON",
    "depends": ["web"],
    "data": ["views/webclient_templates.xml"],
    "assets": {
        # Our values enter before Odoo's `!default` variables, so Odoo derives every shade from them.
        "web._assets_primary_variables": [
            ("prepend", "eop_theme/static/src/scss/generated/_organon_tokens.scss"),
        ],
        "web.assets_backend": [
            "eop_theme/static/src/scss/backend.scss",
            "eop_theme/static/src/js/title_patch.js",
            "eop_theme/static/src/js/brand_patch.js",
            "eop_theme/static/src/xml/navbar.xml",
        ],
        "web.assets_frontend": [
            "eop_theme/static/src/scss/login.scss",
        ],
    },
    "post_init_hook": "post_init_hook",
    "installable": True,
}
