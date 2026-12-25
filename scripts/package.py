"""Build a reproducible source distribution from an explicit project allowlist."""
from pathlib import Path
import hashlib
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
files = [root / name for name in (
    '.github/workflows/ci.yml',
    '.gitignore',
    'LICENSE',
    'README.md',
    'docs/ENGENHARIA_REVERSA.md',
    'docs/FONTES.md',
    'docs/specs/aviso-ao-sair-sem-persistencia.md',
    'docs/specs/limpar-busca-fichas.md',
    'index.html',
    'package-lock.json',
    'package.json',
    'public/licenses/DM-Sans.txt',
    'public/licenses/project.txt',
    'public/licenses/react-dom.txt',
    'public/licenses/react.txt',
    'public/licenses/scheduler.txt',
    'scripts/browser.mjs',
    'scripts/package.py',
    'src/App.tsx',
    'src/assets/DM-Sans-LICENSE.txt',
    'src/assets/dm-sans.woff2',
    'src/download.ts',
    'src/main.tsx',
    'src/persist.ts',
    'src/storage.ts',
    'src/study.ts',
    'src/style.css',
    'tests/persist.test.ts',
    'tests/study.test.ts',
    'tsconfig.json',
    'vite.config.ts',
)]
out = Path(sys.argv[1]).resolve()
if out.is_relative_to(root):
    raise SystemExit('Use output path outside the project.')
payloads = []
for path in sorted(files):
    if not path.is_file() or any(part.is_symlink() for part in [path, *path.parents] if part != root and part.is_relative_to(root)):
        raise SystemExit('Only regular files without symlinks are allowed.')
    payloads.append((path.relative_to(root).as_posix(), path.read_bytes()))
with zipfile.ZipFile(out, 'x', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for name, data in payloads:
        info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        archive.writestr(info, data, compresslevel=9)
print('ZIP', out.stat().st_size, 'bytes; SHA256', hashlib.sha256(out.read_bytes()).hexdigest())
