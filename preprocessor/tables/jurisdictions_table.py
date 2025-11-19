from io import StringIO
import json
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log

class JurisdictionsTable(BaseTableCreator):
    columns = {
        'FIPS_Code': {
            'type': 'TEXT',
            'eavs': 'FIPSCode'
        },
        'Year': {
            'type': 'INTEGER',
            'eavs': None  # Added programmatically
        },
        'State_Abbr': {
            'type': 'VARCHAR(2) NOT NULL REFERENCES states(State_Abbr)',
            'eavs': 'State_Abbr'
        },
        'Jurisdiction_Name': {
            'type': 'TEXT NOT NULL',
            'eavs': 'Jurisdiction_Name'
        },
        'Boundaries': {
            'type': 'JSONB',
            'eavs': None # Not sourced from EAVS
        }
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "jurisdictions")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name} CASCADE"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {v['type']}" for col, v in self.columns.items()])},
                PRIMARY KEY (FIPS_Code, Year)
            )
        """

    def insert(self, cursor) -> None:
        # Process multiple years to capture historical jurisdictions
        years = [2024, 2020, 2016]

        # Load county GeoJSON and create FIPS code mapping
        counties_geojson = self.di.get_county_geojson()['features']

        # Map county boundaries by FIPS code
        county_boundary_map = {}
        for feature in counties_geojson:
            props = feature['properties']
            # Extract 5-digit FIPS from GEO_ID (format: 0500000US01001 -> 01001)
            fips_5_digit = props['GEO_ID'][-5:]
            county_boundary_map[fips_5_digit] = json.dumps(feature)

        for year in years:
            # Get dataframe from DI container
            df = self.di.get_eavs_df(year)

            # Copy source df to avoid modifying the original
            df_copy = df.copy()

            # Add year column
            df_copy['Year'] = year

            # Build rename map
            rename_map = {}
            for col_name, col_config in self.columns.items():
                eavs_col = col_config['eavs']
                # Only add to rename map if column exists and mapping is not None
                if eavs_col is not None and eavs_col in df_copy.columns:
                    rename_map[eavs_col] = col_name

            df_copy.rename(columns=rename_map, inplace=True)

            # Keep only the EAVS-sourced columns first
            available_columns = [col for col in self.columns.keys() if col in df_copy.columns]
            df_copy = df_copy[available_columns]

            # Get unique jurisdictions only (by FIPS_Code + Year)
            df_copy = df_copy.drop_duplicates(subset=['FIPS_Code', 'Year'])

            # Sort by FIPS_Code and Year for consistency
            df_copy = df_copy.sort_values(['FIPS_Code', 'Year'])

            # Add county boundaries by matching first 5 digits of FIPS code
            # EAVS format: 0100100000, GeoJSON format: 01001
            df_copy['Boundaries'] = df_copy['FIPS_Code'].str[:5].map(county_boundary_map)

            # Write to DB
            buffer = StringIO()
            df_copy.to_csv(buffer, index=False, header=False)
            buffer.seek(0)
            cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)

def main(di):
    table = JurisdictionsTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create jurisdictions table: {e}")
    finally:
        di.close()
