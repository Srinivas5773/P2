import os
import zipfile

source_dir = r"c:\Users\91934\OneDrive\Desktop\falling_math_game"
output_zip = r"c:\Users\91934\OneDrive\Desktop\P2-TrainPlex-100.zip"

print(f"Packaging {source_dir} into {output_zip} (including hidden .git folder)...")

count = 0
with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(source_dir):
        for file in files:
            file_path = os.path.join(root, file)
            arcname = os.path.relpath(file_path, source_dir)
            zipf.write(file_path, arcname)
            count += 1

size_mb = os.path.getsize(output_zip) / (1024 * 1024)
print(f"Successfully archived {count} files! Final zip size: {size_mb:.2f} MB")
