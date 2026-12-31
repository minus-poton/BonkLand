import hashlib
import json
from pathlib import Path
import subprocess
import sys
import wave
from collections import Counter
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from sync_repo import image_size


def validate(path, transparent):
    ext = path.suffix
    if ext in ('.webp', '.png'):
        with Image.open(path) as im:
            im.load()
            if im.size != image_size(path) or im.format.lower() != ext[1:]:
                raise ValueError('header/format mismatch')
            if 'A' in im.getbands() and not im.getchannel('A').getbbox():
                if 'bosses' in path.parts and path.parent.name == 'death' and path == max(path.parent.glob('*.png')):
                    transparent.append(path.relative_to(ROOT).as_posix())
                else:
                    raise ValueError('fully transparent')
    elif ext == '.svg':
        if not image_size(path):
            raise ValueError('invalid viewBox')
    elif ext == '.wav':
        with wave.open(str(path)) as reader:
            frames = reader.getnframes()
            if not frames or len(reader.readframes(frames)) != frames * reader.getnchannels() * reader.getsampwidth():
                raise ValueError('incomplete audio')
    else:
        subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(path),'-f','null','-'],check=True)


def main():
    paths = [p for base in ('assets','heroes') for p in (ROOT / base).rglob('*')
             if p.suffix in ('.png','.webp','.svg','.wav','.mp3','.ogg')]
    errors = []
    transparent = []
    inventory = {}
    for path in sorted(paths):
        name = path.relative_to(ROOT).as_posix()
        try:
            validate(path, transparent)
            inventory[name] = hashlib.sha256(path.read_bytes()).hexdigest()
        except Exception as exc:
            errors.append([name,str(exc)])
    required = {
        'assets/announcer': 'double-kill triple-kill rampage',
        'assets/arena/bosses/sfx': 'charge gallop mushroom-hit-1 mushroom-hit-2 mushroom-hit-3 ram snort wall',
        'assets/arena/fruit-tree/sfx': 'hit-1 hit-2 break land heal',
        'assets/arena/items/sfx': 'banana-peel-active banana-peel-hit banana-peel-land giant-mushroom-active giant-mushroom-end magnet-active magnet-pull morph-charm-active morph-charm-end pickup shield-active shield-end shield-hit sword-active sword-hit',
        'heroes/lancer': 'atk1 atk2 atk3 cast contact dash q',
        'heroes/ninja': 'Air Dash E-dash E-shadow E Hit Q1 Q2 Q3',
        'heroes/pirate': 'E Q hook1 hook2 hook3',
        'heroes/swordsman': 'contact-1 contact-2 contact-3 e-catch e-mark e-return e-rush e-stab e-throw q-cut q-dash q-ready slash-1 slash-2 slash-3 wave',
        'heroes/windwalker': 'A1 A2 A3 E Q hit0 hit1 hit2 hit3 hit4 hit5',
    }
    required_paths = [f'{base}/{name}.wav' for base,names in required.items() for name in names.split()]
    required_paths.append('assets/arena/encounters.wav')
    required_paths += [f'assets/music/{scene}.{ext}' for scene in ('bouncewood','campfire-courtyard','ember-hop') for ext in ('ogg','mp3')]
    required_paths += [f'assets/ready/champ{i}.webp' for i in range(1,9)]
    required_paths += [f'assets/ready/pics{i}.webp' for i in (2,3,4,6,7,8)]
    required_paths += [f'assets/arena/{name}.png' for name in 'chicken wine spike bomb crown magnet shield banana-peel giant-mushroom sword morph-charm'.split()]
    for path in required_paths:
        if path not in inventory:
            errors.append([path,'missing or unreadable'])
    if len(sys.argv) > 1:
        with Path(sys.argv[1]).open('x', encoding='utf8') as out:
            json.dump(inventory,out,indent=2,ensure_ascii=False)
    print(json.dumps(dict(test='media',files=Counter(p.suffix for p in paths),transparentFinalFrames=transparent,errors=errors),ensure_ascii=False))
    return int(bool(errors) or not paths)


if __name__ == '__main__':
    sys.exit(main())
