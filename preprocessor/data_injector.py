import os
import requests
from logger import log

def download_file(url: str, path: str, folder: str = "data"):
    # Check if filename_or_filepath is an absolute path or just a filename
    if os.path.isabs(path):
        filepath = path
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
    else:
        # Ensure folder exists
        os.makedirs(folder, exist_ok=True)
        filepath = os.path.join(folder, path)

    # Skip if already downloaded
    if os.path.exists(filepath):
        log('>', f"File already exists: {filepath}")
        return filepath

    # Download the file
    log('>', f"Downloading {os.path.basename(filepath)}...")
    with requests.get(url, stream=True) as r:
        r.raise_for_status()
        with open(filepath, "wb") as f:
            for chunk in r.iter_content(chunk_size=8192):
                f.write(chunk)

    log('+', f"Download complete: {filepath}")
    return filepath

class DataInjector:
    """
    Dependency injection container for managing expensive resources.
    Provides lazy loading and caching for database connections and data files.
    """

    def __init__(self):
        self._conn = None
        self._dataframes = {}  # Cache EAVS data by year
        self._extras = {}      # Cache non-EAVS external dataframes

    def get_conn(self):
        if self._conn is None:
            from db_config import connect_db
            self._conn = connect_db()
        return self._conn

    def get_eavs_df(self, year: int):
        if year not in self._dataframes:
            log('>', f"Loading {year} EAVS data...")
            from eavs import get_eavs
            self._dataframes[year] = get_eavs(year)
            log('+', f"{year} EAVS data loaded and cached")
        return self._dataframes[year]
    
    def get_elections_2024_df(self):
        path = download_file(
            "https://raw.githubusercontent.com/tonmcg/US_County_Level_Election_Results_08-24/refs/heads/master/2024_US_County_Level_Presidential_Results.csv",
            path="Election_2024.csv"
        )
        
        if "election_2024" not in self._extras:
            log('>', "Loading 2024 election results data...")
            import pandas as pd
            self._extras["election_2024"] = pd.read_csv(path)
            log('+', "2024 election results data loaded and cached")

        return self._extras["election_2024"]

    def get_state_geojson(self):     
        path = download_file(
            "https://eric.clst.org/assets/wiki/uploads/Stuff/gz_2010_us_040_00_20m.json",
            path="state_boundaries.json"
        )

        import json
        with open(path, "r") as f:
            boundaries = json.load(f)
        return boundaries
    
    def get_county_geojson(self):
        path = download_file(
            "https://eric.clst.org/assets/wiki/uploads/Stuff/gz_2010_us_050_00_20m.json",
            path="county_boundaries.json"
        )

        import json
        with open(path, "r") as f:
            boundaries = json.load(f)
        return boundaries
    
    def get_cvap_df(self):
        path = download_file(
            "https://www2.census.gov/programs-surveys/decennial/rdo/datasets/2023/2023-cvap/CVAP_2019-2023_ACS_csv_files.zip",
            path="cvap.zip"
        )

        # Unzip the file
        if not os.path.exists("data/cvap"):
            import zipfile
            with zipfile.ZipFile(path, 'r') as zip_ref:
                zip_ref.extractall("data/cvap")
        
        if "cvap" not in self._extras:
            log('>', "Loading CVAP county data...")
            import pandas as pd
            self._extras["cvap"] = pd.read_csv("data/cvap/County.csv", encoding="latin-1")
            log('+', "CVAP county data loaded and cached")

        return self._extras["cvap"]

    def get_external_df(self, name: str, loader_func):
        """
        Load an arbitrary external dataset (CSV, Excel, DB query, etc.)
        name: key used to store/cache dataset
        loader_func: function that returns a pandas DataFrame
        """
        if name not in self._extras:
            log('>', f"Loading external dataset: {name} ...")
            self._extras[name] = loader_func()
            log('+', f"External dataset '{name}' loaded and cached")
        return self._extras[name]
    
    def close(self):
        if self._conn:
            self._conn.close()
            self._conn = None
        self._dataframes.clear()
        self._extras.clear()
