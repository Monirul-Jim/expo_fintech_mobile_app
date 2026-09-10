import os

cache_dir = os.path.expanduser(r'~\.gradle\caches')
print("Searching for graphicsConversions.h in:", cache_dir)

patched_count = 0
found_count = 0

for root, dirs, files in os.walk(cache_dir):
    for file in files:
        if file == 'graphicsConversions.h':
            filepath = os.path.join(root, file)
            found_count += 1
            try:
                with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
                    content = f.read()
                if 'std::format' in content:
                    import re
                    content = re.sub(r'std::format\(\s*"\{\}%"\s*,\s*dimension\.value\s*\)', 'std::to_string(dimension.value) + "%"', content)
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(content)
                    print(" -> Patched with regex:", filepath)
                    patched_count += 1
                else:
                    print(" -> No std::format found in:", filepath)
            except Exception as e:
                print(" -> Error patching", filepath, ":", e)

print(f"Done. Found {found_count} file(s), Patched {patched_count} file(s).")
