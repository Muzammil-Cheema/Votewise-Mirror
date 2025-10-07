import os
import requests

def download_file(url: str, filename: str, folder: str = "data"):
    # Ensure folder exists
    os.makedirs(folder, exist_ok=True)
    filepath = os.path.join(folder, filename)

    # Skip if already downloaded
    if os.path.exists(filepath):
        print(f"✅ File already exists: {filepath}")
        return filepath

    # Download the file
    print(f"⬇️ Downloading {filename}...")
    with requests.get(url, stream=True) as r:
        r.raise_for_status()
        with open(filepath, "wb") as f:
            for chunk in r.iter_content(chunk_size=8192):
                f.write(chunk)

    print(f"✅ Download complete: {filepath}")
    return filepath
