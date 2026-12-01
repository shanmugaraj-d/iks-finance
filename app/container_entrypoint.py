"""Prepare the mounted upload directory before starting the Linux web container."""
import os
import pwd
import sys
from pathlib import Path


def main():
    uploads = Path(os.environ["DATA_DIR"]) / "uploads"
    uploads.mkdir(parents=True, exist_ok=True)
    if os.geteuid() == 0:
        user = pwd.getpwnam("finance")
        # A provider mount can cover the directory ownership set by the image.
        os.chown(uploads, user.pw_uid, user.pw_gid)
        os.initgroups(user.pw_name, user.pw_gid)
        os.setgid(user.pw_gid)
        os.setuid(user.pw_uid)
    os.execv(sys.executable, [sys.executable, "run.py"])


if __name__ == "__main__":
    main()

