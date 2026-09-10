import os
import glob
import zipfile
import shutil
import tempfile

gradle_cache = os.path.expanduser(r'~\.gradle\caches\modules-2\files-2.1\com.facebook.react\react-android\0.86.3')

if not os.path.exists(gradle_cache):
    print("Gradle cache directory not found:", gradle_cache)
    exit(0)

aar_files = glob.glob(os.path.join(gradle_cache, '**', '*.aar'), recursive=True)
print(f"Found {len(aar_files)} AAR file(s):", aar_files)

for aar_path in aar_files:
    print(f"Processing: {aar_path}")
    temp_dir = tempfile.mkdtemp(prefix="aar_patch_")
    try:
        with zipfile.ZipFile(aar_path, 'r') as zip_ref:
            zip_ref.extractall(temp_dir)
        
        header_rel_path = os.path.join('prefab', 'modules', 'reactnative', 'include', 'react', 'renderer', 'core', 'graphicsConversions.h')
        header_full_path = os.path.join(temp_dir, header_rel_path)
        
        if os.path.exists(header_full_path):
            with open(header_full_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            target = 'return std::format("{}%", dimension.value);'
            replacement = 'return std::to_string(dimension.value) + "%";'
            
            if target in content:
                content = content.replace(target, replacement)
                with open(header_full_path, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(" -> Successfully patched graphicsConversions.h in AAR!")
                
                # Repack AAR
                new_aar = aar_path + ".patched"
                with zipfile.ZipFile(new_aar, 'w', zipfile.ZIP_DEFLATED) as zip_out:
                    for root, dirs, files in os.walk(temp_dir):
                        for file in files:
                            full_path = os.path.join(root, file)
                            arcname = os.path.relpath(full_path, temp_dir)
                            zip_out.write(full_path, arcname)
                
                os.replace(new_aar, aar_path)
                print(f" -> Repacked and replaced AAR: {aar_path}")
            else:
                print(" -> Header already patched or target string not found.")
        else:
            print(" -> Header file not found in AAR.")
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

print("Done patching AARs.")
