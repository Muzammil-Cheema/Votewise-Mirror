from io import StringIO
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log
import pandas as pd


class DropBoxStateComparisonTable(BaseTableCreator):
    columns = {
        'FIPS_Code': 'TEXT',
        'Year': 'INTEGER',
        'Drop_Box_Voting_Rate': 'DECIMAL(6,4)',
        'Republican_Voting_Rate': 'DECIMAL(6,4)'
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "drop_box_state_comparison")

    def get_drop_sql(self):
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self):
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {dtype}" for col, dtype in self.columns.items()])},
                PRIMARY KEY (FIPS_Code, Year),
                FOREIGN KEY (FIPS_Code, Year) REFERENCES jurisdictions(FIPS_Code, Year)
            )
        """

    def insert(self, cursor):
        # --- Load EAVS 2024 ---
        eavs_df = self.di.get_eavs_df(2024)

        # --- Load external election results ---
        election_2024_df = self.di.get_elections_2024_df()

        # --- Merge & compute metrics ---
        merged_df = merger(eavs_df, election_2024_df)

        # Prepare for COPY
        df_copy = merged_df[list(self.columns.keys())]
        df_copy = df_copy.replace(["Data not available", "Does not apply"], None)

        buffer = StringIO()
        df_copy.to_csv(buffer, index=False, header=False)
        buffer.seek(0)

        cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)




def merger(eavs_df: pd.DataFrame, election_2024_df: pd.DataFrame) -> pd.DataFrame:
    """
    Merge EAVS Maryland data with Presidential Election GOP percentages.
    """

    # Ensure numeric fields
    eavs_df['C6a'] = pd.to_numeric(eavs_df['C6a'], errors='coerce').fillna(0)
    eavs_df['F1a'] = pd.to_numeric(eavs_df['F1a'], errors='coerce').fillna(0)
    election_2024_df['per_gop'] = pd.to_numeric(election_2024_df['per_gop'], errors='coerce').fillna(0)

    # State mapping
    STATES = {
        'MD': 'Maryland',
        'FL': 'Florida'
    }

    # Filter EAVS + election data
    eavs_filtered = eavs_df[eavs_df['State_Abbr'].isin(STATES.keys())].copy()
    election_filtered = election_2024_df[election_2024_df['state_name'].isin(STATES.values())].copy()

    # Normalize FIPS formats
    eavs_filtered['FIPS_Code'] = (
        eavs_filtered['FIPSCode']
        .astype(str)
        .str.ljust(10, "0")
    )

    election_filtered['FIPS_Code'] = (
        election_filtered['county_fips']
        .astype(str)
        .str.ljust(10, "0")
    )

    # Merge
    merged_df = eavs_filtered.merge(election_filtered[['FIPS_Code', 'per_gop']], on='FIPS_Code', how='left')

    # GOP %
    merged_df['Republican_Voting_Rate'] = (
        merged_df['per_gop']
        .astype(float)
        .clip(0, 1)
        .fillna(0)
        .round(4)
    )

    # Drop Box Rate
    merged_df['Drop_Box_Voting_Rate'] = (
        merged_df['C6a'] / merged_df['F1a'].replace(0, pd.NA)
    )
    merged_df['Drop_Box_Voting_Rate'] = (
        merged_df['Drop_Box_Voting_Rate']
        .fillna(0)
        .clip(0, 1)
        .round(4)
    )

    # Add year column
    merged_df['Year'] = 2024

    # Final fields for DB (removed Jurisdiction_Name, State_Full, State_Abbr)
    result = merged_df[[
        "FIPS_Code",
        "Year",
        "Drop_Box_Voting_Rate",
        "Republican_Voting_Rate"
    ]]

    return result


def main(di: DataInjector):
    table = DropBoxStateComparisonTable(di)
    table.execute()


if __name__ == "__main__":
    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create drop_box_state_comparison table: {e}")
    finally:
        di.close()
