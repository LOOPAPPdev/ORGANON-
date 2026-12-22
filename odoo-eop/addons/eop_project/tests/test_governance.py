from odoo.exceptions import AccessError
from odoo.tests import TransactionCase, new_test_user, tagged


@tagged("post_install", "-at_install", "eop")
class TestEopGovernance(TransactionCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.client = cls.env["res.partner"].create({"name": "CleanSea", "is_company": True, "eop_client_code": "PRJ-01"})
        cls.agent = new_test_user(cls.env, "eop_agent", groups="eop_core.group_eop_agent,project.group_project_manager")
        cls.person = new_test_user(cls.env, "eop_person", groups="eop_core.group_eop_manager,project.group_project_manager")
        cls.project = cls.env["project.project"].create({"name": "CleanSea app", "partner_id": cls.client.id})
        cls.task = cls.env["project.task"].create({"name": "Deliver", "project_id": cls.project.id})

    def test_new_project_is_isolated(self):
        self.assertEqual(self.project.privacy_visibility, "followers")
        self.assertEqual(self.project.eop_client_code, "PRJ-01")

    def test_agent_cannot_delete_project(self):
        with self.assertRaises(AccessError):
            self.project.with_user(self.agent).unlink()

    def test_person_can_delete_project(self):
        self.project.with_user(self.person).unlink()
        self.assertFalse(self.project.exists())

    def test_agent_cannot_mark_done(self):
        with self.assertRaises(AccessError):
            self.task.with_user(self.agent).write({"state": "1_done"})
        self.task.with_user(self.agent).write({"state": "03_approved"})
        self.assertEqual(self.task.state, "03_approved")

    def test_person_can_mark_done(self):
        self.task.with_user(self.person).write({"state": "1_done"})
        self.assertEqual(self.task.state, "1_done")

    def test_client_code_unique(self):
        from psycopg2 import IntegrityError
        from odoo.tools import mute_logger
        with mute_logger("odoo.sql_db"), self.assertRaises(IntegrityError):
            self.env["res.partner"].create({"name": "Dup", "is_company": True, "eop_client_code": "PRJ-01"})
            self.env.flush_all()
