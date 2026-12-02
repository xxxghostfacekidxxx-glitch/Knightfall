import unittest

from recovery import Recovery


class Child:
    def __init__(self, code=None):
        self.code=code

    def poll(self):
        return self.code


def policy(workers, spawn, now, **kwargs):
    kwargs.setdefault("probe", lambda role: True)
    kwargs.setdefault("retire", lambda worker: setattr(worker, "code", -9))
    return Recovery(workers, spawn, now, **kwargs)


class RecoveryTests(unittest.TestCase):
    def test_dead_replica_restarts_after_grace_and_live_replica_is_untouched(self):
        original,healthy=Child(),Child()
        workers={"primary":original,"standby":healthy}
        events=[]
        def start(role):
            events.append(role)
            return Child()
        recovery=policy(workers,start,0)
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
        recovery=policy({"primary":Child(1)},start,0,limit=2)
        for t in (0,1,2,3,6,7,20,40,80):
            recovery.tick(t)
        self.assertEqual(events,["primary","primary"])
        self.assertEqual(recovery.attempts,{"primary":2})

    def test_stable_child_replenishes_the_budget(self):
        workers={"primary":Child(1)}
        recovery=policy(workers,lambda _: Child(),0,limit=1)
        recovery.tick(0)
        recovery.tick(2)
        recovery.tick(3)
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
        recovery=policy(workers,start,0,limit=2)
        for t in (0,2,3,7,13):
            recovery.tick(t)
        self.assertEqual(recovery.attempts,{"primary":2,"standby":1})
        self.assertIsNone(workers["standby"].poll())

    def test_three_misses_over_grace_retire_only_unresponsive_owned_child(self):
        workers={"primary":Child(),"standby":Child()}
        original,backup=workers.values()
        state={"primary":False,"standby":True}
        recovery=policy(workers, lambda role: Child(), 0, probe=state.__getitem__)
        for t in (1,2,3,12):
            recovery.tick(t)
        self.assertIsNone(original.poll())
        recovery.tick(13)
        self.assertEqual(original.poll(),-9)
        self.assertIsNone(backup.poll())
        self.assertIs(workers["primary"],original)
        recovery.tick(14)
        recovery.tick(16)
        self.assertIsNot(workers["primary"],original)
        self.assertIs(workers["standby"],backup)

    def test_brief_latency_resets_miss_window(self):
        worker=Child()
        state={"primary":False}
        recovery=policy({"primary":worker}, lambda role: Child(), 0, probe=state.__getitem__)
        recovery.tick(1)
        recovery.tick(10)
        state["primary"]=True
        recovery.tick(11)
        state["primary"]=False
        for t in (12,13,22):
            recovery.tick(t)
        self.assertIsNone(worker.poll())

    def test_unready_replacement_is_given_grace_and_cannot_earn_restart_budget(self):
        workers={"primary":Child(1)}
        recovery=policy(workers, lambda role: Child(), 0, probe=lambda role: False,
                        stable_after=5, limit=1)
        recovery.tick(0)
        recovery.tick(2)
        replacement=workers["primary"]
        for t in (3,15,30,31):
            recovery.tick(t)
        self.assertIsNone(replacement.poll())
        recovery.tick(32)
        self.assertEqual(replacement.poll(),-9)
        recovery.tick(100)
        self.assertEqual(recovery.attempts["primary"],1)
        self.assertIs(workers["primary"],replacement)

    def test_replacement_waits_for_owned_child_to_exit(self):
        original=Child()
        workers={"primary":original}
        recovery=policy(workers, lambda role: Child(), 0, probe=lambda role: False,
                        retire=lambda worker: None)
        for t in (1,5,13,20,60):
            recovery.tick(t)
        self.assertIs(workers["primary"],original)
        self.assertEqual(recovery.attempts["primary"],0)


if __name__=="__main__":
    unittest.main()
