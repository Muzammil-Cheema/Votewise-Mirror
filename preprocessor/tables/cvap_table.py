from io import StringIO
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log

class CVAPTable(BaseTableCreator):
    columns = {
        'FIPS_Code': {
            'type': 'TEXT NOT NULL',
            'source': 'geoid'  # Will extract last 5 digits
        },
        'Year': {
            'type': 'INTEGER NOT NULL',
            'source': None  # Will use 2024 as the year for 2019-2023 ACS data
        },
        'County_Name': {
            'type': 'TEXT NOT NULL',
            'source': 'geoname'
        },
        'Demographic_Category': {
            'type': 'TEXT NOT NULL',
            'source': 'lntitle'
        },
        'Category_Number': {
            'type': 'INTEGER NOT NULL',
            'source': 'lnnumber'
        },
        'Total_Population_Est': {
            'type': 'INTEGER',
            'source': 'tot_est'
        },
        'Total_Population_MOE': {
            'type': 'INTEGER',
            'source': 'tot_moe'
        },
        'Adult_Population_Est': {
            'type': 'INTEGER',
            'source': 'adu_est'
        },
        'Adult_Population_MOE': {
            'type': 'INTEGER',
            'source': 'adu_moe'
        },
        'Citizen_Population_Est': {
            'type': 'INTEGER',
            'source': 'cit_est'
        },
        'Citizen_Population_MOE': {
            'type': 'INTEGER',
            'source': 'cit_moe'
        },
        'CVAP_Est': {
            'type': 'INTEGER',
            'source': 'cvap_est'
        },
        'CVAP_MOE': {
            'type': 'INTEGER',
            'source': 'cvap_moe'
        }
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "cvap")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name} CASCADE"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {v['type']}" for col, v in self.columns.items()])},
                PRIMARY KEY (FIPS_Code, Year, Category_Number),
                FOREIGN KEY (FIPS_Code, Year) REFERENCES jurisdictions(FIPS_Code, Year)
            )
        """

    def insert(self, cursor) -> None:
        # Get CVAP dataframe from DI container
        df = self.di.get_cvap_df()

        # Copy to avoid modifying the original
        df_copy = df.copy()

        # Build rename map for all source columns
        rename_map = {}
        for col_name, col_config in self.columns.items():
            source_col = col_config['source']
            # Only add to rename map if source exists and is different from target
            if source_col is not None and source_col != col_name and source_col in df_copy.columns:
                rename_map[source_col] = col_name

        df_copy.rename(columns=rename_map, inplace=True)

        # Extract 5-digit FIPS code from geoid and pad with zeros to make 10-digit format
        # Format: 01025 -> 0102500000 (to match jurisdictions table format)
        df_copy['FIPS_Code'] = df['geoid'].str[-5:] + '00000'

        # Add year - this is 2019-2023 ACS data, we'll use 2024 as the reference year
        df_copy['Year'] = 2024

        # Select only the columns we need
        final_columns = list(self.columns.keys())
        df_copy = df_copy[final_columns]

        # Filter to only include rows that have matching jurisdictions
        # We need to verify FIPS codes exist in jurisdictions table
        cursor.execute("SELECT DISTINCT FIPS_Code FROM jurisdictions WHERE Year = 2024")
        valid_fips = {row[0] for row in cursor.fetchall()}

        log('>', f"Found {len(valid_fips)} valid FIPS codes in jurisdictions table")
        initial_count = len(df_copy)
        df_copy = df_copy[df_copy['FIPS_Code'].isin(valid_fips)]
        filtered_count = len(df_copy)
        log('>', f"Filtered CVAP data: {initial_count} -> {filtered_count} rows ({initial_count - filtered_count} rows excluded)")

        # Sort for consistency
        df_copy = df_copy.sort_values(['FIPS_Code', 'Category_Number'])

        # Write to DB
        buffer = StringIO()
        df_copy.to_csv(buffer, index=False, header=False)
        buffer.seek(0)
        cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)
        log('+', f"Inserted {filtered_count} CVAP records")

def main(di):
    table = CVAPTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create CVAP table: {e}")
        raise
    finally:
        di.close()
