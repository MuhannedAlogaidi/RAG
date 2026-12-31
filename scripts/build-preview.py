"""Bundle the Vite demo output into a standalone HTML file."""
import base64
from pathlib import Path
import re
import sys

root = Path(sys.argv[1])
html = (root / 'index.html').read_text(encoding='utf8')
js = (root / re.search(r'src="(.*?)"', html)[1]).read_text(encoding='utf8')
style = root / re.search(r'href="(.*?)"', html)[1]
css = style.read_text(encoding='utf8')
for asset in re.findall(r'url\((\./[^)]+\.png)\)', css):
    data = base64.b64encode((style.parent / asset).read_bytes()).decode()
    css = css.replace(asset, 'data:image/png;base64,' + data)
js = js.replace('</script', r'<\/script')
screens = {
    '57': ('/auth/login?returnTo=%2Fapp%2Fsettings%2Fsecurity&sample=lee','Account deletion'),
    '56': ('/auth/login?returnTo=%2Fapp%2Fprofile&sample=applicant', 'Logout'),
    '55': ('/auth/login?returnTo=%2Fapp%2Fsettings%2Fsecurity&sample=applicant', 'Session management'),
    'records': ('/records', 'Records preview'),
    'auth': ('/auth/login', 'Login preview'),
    'forms': ('/forms', 'Forms and files'),
    'transfer': ('/transfer', 'Import and export'),
    'system': ('/system/offline', 'System states'),
    'errors': ('/errors/404', 'Error pages'),
    'legal': ('/legal/cookies', 'Legal and privacy'),
    'support': ('/auth/login?returnTo=%2Fapp%2Fsupport&sample=applicant', 'Support tickets'),
    'billing': ('/auth/login?returnTo=%2Fadmin%2Fbilling&sample=reviewer', 'Billing'),
    'integrations': ('/auth/login?returnTo=%2Fadmin%2Fintegrations&sample=reviewer', 'Integrations'),
    'audit': ('/auth/login?returnTo=%2Fadmin%2Faudit&sample=reviewer', 'Audit logs'),
    'admin': ('/auth/login?returnTo=%2Fadmin%2Fusers&sample=reviewer', 'Administration'),
    'account': ('/auth/login?returnTo=%2Fapp%2Fprofile&sample=applicant', 'Account settings'),
    'workflow': ('/workflow', 'Application workflow'),
    'workspace': ('/', 'Workspace'),
}
mode = sys.argv[3] if len(sys.argv) > 3 else 'records'
if mode.isdecimal() and Path('src/demo/examples', mode + '.tsx').is_file():
    screens[mode] = ('/ui?example=' + mode, 'UI library · ' + mode)
if mode not in screens:
    raise SystemExit('Choose records, auth, forms, workflow, account, admin, audit, integrations, billing, support, legal, errors, system, transfer or workspace')
start, title = screens[mode]
init = f"if(!location.hash) location.hash='{start}';"
html = html.replace('Orbit Application Portal', f'Orbit · {title}')
html = re.sub(r'<link rel="stylesheet".*?>', lambda _: '<style>'+css+'</style>', html)
html = re.sub(r'<script type="module".*?</script>', lambda _: '<script>'+init+'</script><script type="module">'+js+'</script>', html)
notices = Path("THIRD-PARTY-NOTICES.txt").read_text(encoding="utf8")
html += "\n<!--\n" + notices.replace("--", "- -") + "\n-->\n"
Path(sys.argv[2]).write_text(html, encoding='utf8')
