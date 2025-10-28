from io import StringIO
from db_config import load_config
from tables.create_table import BaseTableCreator
import pandas as pd

class EarlyVotingStateComparisonTable(BaseTableCreator):
    columns = {
        'State_Full': 'TEXT',
        'State_Abbr': 'VARCHAR(2) PRIMARY KEY',
        'Total_Registered_Voters': 'INTEGER',
        'Registration_Rate': 'DECIMAL(6, 4)',
        'Voter_Turnout': 'INTEGER',
        'Voter_Turnout_Rate': 'DECIMAL(6, 4)',
    }

    def __init__(self):
        super().__init__("early_voting_state_comparison")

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

def aggregate_by_state(eavs_df: pd.DataFrame, vep_df: pd.DataFrame) -> pd.DataFrame:
    """
    Group by State and sum voter registration metrics.
    EAVS df
    A1a: total registered voters
    F1a: total ballots cast

    UF df
    VEP: voter eligible population
    """
    # Ensure numeric columns
    for col in ['F1a', 'A1a']:
        eavs_df[col] = pd.to_numeric(eavs_df[col], errors='coerce').fillna(0)

    # Group and sum by state
    eavs_grouped = eavs_df.groupby(
        ['State_Full', 'State_Abbr'], as_index=False
    )[['F1a', 'A1a']].sum()

    # Convert sums to integers
    eavs_grouped[['F1a', 'A1a']] = eavs_grouped[['F1a', 'A1a']].astype(int)

    # Compute totals
    eavs_grouped['Voter_Turnout_Rate'] = eavs_grouped['F1a'] + eavs_grouped['A1a']
    eavs_grouped['Voter_Turnout'] = eavs_grouped['F1a']

    # Safe calculation of rate
    eavs_grouped['Early_Voting_Rate'] = eavs_grouped['Early_Voting_Total'] / eavs_grouped['F1a'].replace(0, pd.NA)
    eavs_grouped['Early_Voting_Rate'] = eavs_grouped['Early_Voting_Rate'].fillna(0).round(4)

    eavs_grouped['In_Person_Early_Voters'] = eavs_grouped['F1f']
    eavs_grouped['Mail_In_Voters'] = eavs_grouped['F1d']

    # Keep only the relevant columns
    result = eavs_grouped[[
        'State_Full',
        'State_Abbr',
        'Early_Voting_Rate',
        'Early_Voting_Total',
        'In_Person_Early_Voters',
        'Mail_In_Voters'
    ]]

    return result

def main(config, eavs_df, vep_df):
    if eavs_df is None or eavs_df.empty:
        print("❌ Failed to write data: DataFrame is empty or None.")
        return

    print("🔢 Aggregating EAVS data by state...")
    aggregated_df = aggregate_by_state(eavs_df, vep_df)
    print(f"✅ Aggregated {len(aggregated_df)} state-level rows.")

    table = EarlyVotingStateComparisonTable()
    table.execute(config, aggregated_df)

if __name__ == "__main__":
    config = load_config()
    print("📥 Loading EAVS data...")
    df = pd.read_excel("../data/2024_EAVS.xlsx")
    main(config, df)
