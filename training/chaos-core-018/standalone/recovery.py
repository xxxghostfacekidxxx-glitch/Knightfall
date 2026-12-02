"""Bounded restart and authenticated liveness monitoring for owned workers."""
from threading import Event, Thread
import time


class Recovery:
    def __init__(self, workers, spawn, now, *, probe, retire,
                 delay=2, stable_after=30, limit=5, startup_grace=30, unhealthy_after=12):
        self.workers = workers
        self.spawn = spawn
        self.probe = probe
        self.retire = retire
        self.delay = delay
        self.stable_after = stable_after
        self.limit = limit
        self.startup_grace = startup_grace
        self.unhealthy_after = unhealthy_after
        self.attempts = dict.fromkeys(workers, 0)
        self.next_attempt = dict.fromkeys(workers)
        self.started_at = dict.fromkeys(workers, now)
        self.has_been_ready = dict.fromkeys(workers, True)
        # Initial workers have already passed launch readiness.
        self.healthy_since = dict.fromkeys(workers, now)
        self.failed_since = dict.fromkeys(workers)
        self.misses = dict.fromkeys(workers, 0)

    def tick(self, now):
        for role, worker in self.workers.items():
            if worker.poll() is None:
                if self.probe(role):
                    self.has_been_ready[role] = True
                    self.failed_since[role] = None
                    self.misses[role] = 0
                    if self.healthy_since[role] is None:
                        self.healthy_since[role] = now
                    if now - self.healthy_since[role] >= self.stable_after:
                        self.attempts[role] = 0
                    continue
                self.healthy_since[role] = None
                if self.failed_since[role] is None:
                    self.failed_since[role] = now
                self.misses[role] += 1
                if ((self.has_been_ready[role] or now - self.started_at[role] >= self.startup_grace)
                        and now - self.failed_since[role] >= self.unhealthy_after
                        and self.misses[role] >= 3):
                    # Never replace a process until poll confirms it exited.
                    self.retire(worker)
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
            self.has_been_ready[role] = False
            self.healthy_since[role] = None
            self.failed_since[role] = None
            self.misses[role] = 0


class Watchdog:
    """Probe independently of gateway clients; stop before worker cleanup."""

    def __init__(self, recovery, interval=1):
        self.stopped = Event()

        def run():
            while not self.stopped.is_set():
                recovery.tick(time.monotonic())
                self.stopped.wait(interval)

        self.thread = Thread(target=run, name="chaos-worker-watchdog", daemon=True)

    def start(self):
        self.thread.start()

    def close(self):
        self.stopped.set()
        self.thread.join()
