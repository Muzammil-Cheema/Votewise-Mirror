import os
import requests
from logger import log
from dotenv import load_dotenv

# Load environment variables from .env file in preprocessor directory
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

def download_file(url: str, path: str, folder: str = "data", headers: dict | None = None):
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
    with requests.get(url, stream=True, headers=headers) as r:
        r.raise_for_status()
        with open(filepath, "wb") as f:
            for chunk in r.iter_content(chunk_size=8192):
                f.write(chunk)

    log('+', f"Download complete: {filepath}")
    return filepath

def download_github_asset(asset_name: str, path: str, folder: str = "data"):
    # Get GitHub PAT from environment variable
    github_token = os.getenv("GITHUB_TOKEN")
    if not github_token:
        log('!', "GITHUB_TOKEN not set. Cannot download private release asset.")
        return

    headers = {
        "Authorization": f"Bearer {github_token}",
        "Accept": "application/octet-stream",
        "X-GitHub-Api-Version": "2022-11-28"
    }

    # Use GitHub API to download private release asset
    # Format: https://api.github.com/repos/{owner}/{repo}/releases/assets/{asset_id}
    # First, we need to get the asset ID from the release
    api_url = "https://api.github.com/repos/edlessz/votewise/releases/tags/Data"

    log('>', "Fetching release information from GitHub API...")
    response = requests.get(api_url, headers={
        "Authorization": f"Bearer {github_token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28"
    })

    if response.status_code != 200:
        log('!', f"Failed to fetch release info: {response.status_code} - {response.text}")
        return

    release_data = response.json()

    # Find the asset with the matching name
    asset = None
    for a in release_data.get("assets", []):
        if a["name"] == asset_name:
            asset = a
            break

    if not asset:
        log('!', f"Asset '{asset_name}' not found in release")
        return

    # Download using the asset URL
    download_url = asset["url"]
    return download_file(
        download_url,
        path=path,
        folder=folder,
        headers=headers
    )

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
    
    def get_voter_registration(self):
        path = download_github_asset(
            "florida_voter_registration_data.zip",
            path="florida_voter_registration.zip",
        )

        if path is None:
            return None

        # Unzip the file
        import zipfile
        if not os.path.exists("data/florida_voter_registration"):
            log('>', "Unzipping Florida voter registration data...")
            with zipfile.ZipFile(path, 'r') as zip_ref:
                zip_ref.extractall("data/florida_voter_registration")
            log('+', "Florida voter registration data unzipped")

        # Unzip the VoterDetail inner zip file
        inner_zip_path = "data/florida_voter_registration/Florida Department of State Statewide Voter Registration and Voting History Extract File/20251014_VoterDetail.zip"
        if not os.path.exists("data/florida_voter_registration/VoterDetail"):
            log('>', "Unzipping VoterDetail data...")
            with zipfile.ZipFile(inner_zip_path, 'r') as zip_ref:
                zip_ref.extractall("data/florida_voter_registration/VoterDetail")
            log('+', "VoterDetail data unzipped")

    def get_census_block_geojson(self):
        path = download_github_asset(
            "census_block_geojson.json",
            path="census_block_geojson.json",
        )

        if path is None:
            return None
        
        import json
        with open(path, "r") as f:
            boundaries = json.load(f)
        return boundaries
    
    def get_voter_census_blocks(self):
        path = download_github_asset(
            "voter_census_blocks.json",
            path="voter_census_blocks.json",
        )

        if path is None:
            return None
        
        import json
        with open(path, "r") as f:
            print("Loading JSON")
            voter_to_block = json.load(f)
        return voter_to_block

    def get_felony_voting_rights_df(self):
        path = download_github_asset(
            "felony_voting_rights_2024.csv",
            path="felony_voting_rights_2024.csv",
        )

        if path is None:
            return None

        if "felony_voting_rights" not in self._extras:
            log('>', "Loading felony voting rights data...")
            import pandas as pd
            self._extras["felony_voting_rights"] = pd.read_csv(path)
            log('+', "Felony voting rights data loaded and cached")

        # # Rename columns
        # self._extras['felony_voting_rights'].rename(columns={
        #     'state_abbr': 'State_Abbr',
        #     'felony_voting_rights': 'Felony_Voting_Rights',
        #     'total_disenfranchised_felons': 'Total_Disenfranchised_Voters'
        # }, inplace=True)
        #
        # # Enumeration for voting rights column
        # ENUM_MAP = {
        #     "No Restrictions": "NO_RESTRICTIONS",
        #     "Prison Only": "PRISON_ONLY",
        #     "Prison, Parole, And Probation": "PRISON_PAROLE_PROBATION",
        #     "Prison, Parole, Probation, And Post-Sentence": "POST_SENTENCE"
        # }
        # VALID_ENUMS = set(ENUM_MAP.values())
        #
        # self._extras['felony_voting_rights']["Felony_Voting_Rights"] = (
        #     self._extras['felony_voting_rights']["Felony_Voting_Rights"].map(ENUM_MAP))

        return self._extras["felony_voting_rights"]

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
