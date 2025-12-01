from io import StringIO
from data_injector import DataInjector, download_file
from create_table import BaseTableCreator
import pandas as pd
from logger import log

class VoterRegistrationStateComparisonTable(BaseTableCreator):
    columns = {
        'State_Abbr': 'VARCHAR(2) PRIMARY KEY REFERENCES states(State_Abbr)',
        'Eligible_Voters': "INTEGER",
        'Registered_Voters': 'INTEGER',
        'Registration_Rate': 'DECIMAL(6, 4)',
        'Voter_Turnout': 'INTEGER',
        'Voter_Turnout_Rate': 'DECIMAL(6, 4)',
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "voter_registration_state_comparison")

    def get_drop_sql(self):
        return f"DROP TABLE IF EXISTS {self.table_name}"
    def get_create_sql(self):
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {dtype}" for col, dtype in self.columns.items()])}
            )
        """

    def insert(self, cursor) -> None:
        eavs_df = self.di.get_eavs_df(2024)
        uf_df = self.di.get_external_df('voter_registration_2024',lambda: pd.read_csv(download_file(
            'https://election.lab.ufl.edu/data-downloads/turnoutdata/Turnout_2024G_v0.3.csv',
            "Voter_Registration_2024.csv")))
        merged_df = aggregate_and_merge(eavs_df, uf_df)

        df_copy = merged_df[list(self.columns.keys())]
        df_copy = df_copy.replace(["Data not available", "Does not apply"], None)
        buffer = StringIO()
        df_copy.to_csv(buffer, index=False, header=False)
        buffer.seek(0)
        cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)

def aggregate_and_merge(eavs_df: pd.DataFrame, uf_df: pd.DataFrame) -> pd.DataFrame:
    """
    Group by State and sum voter registration metrics.
    EAVS df
    A1a: total registered voters
    F1a: total ballots cast

    UF df
    VEP: voter eligible population
    """
    # Ensure numeric columns
    eavs_df['A1a'] = pd.to_numeric(eavs_df['A1a'], errors='coerce').fillna(0)
    eavs_df['F1a'] = pd.to_numeric(eavs_df['F1a'], errors='coerce').fillna(0)
    uf_df['VAP'] = pd.to_numeric(uf_df['VAP'].str.replace(',', '', regex=False), errors='coerce').fillna(0)

    # Group and sum by state
    eavs_grouped = eavs_df.groupby(['State_Full', 'State_Abbr'], as_index=False)[['F1a', 'A1a']].sum()
    eavs_grouped[['F1a', 'A1a']] = eavs_grouped[['F1a', 'A1a']].astype(int)

    # Merge UF and EAVS dataframes
    uf_df.rename(columns={'STATE_ABV':"State_Abbr"}, inplace=True)
    merged_df = eavs_grouped.merge(uf_df[['State_Abbr', 'VAP']], on='State_Abbr', how='inner')

    # Rename columns, compute rates
    merged_df.rename(columns={
        'A1a':'Registered_Voters',
        'F1a':"Voter_Turnout",
        'VAP':'Eligible_Voters',
    }, inplace=True)
    merged_df['Voter_Turnout_Rate'] = ((merged_df['Voter_Turnout'] / merged_df['Registered_Voters']).
                                       clip(lower=0, upper=1).round(4))
    merged_df['Registration_Rate'] = ((merged_df['Registered_Voters'] / merged_df['Eligible_Voters']).
                                      clip(lower=0, upper=1).round(4))

    # Keep only the relevant columns (removed State_Full)
    result = merged_df[[
        'State_Abbr',
        'Eligible_Voters',
        'Registered_Voters',
        "Registration_Rate",
        'Voter_Turnout',
        'Voter_Turnout_Rate'
    ]]

    return result

def main(di: DataInjector):
    table = VoterRegistrationStateComparisonTable(di)
    table.execute()

if __name__ == "__main__":
    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to voter_registration_state_comparison table: {e}")
    finally:
        di.close()
