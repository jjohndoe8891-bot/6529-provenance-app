import pathlib
import shutil
import subprocess
import sys
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    release = pathlib.Path(tmp) / "my-release"
    (release / "records").mkdir(parents=True)
    shutil.copy("profile/examples/invalid/float.json", release / "records")
    for folder in (release / "records", release):
        run = subprocess.run([sys.executable, "profile/tools/check.py", str(folder)],
                             capture_output=True, text=True, encoding="utf-8")
        lines = (run.stdout + run.stderr).splitlines()
        read = any("float.json" in line and "my-release" in line for line in lines)
        print(f"{folder.name}: exit {run.returncode}, record read: {read}")
        print(f"  last line: {lines[-1].strip().replace(str(folder), folder.name)}")
