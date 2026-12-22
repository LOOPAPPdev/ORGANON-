from odoo.tests import HttpCase, tagged


@tagged("post_install", "-at_install", "eop")
class TestEopTheme(HttpCase):
    def test_login_page_is_branded(self):
        res = self.url_open("/web/login")
        self.assertEqual(res.status_code, 200)
        self.assertIn("ORGANON EOP", res.text)
        self.assertNotIn("Powered by <span>Odoo</span>", res.text)

    def test_tokens_enter_primary_variables(self):
        paths = [a[0] for a in self.env["ir.asset"]._get_asset_paths("web._assets_primary_variables", {})]
        self.assertTrue(paths[0].endswith("eop_theme/static/src/scss/generated/_organon_tokens.scss"), paths[:2])
