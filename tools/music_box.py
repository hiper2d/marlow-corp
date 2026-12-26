"""Renders the music box: python3 tools/music_box.py (standard library, and ffmpeg for the mp3).

Reads client/src/music/tune.json, writes client/src/music/box.mp3. The tune slows down, stops one note
before the end, and somebody winds it up again. Then the file loops.
--tune morning reads morning.json and writes morning.mp3 instead.
--without E6,B5 leaves notes out, to hear what a hole sounds like."""
import argparse, array, json, math, os, random, subprocess, tempfile, wave

RATE = 32000
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'client', 'src', 'music')
STEPS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
random.seed(1911)  # the same file every time

args = argparse.ArgumentParser()
args.add_argument('--without', default='')
args.add_argument('--tune', default='')
args.add_argument('--out')
args = args.parse_args()
args.out = args.out or os.path.join(HERE, (args.tune or 'box') + '.mp3')
missing = set(filter(None, args.without.split(',')))
tune = json.load(open(os.path.join(HERE, (args.tune or 'tune') + '.json')))

tines = {}
def tine(note):
    """One steel tooth: a clear tone, two short metallic ones above it, a small click. Slightly out of tune."""
    if note not in tines:
        pitch = 440 * 2 ** ((STEPS[note[0]] + 12 * int(note[1]) - 57 + tune.get('transpose', 0) + random.uniform(-.07, .07)) / 12)
        ring = .9 * (880 / pitch) ** .5
        out = []
        for i in range(int(RATE * ring * 4)):
            t = i / RATE
            w = 2 * math.pi * pitch * t
            s = math.sin(w) * math.exp(-t / ring) + .22 * math.sin(2.003 * w) * math.exp(-t / ring * 2.5)
            if t < .4:
                s += .16 * math.sin(5.4 * w) * math.exp(-t / .05)
                if t < .02: s += random.uniform(-.12, .12) * (1 - t / .02)
            out.append(s * min(1, t / .002))
        tines[note] = out
    return tines[note]

events, now = [], .3
bars = tune['bars']
for n, (melody, below) in enumerate(bars):
    def pace(beat):
        done = max(0, (n + beat / 3 - tune['slowFrom']) / (len(bars) - tune['slowFrom']))
        return tune['beat'] * (1 + (tune['slowTo'] - 1) * done ** 2)
    starts = [now]
    for beat in range(3): starts.append(starts[-1] + pace(beat))
    at = lambda b: starts[int(b)] + (b % 1) * (starts[int(b) + 1] - starts[int(b)])
    events += [(at(float(b)), note, .8) for note, b in (m.split('@') for m in melody.split())]
    events += [(at(b), note, .34 if b else .45) for b, note in enumerate(below.split())]
    now = starts[-1]
end = max(t for t, _, _ in events) + 5     # it stops, and nobody does anything for a while
clicks, t = [], end
for turn in range(4):                       # four turns of the key, a breath between them
    for tooth in range(6): clicks.append(t); t += random.uniform(.05, .065)
    t += random.uniform(.32, .42)
total = int((t + .8) * RATE)

dry = [0.0] * total
for start, note, loud in events:
    if note in missing: continue
    i = int((start + random.uniform(0, .012)) * RATE)
    loud *= random.uniform(.9, 1)
    for k, s in enumerate(tine(note)[:total - i]): dry[i + k] += s * loud
for start in clicks:
    i, pitch = int(start * RATE), random.uniform(1500, 1900)
    for k in range(int(.03 * RATE)):
        q = k / RATE
        dry[i + k] += (.3 * math.sin(2 * math.pi * pitch * q) + random.uniform(-.25, .25)) * math.exp(-q / .005)

# A small wooden room: four echoes that feed themselves.
wet = [0.0] * total
for ms, back in ((29.7, .74), (37.1, .71), (41.1, .69), (43.7, .67)):
    d = int(ms * RATE / 1000)
    line = [0.0] * total
    for i in range(total): line[i] = dry[i] + (back * line[i - d] if i >= d else 0)
    for i in range(total): wet[i] += line[i] * .06
mix = [a + b for a, b in zip(dry, wet)]
gain = 32767 * .4 / max(map(abs, mix))      # quiet in the file, because phones ignore a page's volume

with tempfile.TemporaryDirectory() as tmp:
    raw = os.path.join(tmp, 'box.wav')
    with wave.open(raw, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE)
        f.writeframes(array.array('h', (int(s * gain) for s in mix)).tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-b:a', '56k', '-map_metadata', '-1', args.out], check=True)
print(f'{total / RATE:.0f} seconds, {os.path.getsize(args.out) // 1024} KB, {len(events)} notes, stops at {end - 5:.0f}s')
