"""Build the site, then run every browser test on a laptop and a phone screen.
Needs: pip install playwright pillow && python -m playwright install chromium"""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TESTS = Path(__file__).resolve().parent
npm = 'npm.cmd' if sys.platform == 'win32' else 'npm'
subprocess.run([npm, 'run', 'build'], cwd=ROOT, check=True)

failed = []
for name, args in [('isl.py', []), ('isl.py', ['m']), ('lp2.py', []), ('lp2.py', ['m']), ('flow.py', []), ('flow.py', ['m'])]:
    label = f"{name} {'phone' if args else 'laptop'}"
    r = subprocess.run([sys.executable, str(TESTS / name), *args], cwd=TESTS, capture_output=True, text=True, timeout=600)
    errors = [l for l in r.stdout.splitlines() if l.startswith(('ERR', 'err')) and 'net::ERR' not in l and l.strip() not in ('ERR []', 'err []')]
    ok = r.returncode == 0 and not errors and 'stuck' not in r.stdout
    print(('PASS ' if ok else 'FAIL ') + label)
    if not ok:
        failed.append(label)
        print(r.stdout[-1500:], r.stderr[-1500:])
print(f"\n{6 - len(failed)} of 6 passed. Screenshots: tests/shots/")
sys.exit(1 if failed else 0)
