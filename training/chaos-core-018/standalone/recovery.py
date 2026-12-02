"""Bounded restart policy for the two children owned by the local launcher."""


class Recovery:
    def __init__(self, workers, spawn, now, delay=2, stable_after=30, limit=5):
        self.workers = workers
        self.spawn = spawn
        self.delay = delay
        self.stable_after = stable_after
        self.limit = limit
        self.attempts = dict.fromkeys(workers, 0)
        self.next_attempt = dict.fromkeys(workers)
        self.started_at = dict.fromkeys(workers, now)

    def tick(self, now):
        for role, worker in self.workers.items():
            since = self.started_at[role]
            if worker.poll() is None:
                if now - since >= self.stable_after:
                    self.attempts[role] = 0
                continue
            if self.attempts[role] >= self.limit:
                continue
            due = self.next_attempt[role]
            if due is None:
                self.next_attempt[role] = now + min(15, self.delay * 2**self.attempts[role])
                continue
            if now < due:
                continue
            self.attempts[role] += 1
            self.next_attempt[role] = None
            try:
                replacement = self.spawn(role)
            except OSError:
                continue
            self.workers[role] = replacement
            self.started_at[role] = now
