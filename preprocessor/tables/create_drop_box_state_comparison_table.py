from io import StringIO
from db_config import load_config
from tables.create_table import BaseTableCreator
import pandas as pd

class EarlyVotingStateComparisonTable(BaseTableCreator):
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



def merger(eavs_df: pd.DataFrame, pe_df: pd.DataFrame) -> pd.DataFrame:
    """
    Merge EAVS Maryland data with Presidential Election GOP percentages.
    Matches using county FIPS, ensuring pe_df FIPS is padded properly.

    EAVS
    C6a: Total Votes Submitted to Drop Boxes
    F1a: Total Votes Counted

    Presidential_Election
    per_gop: Percentage of Republican Votes
    """

    # Ensure numeric columns
    for col in ['C6a', 'F1a']:
        eavs_df[col] = pd.to_numeric(eavs_df[col], errors='coerce').fillna(0)
    pe_df['per_gop'] = pd.to_numeric(pe_df['per_gop'], errors='coerce').fillna(0)

    # Filter to Maryland only
    eavs_md = eavs_df[eavs_df["State_Abbr"] == "MD"].copy()

    # Normalize FIPS formats:
    # eavs: integer or string like "2190400000" -> take first 5 digits
    eavs_md["County_FIPS"] = (
        eavs_md["FIPS_Code"]
        .astype(str)
        .str.zfill(10)  # Ensure consistent length
        .str[:5]  # Extract first 5 digits (actual county code)
    )

    # pe_df: integer/string like "21904" → ensure 5 digits
    pe_df["County_FIPS"] = (
        pe_df["county_fips"]
        .astype(str)
        .str.zfill(5)
    )

    # Merge only with needed column
    merged_df = eavs_md.merge(
        pe_df[["County_FIPS", "per_gop"]],
        how="left",
        on="County_FIPS"
    )
    merged_df['per_gop'] = merged_df['per_gop'].astype(float).fillna(0).clip(lower=0, upper=1).round(4)

    # Rename column for consistency
    merged_df.rename(columns={"per_gop": "Republican_Voting_Rate"}, inplace=True)

    # Safe drop box usage rate calculation
    merged_df['Drop_Box_Voting_Rate'] = merged_df['C6a'] / merged_df['F1a'].replace(0, pd.NA)
    merged_df['Drop_Box_Voting_Rate'] = merged_df['Drop_Box_Voting_Rate'].astype(float).clip(lower=0, upper=1).fillna(0),round(4)

    # Keep relevant output fields
    result = merged_df[[
        "FIPS_Code",
        "Jurisdiction_Name",
        "State_Full",
        "State_Abbr",
        "Drop_Box_Voting_Rate",
        "Republican_Voting_Rate"
    ]]

    return result


def main(config, df):
    if df is None or df.empty:
        print("❌ Failed to write data: DataFrame is empty or None.")
        return

    # print("🔢 Aggregating EAVS data by state...")
    # aggregated_df = aggregate_by_state(df)
    # print(f"✅ Aggregated {len(aggregated_df)} state-level rows.")

    table = EarlyVotingStateComparisonTable()
    table.execute(config, aggregated_df)

if __name__ == "__main__":
    config = load_config()
    print("📥 Loading EAVS data...")
    df = pd.read_excel("../data/2024_EAVS.xlsx")
    main(config, df)
