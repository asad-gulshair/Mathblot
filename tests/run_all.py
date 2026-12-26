"""Build the site, then run every browser test on a laptop and a phone screen.
Needs: pip install playwright pillow && python -m playwright install chromium"""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TESTS = Path(__file__).resolve().parent
npm = 'npm.cmd' if sys.platform == 'win32' else 'npm'
subprocess.run([npm, 'run', 'build'], cwd=ROOT, check=True)

# name, then: m = phone screen, a number = island, dec = decimals
RUNS = [
    ('isl.py', []),
    ('isl.py', ['m']),
    ('isl.py', ['2']),
    ('isl.py', ['2', 'm']),
    ('isl.py', ['3']),
    ('isl.py', ['3', 'm']),
    ('lp2.py', []),
    ('lp2.py', ['m']),
    ('flow.py', []),
    ('flow.py', ['m']),
    ('check.py', []),
    ('check.py', ['m']),
    ('account.py', []),
    ('account.py', ['m']),
    ('report.py', []),
    ('report.py', ['m']),
    ('no3d.py', []),
    ('no3d.py', ['m']),
    ('start.py', []),
    ('start.py', ['m']),
    ('hero.py', []),
    ('hero.py', ['m']),
    ('skills.py', []),
    ('skills.py', ['m']),
    ('home.py', []),
    ('home.py', ['m']),
    ('content.py', []),
    ('times.py', []),
    ('times.py', ['m']),
    ('times.py', ['dec']),
    ('times.py', ['dec', 'm']),
    ('pizza.py', []),
    ('pizza.py', ['m']),
    ('fractions.py', []),
    ('fractions.py', ['m']),
    ('voyage.py', []),
    ('voyage.py', ['m']),
    ('logic.py', []),
    ('logic.py', ['m']),
    ('sync.py', []),
    ('keys.py', []),
    ('stageb.py', []),
    ('stageb.py', ['m']),
    ('mistakes.py', []),
    ('mistakes.py', ['m']),
]
failed = []
total = len(RUNS) + 3
for name in ['claims.mjs', 'mastery.mjs', 'merge.mjs']:
    r = subprocess.run(['node', str(TESTS / name)], cwd=ROOT, capture_output=True, text=True)
    print(('PASS ' if r.returncode == 0 else 'FAIL ') + name)
    if r.returncode:
        failed.append(name)
        print(r.stdout[-1500:], r.stderr[-1500:])
for name, args in RUNS:
    label = f"{name} {' '.join(a for a in args if a != 'm')} {'phone' if 'm' in args else 'laptop'}".replace('  ', ' ')
    r = subprocess.run([sys.executable, str(TESTS / name), *args], cwd=TESTS, capture_output=True, text=True, timeout=600)
    errors = [l for l in r.stdout.splitlines() if l.startswith(('ERR', 'err')) and 'net::ERR' not in l and l.strip() not in ('ERR []', 'err []')]
    ok = r.returncode == 0 and not errors and 'stuck' not in r.stdout and not any(l.startswith('FAIL ') for l in r.stdout.splitlines())
    print(('PASS ' if ok else 'FAIL ') + label)
    if not ok:
        failed.append(label)
        print(r.stdout[-1500:], r.stderr[-1500:])
print(f"\n{total - len(failed)} of {total} passed. Screenshots: tests/shots/")
sys.exit(1 if failed else 0)
