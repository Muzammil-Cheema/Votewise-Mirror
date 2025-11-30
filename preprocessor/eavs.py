import pandas as pd
from data_injector import download_file
from logger import log

def get_eavs(year: int = 2024):
    """
    Download and load EAVS data for a specific election year.

    Args:
        year: Election year (2016, 2020, or 2024). Defaults to 2024.

    Returns:
        pandas DataFrame with EAVS data
    """
    # URL mappings for different years
    year_urls = {
        2024: {
            "codebook": "https://www.eac.gov/sites/default/files/2025-06/2024_EAVS_Codebook.xlsx",
            "data": "https://www.eac.gov/sites/default/files/2025-06/2024_EAVS_for_Public_Release_V1_xlsx.xlsx"
        },
        2020: {
            "codebook": "https://www.eac.gov/sites/default/files/2021-08/2020_EAVS_Codebook.xlsx",
            "data": "https://www.eac.gov/sites/default/files/2023-12/2020_EAVS_for_Public_Release_V1.2.xlsx"
        },
        2016: {
            "codebook": "https://www.eac.gov/sites/default/files/eac_assets/1/6/EAVS_Codebook_2016.pdf",
            "data": "https://www.eac.gov/sites/default/files/2023-12/EAVS_2016_for_Public_Release_V1.1_0.xlsx"
        }
    }

    if year not in year_urls:
        raise ValueError(f"Year {year} not supported. Available years: {list(year_urls.keys())}")

    try:
        urls = year_urls[year]
        download_file(
            url=urls["codebook"],
            path=f"{year}_EAVS_Codebook.xlsx"
        )
        download_file(
            url=urls["data"],
            path=f"{year}_EAVS.xlsx"
        )

        df = pd.read_excel(f"./data/{year}_EAVS.xlsx", dtype={'FIPSCode': str})

        # Replace null-like values (case-insensitive for text values)
        null_values = ["Data not available", "Does not apply", "Valid skip", "PENDING", "DNA (Data Not Available)",
                      "-888888", "-999999", "-888888: Not Applicable", "-999999: Data Not Available"]

        for col in df.columns:
            if df[col].dtype == 'object':  # String columns
                df[col] = df[col].apply(lambda x: None if isinstance(x, str) and x.strip().upper() in
                                       map(str.upper, null_values)
                                       else x)

        # Standardize column names for 2016 to match 2020/2024 format
        if year == 2016:
            column_mapping = {
                'FIPSCode': 'FIPSCode',  # Already correct
                'State': 'State_Abbr',
                'JurisdictionName': 'Jurisdiction_Name'
            }
            df = df.rename(columns=column_mapping)
            df['Jurisdiction_Name'] = df['Jurisdiction_Name'].str.replace('/', '', regex=False).str.strip()

        # Ensure FIPSCode is always a string and remove any decimal points
        if 'FIPSCode' in df.columns:
            df['FIPSCode'] = df['FIPSCode'].astype(str).str.split('.').str[0]

        return df
    except Exception as e:
        log('-', f"Failed to download or load {year} EAVS data: {e}")
        raise
