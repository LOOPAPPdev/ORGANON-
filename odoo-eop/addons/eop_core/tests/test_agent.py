from odoo.tests import TransactionCase, new_test_user, tagged


@tagged("post_install", "-at_install", "eop")
class TestEopAgent(TransactionCase):
    def test_agent_flag(self):
        agent = new_test_user(self.env, "eop_agent", groups="eop_core.group_eop_agent")
        human = new_test_user(self.env, "eop_human", groups="eop_core.group_eop_user")
        self.assertTrue(agent.eop_is_agent)
        self.assertFalse(human.eop_is_agent)
        Users = self.env["res.users"]
        self.assertTrue(Users.with_user(agent)._eop_acting_is_agent())
        self.assertFalse(Users.with_user(human)._eop_acting_is_agent())
        self.assertFalse(Users.with_user(agent).sudo()._eop_acting_is_agent(), "superuser is never an agent")
