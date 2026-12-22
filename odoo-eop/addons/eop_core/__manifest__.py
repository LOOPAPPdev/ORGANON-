{
    "name": "ORGANON EOP — Core",
    "summary": "EOP groups, agent accounts and root menu. Base of every eop_* module.",
    "version": "19.0.1.0.0",
    "category": "ORGANON/EOP",
    "license": "LGPL-3",
    "author": "ORGANON",
    "depends": ["base", "base_setup", "mail", "eop_theme"],
    "data": [
        "security/eop_security.xml",
        "views/res_users_views.xml",
        "views/eop_menus.xml",
    ],
    "application": True,
    "installable": True,
}
