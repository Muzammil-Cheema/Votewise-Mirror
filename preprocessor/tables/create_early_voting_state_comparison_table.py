from io import StringIO
from db_config import load_config
from tables.create_table import BaseTableCreator
import pandas as pd

class EarlyVotingStateComparisonTable(BaseTableCreator):
    columns = {
        'State_Full': 'TEXT',
        'State_Abbr': 'VARCHAR(2) PRIMARY KEY',
        'Early_Voting_Rate': 'DECIMAL(6,4)',
        'Early_Voting_Total': 'INTEGER',
        'In_Person_Early_Voters': 'INTEGER',
        'Mail_In_Voters': 'INTEGER'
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

def aggregate_by_state(df: pd.DataFrame) -> pd.DataFrame:
    """
    Group by State and sum early voting metrics.
    F1a: Total Votes Counted
    F1d: Mail-in Early Voting
    F1f: In-person Early Voting
    """
    # Ensure numeric columns
    for col in ['F1a', 'F1d', 'F1f']:
        df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)

    # Group and sum by state
    grouped = df.groupby(
        ['State_Full', 'State_Abbr'], as_index=False
    )[['F1a', 'F1d', 'F1f']].sum()

    # Convert sums to integers
    grouped[['F1a', 'F1d', 'F1f']] = grouped[['F1a', 'F1d', 'F1f']].astype(int)

    # Compute totals
    grouped['Early_Voting_Total'] = grouped['F1d'] + grouped['F1f']

    # Safe calculation of rate
    grouped['Early_Voting_Rate'] = grouped['Early_Voting_Total'] / grouped['F1a'].replace(0, pd.NA)
    # Clip between 0 and 1 to prevent out-of-bounds floating errors
    grouped['Early_Voting_Rate'] = grouped['Early_Voting_Rate'].clip(lower=0, upper=1)
    grouped['Early_Voting_Rate'] = grouped['Early_Voting_Rate'].fillna(0).round(4)

    grouped['In_Person_Early_Voters'] = grouped['F1f']
    grouped['Mail_In_Voters'] = grouped['F1d']

    # Keep only the relevant columns
    result = grouped[[
        'State_Full',
        'State_Abbr',
        'Early_Voting_Rate',
        'Early_Voting_Total',
        'In_Person_Early_Voters',
        'Mail_In_Voters'
    ]]

    return result

def main(config, df):
    if df is None or df.empty:
        print("❌ Failed to write data: DataFrame is empty or None.")
        return

    print("🔢 Aggregating EAVS data by state...")
    aggregated_df = aggregate_by_state(df)
    print(f"✅ Aggregated {len(aggregated_df)} state-level rows.")

    table = EarlyVotingStateComparisonTable()
    table.execute(config, aggregated_df)

if __name__ == "__main__":
    config = load_config()
    print("📥 Loading EAVS data...")
    df = pd.read_excel("../data/2024_EAVS.xlsx")
    main(config, df)
