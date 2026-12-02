import unittest

from recovery import Recovery


class Child:
    def __init__(self, code=None):
        self.code=code

    def poll(self):
        return self.code


class RecoveryTests(unittest.TestCase):
    def test_dead_replica_restarts_after_grace_and_live_replica_is_untouched(self):
        original,healthy=Child(),Child()
        workers={"primary":original,"standby":healthy}
        events=[]
        def start(role):
            events.append(role)
            return Child()
        recovery=Recovery(workers,start,0)
        original.code=1
        recovery.tick(1)
        recovery.tick(2.9)
        self.assertEqual(events,[])
        recovery.tick(3)
        self.assertEqual(events,["primary"])
        self.assertIsNot(workers["primary"],original)
        self.assertIs(workers["standby"],healthy)

    def test_repeated_bad_launches_stop_at_the_budget(self):
        events=[]
        def start(role):
            events.append(role)
            raise OSError("not available")
        recovery=Recovery({"primary":Child(1)},start,0,limit=2)
        for t in (0,1,2,3,6,7,20,40,80):
            recovery.tick(t)
        self.assertEqual(events,["primary","primary"])
        self.assertEqual(recovery.attempts,{"primary":2})

    def test_stable_child_replenishes_the_budget(self):
        workers={"primary":Child(1)}
        recovery=Recovery(workers,lambda _: Child(),0,limit=1)
        recovery.tick(0)
        recovery.tick(2)
        recovery.tick(33)
        self.assertEqual(recovery.attempts["primary"],0)
        workers["primary"].code=1
        recovery.tick(34)
        recovery.tick(36)
        self.assertIsNone(workers["primary"].poll())

    def test_failed_primary_and_standby_have_separate_budgets(self):
        workers={"primary":Child(1),"standby":Child(1)}
        def start(role):
            return Child(1 if role=="primary" else None)
        recovery=Recovery(workers,start,0,limit=2)
        for t in (0,2,3,7,13):
            recovery.tick(t)
        self.assertEqual(recovery.attempts,{"primary":2,"standby":1})
        self.assertIsNone(workers["standby"].poll())


if __name__=="__main__":
    unittest.main()
