import hashlib
import io
import json
import pathlib
import re
import struct
import subprocess
import sys
import tokenize
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
PREFERRED_ORDER = ['jungle-front', 'dark-slasher', 'penetrator']
ACTION_LABELS = {
    '0': 'idle',
    '1': 'walk',
    '2': 'atk1',
    '3': 'atk2',
    '4': 'atk3',
    '5': 'dodge',
    '6': 'hit',
    '7': 'knockup',
}


def read_sprite_version():
    text = (ROOT / 'src' / 'ui' / 'spriteRenderer.js').read_text(encoding='utf8')
    match = re.search(r"const SPRITE_VERSION = '([^']+)'", text)
    if not match:
        raise ValueError('Missing SPRITE_VERSION in src/ui/spriteRenderer.js')
    return match.group(1)


def discover_active_heroes():
    heroes_dir = ROOT / 'heroes'
    slugs = []
    for child in sorted(heroes_dir.iterdir()):
        if not child.is_dir():
            continue
        if child.name.startswith('_') or child.name.startswith('.'):
            continue
        if (child / 'hero.js').is_file():
            slugs.append(child.name)

    def sort_key(slug):
        if slug in PREFERRED_ORDER:
            return (0, PREFERRED_ORDER.index(slug), slug)
        return (1, 0, slug)

    return sorted(slugs, key=sort_key)


def discover_draft_heroes():
    drafts_dir = ROOT / 'heroes' / '_drafts'
    if not drafts_dir.is_dir():
        return []
    slugs = []
    for child in sorted(drafts_dir.iterdir()):
        if child.is_dir() and not child.name.startswith('.') and (child / 'hero.js').is_file():
            slugs.append(child.name)
    return sorted(slugs)


def evaluate_js_data(hero_files, include_passives):
    script_parts = [
        'const fs = require("fs");',
        'const vm = require("vm");',
        'const ctx = { console };',
        'vm.createContext(ctx);',
        'const files = JSON.parse(process.argv[1]);',
        'for (const f of files) vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f });',
    ]
    if include_passives:
        script_parts.append(
            'vm.runInContext("JSON.stringify({ heroes: HERO_LIST, passives: passiveSkills })", ctx)'
        )
    else:
        script_parts.append(
            'vm.runInContext("JSON.stringify({ heroes: HERO_LIST })", ctx)'
        )
    node_code = '\n'.join(script_parts[:-1]) + '\nprocess.stdout.write(' + script_parts[-1] + ');'
    res = subprocess.run(
        ['node', '-e', node_code, json.dumps([str(f) for f in hero_files])],
        capture_output=True,
        text=True,
        check=True,
        timeout=30,
    )
    return json.loads(res.stdout)


def image_size(path):
    path = pathlib.Path(str(path).split('?', 1)[0])
    if not path.is_file():
        return None
    if path.suffix == '.svg':
        try:
            root = ET.parse(path).getroot()
            if root.tag != '{http://www.w3.org/2000/svg}svg':
                return None
            _, _, w, h = map(float, root.attrib['viewBox'].split())
            return (w, h) if w > 0 and h > 0 else None
        except (ET.ParseError, KeyError, ValueError):
            return None
    with path.open('rb') as stream:
        data = stream.read(32)
    if len(data) >= 30 and data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        if data[12:16] == b'VP8X':
            return tuple(1 + int.from_bytes(data[i:i+3], 'little') for i in (24, 27))
        if data[12:16] == b'VP8L' and data[20] == 47:
            bits = int.from_bytes(data[21:25], 'little')
            return (bits & 16383) + 1, ((bits >> 14) & 16383) + 1
        if data[12:16] == b'VP8 ' and data[23:26] == b'\x9d\x01\x2a':
            return tuple(v & 16383 for v in struct.unpack('<HH', data[26:30]))
    if len(data) < 24 or data[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return struct.unpack('>II', data[16:24])


def fmt_num(value):
    if isinstance(value, float):
        text = f'{value:.2f}'.rstrip('0').rstrip('.')
        return text.replace('.', ',')
    return str(value)


def fmt_pct(value):
    return fmt_num(round(float(value or 0) * 100, 2)) + '%'


def skill_range_text(skill):
    if 'projectileRange' in skill:
        return f"≈ {fmt_num(skill['projectileRange'])} đv"
    if 'dashRange' in skill:
        return f"{fmt_num(skill['dashRange'])} đv (lao)"
    if 'range' in skill:
        return f"{fmt_num(skill['range'] * 1.78)} đv"
    return '—'


def build_roster_markdown(active_slugs, active_data, draft_slugs, draft_data):
    heroes = active_data['heroes']
    passives = active_data['passives']
    slug_by_id = {}
    for slug in active_slugs:
        single = evaluate_js_data([ROOT / 'src' / 'heroes' / 'registry.js', ROOT / 'heroes' / slug / 'hero.js'], False)
        if single['heroes']:
            slug_by_id[single['heroes'][0]['id']] = slug

    draft_slug_by_id = {}
    for slug in draft_slugs:
        single = evaluate_js_data([ROOT / 'src' / 'heroes' / 'registry.js', ROOT / 'heroes' / '_drafts' / slug / 'hero.js'], False)
        if single['heroes']:
            draft_slug_by_id[single['heroes'][0]['id']] = slug

    lines = [
        '# BonkLand · Bảng tổng hợp nhân vật & nâng cấp (ROSTER)',
        '',
        'Tệp này được sinh tự động bởi `python3 tools/sync_repo.py`. Không sửa tay trực tiếp; chỉnh trong `src/heroes/registry.js`, `heroes/<slug>/hero.js` hoặc `src/passives/definitions.js` rồi chạy lại script.',
        '',
        '## 1. Nhân vật đang hoạt động',
        '',
        '| Nhân vật | ID / Class | HP gốc | HP/cấp | Dame/cấp | Thể lực | Tốc chạy | Đòn thường (dame) | Tầm đánh thường | Hồ sơ |',
        '| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |',
    ]

    form_names = {'bear': 'Hóa Gấu', 'wolf': 'Hóa Sói'}
    roster_entries = []
    for h in heroes:
        slug = slug_by_id.get(h['id'], h['id'])
        roster_entries.append((h['name'], h, slug))
        for fk, form in (h.get('forms') or {}).items():
            fname = f"{h['name']} · {form_names.get(fk, fk.title())}"
            roster_entries.append((fname, form, slug))

    for display_name, h, slug in roster_entries:
        basic = h.get('basic')
        if basic:
            dmgs = ' / '.join(fmt_num(m.get('damage', 0)) for m in basic)
            if all('projectileRange' in m for m in basic):
                rng = f"≈ {fmt_num(basic[0]['projectileRange'])} đv"
            else:
                vals = [m['range'] * 1.78 for m in basic if 'range' in m]
                rng = f"{fmt_num(min(vals))}–{fmt_num(max(vals))} đv" if vals else '—'
        else:
            dmgs = '18 / 22 / 30 (att mặc định)'
            rng = '81,88–89 đv'
        lines.append(
            f"| **{display_name}** | `{h['id']}` · {h['label']} | {h['hp']} | +{fmt_pct(h.get('hpPerLevel', 0))} | +{fmt_pct(h.get('dmgPerLevel', 0))} | {h['stamina']} | {h['speed']} đv/s | {dmgs} | {rng} | [hero.js](../heroes/{slug}/hero.js) · [spec.md](../heroes/{slug}/spec.md) |"
        )

    lines.extend([
        '',
        '### Bảng HP & sát thương đòn thường theo mốc cấp (3 / 6 / 9 / 12 / 15)',
        '',
        '| Nhân vật | Cấp 3 (HP · Dame) | Cấp 6 (HP · Dame) | Cấp 9 (HP · Dame) | Cấp 12 (HP · Dame) | Cấp 15 (HP · Dame) |',
        '| --- | --- | --- | --- | --- | --- |',
    ])

    for display_name, h, _ in roster_entries:
        base_dmgs = [m.get('damage', 0) for m in h['basic']] if h.get('basic') else [18, 22, 30]
        hp_rate = h.get('hpPerLevel', 0)
        dmg_rate = h.get('dmgPerLevel', 0)
        cells = []
        for lvl in (3, 6, 9, 12, 15):
            hp_val = int(h['hp'] * (1 + hp_rate * (lvl - 1)) + 0.5)
            d_vals = '/'.join(str(int(d * (1 + dmg_rate * (lvl - 1)) + 0.5)) for d in base_dmgs)
            cells.append(f'{hp_val} HP · {d_vals}')
        lines.append(f"| **{display_name}** | " + ' | '.join(cells) + ' |')

    lines.extend(['', '## 2. Chi tiết kỹ năng & kho sprite theo nhân vật', ''])

    for h in heroes:
        slug = slug_by_id.get(h['id'], h['id'])
        lines.extend([
            f"### {h['name']} (`{h['id']}` · {h['label']})",
            '',
            f"- Thư mục: [`heroes/{slug}/`](../heroes/{slug}/) · Đặc tả: [spec.md](../heroes/{slug}/spec.md)",
            '',
            '| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |',
            '| --- | --- | ---: | --- | --- |',
        ])
        for idx, sk in enumerate(h.get('skills', []), 1):
            lines.append(
                f"| `{'QE'[idx - 1]}` | **{sk['name']}** | {fmt_num(sk.get('cooldown', 0))}s | {skill_range_text(sk)} | {sk.get('hint', '')} |"
            )
        lines.append('')
        for fk, form in (h.get('forms') or {}).items():
            fname = form_names.get(fk, fk.title())
            lines.extend([
                f"#### Dạng {fname} (`{form['id']}` · {form['label']})",
                '',
                '| Phím | Kỹ năng | Hồi chiêu | Tầm cơ bản | Mô tả |',
                '| --- | --- | ---: | --- | --- |',
            ])
            for idx, sk in enumerate(form.get('skills', []), 1):
                cd_txt = 'Nội tại' if sk.get('passiveSlot') else f"{fmt_num(sk.get('cooldown', 0))}s"
                lines.append(
                    f"| `{'QE'[idx - 1]}` | **{sk['name']}** | {cd_txt} | {skill_range_text(sk)} | {sk.get('hint', '')} |"
                )
            lines.append('')
        sprites = h.get('sprites')
        if sprites:
            lines.append('**Tài sản sprite:**')
            lines.append('')
            lines.append('| Slot | Tệp | Kích thước |')
            lines.append('| --- | --- | --- |')
            base_rel = sprites.get('base')
            if base_rel:
                dim = image_size(ROOT / base_rel)
                dim_txt = f'{dim[0]}×{dim[1]}' if dim else 'MISSING'
                lines.append(f"| `base` (3×3) | [`{base_rel}`](../{base_rel}) | {dim_txt} |")
            actions_raw = sprites.get('actions') or {}
            action_pairs = [(str(i), rel) for i, rel in enumerate(actions_raw)] if isinstance(actions_raw, list) else sorted(actions_raw.items(), key=lambda x: int(x[0]))
            for act_key, rel in action_pairs:
                dim = image_size(ROOT / rel)
                dim_txt = f'{dim[0]}×{dim[1]}' if dim else 'MISSING'
                label = ACTION_LABELS.get(str(act_key), str(act_key))
                lines.append(f"| `{act_key}` ({label}) | [`{rel}`](../{rel}) | {dim_txt} |")
            lines.append('')
        else:
            lines.extend(['**Tài sản sprite:** `heroes/jungle-front/combo/`.', ''])

    lines.extend([
        '## 3. Danh sách nâng cấp bị động',
        '',
        '| ID | Tên | Nhóm | Class | Cấp tối thiểu | Hiệu ứng |',
        '| --- | --- | --- | --- | ---: | --- |',
    ])
    for ps in passives:
        hc = ps.get('heroClass') or 'Chung'
        lv = str(ps.get('minLevel')) if ps.get('minLevel') else '3+'
        lines.append(
            f"| `{ps['id']}` | **{ps['name']}** | {ps.get('tag', '')} | `{hc}` | {lv} | {ps.get('desc', '')} |"
        )

    lines.extend([
        '',
        '## 4. Nhân vật nháp (`heroes/_drafts/`)',
        '',
    ])
    if not draft_data['heroes']:
        lines.append('Chưa có nhân vật nháp.')
    else:
        lines.extend([
            '| Nhân vật | ID / Class | Có sẵn | Còn thiếu (theo khai báo) | Tài liệu |',
            '| --- | --- | --- | --- | --- |',
        ])
        for h in draft_data['heroes']:
            slug = draft_slug_by_id.get(h['id'], h['id'])
            draft_dir = ROOT / 'heroes' / '_drafts' / slug
            expected = []
            def collect_sprites(sp):
                if not sp:
                    return
                if sp.get('base'):
                    expected.append(pathlib.PurePosixPath(sp['base']).name)
                act_map = sp.get('actions') or {}
                for rel in (act_map if isinstance(act_map, list) else act_map.values()):
                    expected.append(pathlib.PurePosixPath(rel).name)
            collect_sprites(h.get('sprites'))
            for form in (h.get('forms') or {}).values():
                collect_sprites(form.get('sprites'))
            for sk in h.get('skills', []):
                if sk.get('icon'):
                    expected.append(pathlib.PurePosixPath(sk['icon']).name)
            for form in (h.get('forms') or {}).values():
                for sk in form.get('skills', []):
                    if sk.get('icon'):
                        expected.append(pathlib.PurePosixPath(sk['icon']).name)
            for ps in h.get('passives', []):
                if ps.get('icon'):
                    expected.append(pathlib.PurePosixPath(ps['icon']).name)
            unique_expected = list(dict.fromkeys(expected))
            have = [f for f in unique_expected if (draft_dir / f).is_file()]
            missing = [f for f in unique_expected if not (draft_dir / f).is_file()]
            have_txt = ', '.join(f'`{x}`' for x in have) if have else '—'
            miss_txt = f"{len(missing)} tệp (vd {', '.join(f'`{x}`' for x in missing[:4])}{'…' if len(missing) > 4 else ''})" if missing else 'Đủ'
            lines.append(
                f"| **{h['name']}** | `{h['id']}` · {h['label']} | {have_txt} | {miss_txt} | [hero.js](../heroes/_drafts/{slug}/hero.js) · [spec.md](../heroes/_drafts/{slug}/spec.md) |"
            )

    lines.append('')
    return '\n'.join(lines)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def stamp_scripts(html, folder):
    def stamp(match):
        path = folder / match[2]
        return match[1] + match[2] + '?v=' + digest(path) + '"'
    return re.sub(r'(<script[^>]*? src=")([^"?]+[.]js)(?:[?][^"]*)?"', stamp, html)


def build_hero_script_tags(active_slugs):
    return '\n'.join(
        f'<script data-hero-entry="{slug}" src="heroes/{slug}/hero.js"></script>'
        for slug in active_slugs
    )


def sync_index_html(active_slugs):
    index_path = ROOT / 'index.html'
    html = index_path.read_text(encoding='utf8')
    tags = build_hero_script_tags(active_slugs)
    pattern = re.compile(r'(?:<script data-hero-entry="[^"]+" src="[^"]+"></script>\s*)+')
    if not pattern.search(html):
        raise ValueError('Could not locate data-hero-entry script block in index.html')
    updated = pattern.sub(tags + '\n', html, count=1)
    index_path.write_text(stamp_scripts(updated, ROOT), encoding='utf8')


def check_index_html(active_slugs):
    html = (ROOT / 'index.html').read_text(encoding='utf8')
    expected = [
        (slug, f"heroes/{slug}/hero.js?v={digest(ROOT / 'heroes' / slug / 'hero.js')}")
        for slug in active_slugs
    ]
    actual = re.findall(r'<script data-hero-entry="([^"]+)" src="([^"]+)"></script>', html)
    if actual != expected:
        return [f'index.html hero script mismatch: actual={actual} expected={expected}']
    if stamp_scripts(html, ROOT) != html:
        return ['index.html script versions are stale']
    return []


def check_js_syntax():
    errors = []
    js_files = sorted(
        list((ROOT / 'src').rglob('*.js')) + list((ROOT / 'heroes').rglob('*.js'))
    )
    js_files.extend(sorted((ROOT / 'assets').rglob('*.js')))
    js_files.append(ROOT / 'tools' / 'hero-sheets.js')
    for f in js_files:
        proc = subprocess.run(['node', '--check', str(f)], capture_output=True, text=True)
        if proc.returncode != 0:
            errors.append(f'Syntax error in {f.relative_to(ROOT)}: {proc.stderr.strip()}')

    for html_name in ['index.html', 'tools/hero-studio.html']:
        html = (ROOT / html_name).read_text(encoding='utf8')
        for idx, (attrs, body) in enumerate(re.findall(r'<script([^>]*)>(.*?)</script>', html, re.S), 1):
            if re.search(r'\bsrc=', attrs):
                continue
            proc = subprocess.run(['node', '--check'], input=body, capture_output=True, text=True)
            if proc.returncode != 0:
                errors.append(f'Inline script #{idx} syntax error in {html_name}: {proc.stderr.strip()}')
    return errors, len(js_files)


def valid_sheet(hero_id, action, dim):
    if not dim or min(dim) <= 0:
        return False
    if hero_id == 'windwalker':
        width = 160 if int(action) in (2, 3, 4, 8) else 128
        cols = (1, 12, 15, 14, 26, 10, 10, 10, 7)
        return 0 <= int(action) < len(cols) and dim == (width * cols[int(action)], 1024)
    if hero_id == 'jackpot':
        return dim == (128 * (24,24,32,32,46,18,14,32)[int(action)],1024)
    layouts = {'pirate': (128, 24, 24), 'swordsman': (192, 12, 12), 'ninja': (160, 1, 24)}
    if hero_id in layouts and int(action) in (0, 1):
        size, idle, walk = layouts[hero_id]
        return dim == (size * (walk if int(action) else idle), size * 8)
    return dim[0] == dim[1] and dim[0] % 8 == 0


def all_forms(data):
    for hero in data['heroes']:
        yield hero
        yield from hero.get('forms', {}).values()


def studio_catalog(data):
    entries = {}
    for h in all_forms(data):
        key = h['id']
        sprites = h.get('sprites', {})
        slots = {}
        if sprites.get('base'):
            slots['base'] = dict(path=sprites['base'], cols=3, rows=3, feet=sprites['footOffsets'])
        actions = sprites.get('actions', {})
        for i, path in (enumerate(actions) if isinstance(actions, list) else actions.items()):
            if not path:
                continue
            size = image_size(ROOT / path)
            if not valid_sheet(key, i, size):
                raise ValueError(f'Invalid sheet for {key}[{i}]: {path}')
            cell = size[1] // 8
            foot = 113 / 128
            if key in ('pirate','jackpot'):
                foot = 100 / 128
            elif key == 'swordsman':
                foot = 134 / 192
            elif key == 'ninja':
                foot = (126.5 if int(i) else 136) / 160
            elif key == 'windwalker':
                cell = 160 if int(i) in (2, 3, 4, 8) else 128
                foot = (109.5 if cell == 160 else 107) / 128
            slots[str(i)] = dict(path=path, cols=size[0] // cell, rows=8, foot=foot)
        if key == 'frontliner':
            for i, name in enumerate(['Idle','Walk','attack1','attack2','attack3','Dash','Hit','Air','E']):
                src = f'heroes/jungle-front/combo/{name}.webp'
                slots[str(i)] = dict(path=src, cols=[24,24,10,13,11,8,8,8,4][i], rows=4 if i==8 else 8, foot=145/160 if i<2 else 158/192)
        for slot in slots.values():
            src = slot['path']
            slot['w'], slot['h'] = (800, 800) if src.endswith('.js') else image_size(ROOT / src)
            version = digest(ROOT / src.split('?',1)[0])
            slot['path'] = src + ('&' if '?' in src else '?') + 'v=' + version
        name = h.get('name') or {'bear':'Druid · Gấu', 'wolf':'Druid · Sói'}.get(key, key)
        entries[key] = dict(name=name, reverse=key in ('pirate','ninja','windwalker','jackpot'), slots=slots)
    rows = [json.dumps(key)+':'+json.dumps(value, ensure_ascii=False, separators=(',', ':')) for key, value in entries.items()]
    return 'const studioSheets={\n' + ',\n'.join(rows) + '\n}\n'


def check_active_images(active_data):
    errors = []
    checked = 0
    for h in all_forms(active_data):
        sp = h.get('sprites')
        if sp:
            base_rel = sp.get('base')
            if base_rel:
                checked += 1
                path = ROOT / base_rel.split('?', 1)[0]
                if not path.is_file():
                    errors.append(f'Missing base sprite: {base_rel}')
                else:
                    dim = image_size(path)
                    if not dim or dim[0] != dim[1] or dim[0] % 3 != 0:
                        errors.append(f'Invalid base sprite dimensions for {base_rel}: {dim}')
                    else:
                        offsets = sp.get('footOffsets') or []
                        if len(offsets) != 3 or not all(len(row) == 3 and all(0 <= v <= dim[1] / 3 for v in row) for row in offsets):
                            errors.append(f'Invalid foot offsets: {base_rel}')
            act_map = sp.get('actions') or {}
            act_iter = enumerate(act_map) if isinstance(act_map, list) else act_map.items()
            for act_key, rel in act_iter:
                if not rel:
                    continue
                checked += 1
                path = ROOT / rel.split('?', 1)[0]
                if not path.is_file():
                    errors.append(f'Missing action[{act_key}] sprite: {rel}')
                else:
                    dim = image_size(path)
                    if not valid_sheet(h['id'], act_key, dim):
                        errors.append(f'Invalid action[{act_key}] sprite dimensions for {rel}: {dim}')
        for sk in h.get('skills', []):
            icon_rel = sk.get('icon')
            if icon_rel:
                checked += 1
                path = ROOT / icon_rel.split('?', 1)[0]
                if not path.is_file():
                    errors.append(f'Missing skill icon: {icon_rel}')
                else:
                    dim = image_size(path)
                    if not dim or dim[0] != dim[1]:
                        errors.append(f'Invalid skill icon dimensions for {icon_rel}: {dim}')
        for ps in h.get('passives', []):
            icon_rel = ps.get('icon')
            if icon_rel:
                checked += 1
                path = ROOT / icon_rel.split('?', 1)[0]
                if not path.is_file():
                    errors.append(f'Missing passive icon: {icon_rel}')
                else:
                    dim = image_size(path)
                    if not dim or dim[0] != dim[1]:
                        errors.append(f'Invalid passive icon dimensions for {icon_rel}: {dim}')
    for passive in active_data.get('passives', []):
        icon = passive.get('icon')
        if icon:
            checked += 1
            dim = image_size(ROOT / icon)
            if not dim or dim[0] != dim[1]:
                errors.append(f'Invalid passive icon: {icon}')
    return errors, checked


def check_zero_comments():
    errors = []
    js_files = sorted(
        list((ROOT / 'src').rglob('*.js')) + list((ROOT / 'heroes').rglob('*.js'))
    )
    for f in js_files:
        if f.as_posix().endswith('src/engine/assets.js'):
            continue
        for i, line in enumerate(f.read_text(encoding='utf8').splitlines(), 1):
            if '//' in line or '/*' in line or '*/' in line:
                errors.append(f'Comment token in {f.relative_to(ROOT)}:{i}')

    for html_name in ['index.html', 'tools/hero-studio.html']:
        html_path = ROOT / html_name
        for i, line in enumerate(html_path.read_text(encoding='utf8').splitlines(), 1):
            if '<!--' in line or '/*' in line or '*/' in line or '//' in line:
                errors.append(f'Comment token in {html_name}:{i}')

    css_files = sorted((ROOT / 'styles').glob('*.css'))
    for f in css_files:
        for i, line in enumerate(f.read_text(encoding='utf8').splitlines(), 1):
            if '/*' in line or '*/' in line:
                errors.append(f'Comment token in {f.relative_to(ROOT)}:{i}')

    py_file = ROOT / 'tools' / 'sync_repo.py'
    src_bytes = py_file.read_bytes()
    for tok in tokenize.tokenize(io.BytesIO(src_bytes).readline):
        if tok.type == tokenize.COMMENT:
            errors.append(f'Comment token in tools/sync_repo.py:{tok.start[0]}')

    return errors


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'sync'
    if mode not in ('sync', 'check'):
        print('Usage: python3 tools/sync_repo.py [sync|check]')
        sys.exit(2)

    version = read_sprite_version()
    active_slugs = discover_active_heroes()
    draft_slugs = discover_draft_heroes()

    active_files = [ROOT / 'src' / 'heroes' / 'registry.js']
    active_files.extend(ROOT / 'heroes' / s / 'hero.js' for s in active_slugs)
    active_files.append(ROOT / 'src' / 'passives' / 'definitions.js')
    active_data = evaluate_js_data(active_files, True)

    draft_files = [ROOT / 'src' / 'heroes' / 'registry.js']
    draft_files.extend(ROOT / 'heroes' / '_drafts' / s / 'hero.js' for s in draft_slugs)
    draft_data = evaluate_js_data(draft_files, False) if draft_slugs else {'heroes': []}

    roster_md = build_roster_markdown(active_slugs, active_data, draft_slugs, draft_data)
    roster_path = ROOT / 'design_docs' / 'ROSTER.md'

    img_err, img_count = check_active_images(active_data)
    if img_err:
        print('\n'.join(img_err))
        sys.exit(1)

    catalog = studio_catalog(active_data)
    catalog_path = ROOT / 'tools' / 'hero-sheets.js'
    studio = ROOT / 'tools' / 'hero-studio.html'
    if mode == 'sync':
        catalog_path.write_text(catalog, encoding='utf8')
        studio.write_text(stamp_scripts(studio.read_text(encoding='utf8'), studio.parent), encoding='utf8')
        sync_index_html(active_slugs)
        roster_path.write_text(roster_md, encoding='utf8')
        print(f'SYNCED index.html, tools/hero-sheets.js, tools/hero-studio.html, design_docs/ROSTER.md ({len(active_slugs)} heroes, sprite version {version})')

    errors = []
    errors.extend(check_index_html(active_slugs))

    if not roster_path.is_file() or roster_path.read_text(encoding='utf8') != roster_md:
        errors.append('design_docs/ROSTER.md is out of date (run python3 tools/sync_repo.py)')

    syn_err, js_count = check_js_syntax()
    errors.extend(syn_err)

    if not catalog_path.exists() or catalog_path.read_text(encoding='utf8') != catalog:
        errors.append('Hero Studio catalog is out of date')
    html = studio.read_text(encoding='utf8')
    if stamp_scripts(html, studio.parent) != html:
        errors.append('Hero Studio script version is stale')

    cmt_err = check_zero_comments()
    errors.extend(cmt_err)

    if errors:
        print('FAIL sync_repo check:')
        for err in errors:
            print(' -', err)
        sys.exit(1)

    print(
        f'PASS sync_repo check: {len(active_slugs)} active heroes, {len(draft_slugs)} draft heroes, '
        f'{sum(1 for _ in all_forms(active_data))} forms, {js_count} JS files, {img_count} image references, 0 comments'
    )


if __name__ == '__main__':
    main()
