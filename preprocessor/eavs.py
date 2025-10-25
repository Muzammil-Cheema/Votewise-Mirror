import os
from turtle import pd
import requests
import pandas as pd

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

def get_eavs():
    try:
        download_file(
            url="https://www.eac.gov/sites/default/files/2025-06/2024_EAVS_Codebook.xlsx",
            filename="2024_EAVS_Codebook.xlsx"
        )
        download_file(
            url="https://www.eac.gov/sites/default/files/2025-06/2024_EAVS_for_Public_Release_V1_xlsx.xlsx",
            filename="2024_EAVS.xlsx"
        )

        print("📥 Loading EAVS data...")
        df = pd.read_excel("./data/2024_EAVS.xlsx")
        df = df.replace(["Data not available", "Does not apply", "Valid skip", "PENDING"], None)
        return df
    except Exception as e:
        print(f"❌ Failed to download or load EAVS data: {e}")
        raise