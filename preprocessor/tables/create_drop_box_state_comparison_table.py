from io import StringIO
from db_config import load_config
from tables.create_table import BaseTableCreator
import pandas as pd

class DropBoxStateComparisonTable(BaseTableCreator):
    columns = {
        'FIPS_Code': 'TEXT PRIMARY KEY',
        'Jurisdiction_Name': 'TEXT',
        'State_Full': 'TEXT',
        'State_Abbr': 'VARCHAR(2)',
        'Drop_Box_Voting_Rate': 'DECIMAL(6,4)',
        'Republican_Voting_Rate': 'DECIMAL(6, 4)'
    }

    def __init__(self):
        super().__init__("drop_box_state_comparison")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {dtype}" for col, dtype in self.columns.items()])}
            )
        """

    def get_insert_sql(self, cursor, df) -> None:
        df_copy = df.copy()
        df_copy = df_copy[list(self.columns.keys())]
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

    # Filter to Maryland only
    eavs_md = eavs_df[eavs_df['State_Abbr'] == 'MD'].copy()
    election_2024_md = election_2024_df[election_2024_df['state_name'] == "Maryland"].copy()

    # Normalize FIPS formats
    eavs_md['FIPS_Code'] = (
        eavs_md['FIPSCode']
        .astype(str)
        .str.ljust(10, "0")
    )

    election_2024_md['FIPS_Code'] = (
        election_2024_md['county_fips']
        .astype(str)
        .str.ljust(10, "0")
    )

    # Merge
    merged_df = eavs_md.merge(election_2024_md[['FIPS_Code', 'per_gop']], on='FIPS_Code', how='left')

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

    # Final fields for DB
    result = merged_df[[
        "FIPS_Code",
        "Jurisdiction_Name",
        "State_Full",
        "State_Abbr",
        "Drop_Box_Voting_Rate",
        "Republican_Voting_Rate"
    ]]

    return result


def main(config, eavs_df, election_2024_df):
    if eavs_df is None or eavs_df.empty or election_2024_df is None or election_2024_df.empty:
        print("❌ Failed to write data: DataFrame(s) is(are) empty or None.")
        return

    table = DropBoxStateComparisonTable()
    merged_df = merger(eavs_df, election_2024_df)
    table.execute(config, merged_df)

if __name__ == "__main__":
    config = load_config()
    print("📥 Loading EAVS data and 2024 election data...")
    eavs_df = pd.read_excel("../data/2024_EAVS.xlsx")
    election_2024_df = pd.read_csv("../data/Election_2024.csv")
    main(config, eavs_df, election_2024_df)