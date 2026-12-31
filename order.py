import sys
import threading

sys.path.insert(0, "profile/tools")
import check

start = threading.Thread.start


def start_and_let_it_finish(thread):
    download = getattr(thread._target, "__name__", "") == "work"  # fetch_release.py's worker
    start(thread)
    if download:
        thread.join(0.5)


print("usual order:", check.check_fetch_release() or "ok")
threading.Thread.start = start_and_let_it_finish
print("worker first:", check.check_fetch_release() or "ok")
