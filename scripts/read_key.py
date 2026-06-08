import os, struct, re

# Find the Local Storage directory
roaming = r'C:\Users\Administrator\AppData\Roaming'
target = None
for d in os.listdir(roaming):
    if '标' in d or 'title-hook' in d.lower():
        base = os.path.join(roaming, d, 'Local Storage', 'leveldb')
        if os.path.isdir(base):
            target = base
            break

if not target:
    print("Could not find leveldb directory")
    exit(1)

print(f"Reading from: {target}")

# Read all .ldb and .log files and search for deepseek_key
key_pattern = re.compile(rb'deepseek_key')
all_values = []

for fn in sorted(os.listdir(target)):
    fpath = os.path.join(target, fn)
    if not (fn.endswith('.ldb') or fn.endswith('.log')):
        continue
    with open(fpath, 'rb') as f:
        data = f.read()

    # Search for the key name in the file and extract nearby value
    for match in re.finditer(key_pattern, data):
        start = max(0, match.start() - 50)
        end = min(len(data), match.end() + 200)
        chunk = data[start:end]

        # Try to find a printable string that looks like an API key (sk-...)
        # The value should be right after the key in LevelDB format
        key_pos = chunk.find(b'deepseek_key')
        after = chunk[key_pos + len(b'deepseek_key'):]

        # Look for sk- pattern which is the DeepSeek API key format
        sk_match = re.search(rb'sk-[a-zA-Z0-9]{20,60}', after)
        if sk_match:
            all_values.append(sk_match.group().decode('utf-8'))

        # Also try to extract any readable string nearby
        readable = re.findall(rb'[\x20-\x7e]{20,80}', after)
        for r in readable:
            try:
                s = r.decode('ascii')
                if 'sk-' in s:
                    all_values.append(s)
            except:
                pass

if all_values:
    for v in set(all_values):
        print(f"Found API Key: {v}")
else:
    print("Could not find API key in leveldb files")
