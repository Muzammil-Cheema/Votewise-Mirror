from io import StringIO
from tables.create_table import BaseTableCreator
from data_injector import DataInjector

class ActiveVotersTable(BaseTableCreator):
    columns = {
        'FIPS_Code': {
            'type': 'TEXT',
            'eavs': 'FIPSCode'
        },
        'Year': {
            'type': 'INTEGER',
            'eavs': None  # Added programmatically
        },
        'Jurisdiction_Name': {
            'type': 'TEXT',
            'eavs': 'Jurisdiction_Name'
        },
        'State_Full': {
            'type': 'TEXT',
            'eavs': 'State_Full'
        },
        'State_Abbr': {
            'type': 'VARCHAR(2)',
            'eavs': 'State_Abbr'
        },
        'Total_Registered_Voters': {
            'type': 'INTEGER',
            'eavs': 'A1a'
        },
        'Total_Active_Voters': {
            'type': 'INTEGER',
            'eavs': 'A1b'
        },
        'Total_Inactive_Voters': {
            'type': 'INTEGER',
            'eavs': 'A1c'
        },
        'Other': {
            'type': 'INTEGER',
            'eavs': 'A1d'
        }
    }

    # Year-specific column mappings for years with different schemas
    # Note: Base columns (FIPSCode, State_Full, Jurisdiction_Name) are standardized in eavs.py
    year_specific_mappings = {
        2016: {
            'Total_Active_Voters': 'A3a',
            'Total_Inactive_Voters': 'A3b',
            'Other': None  # Doesn't exist in 2016
        }
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "active_voters")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {v['type']}" for col, v in self.columns.items()])},
                PRIMARY KEY (FIPS_Code, Year)
            )
        """
    
    def insert(self, cursor) -> None:
        # Process multiple years
        years = [2024, 2020, 2016]

        for year in years:
            # Get dataframe from DI container
            df = self.di.get_eavs_df(year)

            # Copy source df to avoid modifying the original
            df_copy = df.copy()

            # Add year column
            df_copy['Year'] = year

            # Build rename map with year-specific overrides
            rename_map = {}
            for col_name, col_config in self.columns.items():
                eavs_col = col_config['eavs']

                # Check if there's a year-specific mapping
                if year in self.year_specific_mappings and col_name in self.year_specific_mappings[year]:
                    eavs_col = self.year_specific_mappings[year][col_name]

                # Only add to rename map if column exists and mapping is not None
                if eavs_col is not None and eavs_col in df_copy.columns:
                    rename_map[eavs_col] = col_name

            df_copy.rename(columns=rename_map, inplace=True)

            # Keep only the relevant columns that exist in the dataframe
            available_columns = [col for col in self.columns.keys() if col in df_copy.columns]
            df_copy = df_copy[available_columns]

            # Add missing columns with NULL values
            for col in self.columns.keys():
                if col not in df_copy.columns:
                    df_copy[col] = None

            # Reorder columns to match schema
            df_copy = df_copy[[*self.columns.keys()]]

            # Handle duplicate FIPS_Code + Year by aggregating
            # Group by FIPS_Code and Year, summing numeric columns and taking first non-null for text columns
            numeric_cols = ['Total_Registered_Voters', 'Total_Active_Voters', 'Total_Inactive_Voters', 'Other']
            text_cols = ['Jurisdiction_Name', 'State_Full', 'State_Abbr']

            # Define aggregation rules
            agg_dict = {col: 'sum' for col in numeric_cols if col in df_copy.columns}
            for col in text_cols:
                if col in df_copy.columns:
                    agg_dict[col] = 'first'

            # Group by FIPS_Code and Year
            df_copy = df_copy.groupby(['FIPS_Code', 'Year'], as_index=False).agg(agg_dict)

            # Reorder columns again after groupby
            df_copy = df_copy[[*self.columns.keys()]]

            # Write to DB
            buffer = StringIO()
            df_copy.to_csv(buffer, index=False, header=False)
            buffer.seek(0)
            cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)

def main(di):
    table = ActiveVotersTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        print("❌ Failed to create active_voters table:", e)
    finally:
        di.close()
