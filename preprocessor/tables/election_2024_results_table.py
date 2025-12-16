from io import StringIO
import pandas as pd
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log


class Elections2024StateResultsTable(BaseTableCreator):
    columns = {
        'FIPS_Code': 'TEXT PRIMARY KEY REFERENCES jursidictions(fips_code)',
        'State_Full': 'TEXT REFERENCES states(state_abbr)',
        'Jurisdiction_Name': 'TEXT',
        'Votes_Rep': 'INTEGER',
        'Votes_Dem': 'INTEGER',
        'Rate_Rep': 'DECIMAL(6,4)',
        'Rate_Dem': 'DECIMAL(6,4)'
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "elections_2024_state_results")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {dtype}" for col, dtype in self.columns.items()])}
            )
        """

    def insert(self, cursor) -> None:
        # Load raw election data
        df = self.di.get_elections_2024_df()

        if df is None or df.empty:
            log('-', "Election 2024 dataframe is empty or missing")
            return

        # Select and rename only required columns
        df_copy = df.rename(columns={
            'state_name': 'State_Full',
            'county_fips': 'FIPS_Code',
            'county_name': 'Jurisdiction_Name',
            'votes_gop': 'Votes_Rep',
            'votes_dem': 'Votes_Dem',
            'per_gop': 'Rate_Rep',
            'per_dem': 'Rate_Dem'
        })[list(self.columns.keys())]

        # No cleaning, just ensure numeric where expected
        for col in ['Votes_Rep', 'Votes_Dem']:
            df_copy[col] = pd.to_numeric(df_copy[col], errors='coerce').fillna(0).astype(int)

        for col in ['Rate_Rep', 'Rate_Dem']:
            df_copy[col] = pd.to_numeric(df_copy[col], errors='coerce').fillna(0).round(4)

        # COPY into Postgres
        buffer = StringIO()
        df_copy.to_csv(buffer, index=False, header=False)
        buffer.seek(0)

        cursor.copy_expert(
            f"COPY {self.table_name} FROM STDIN WITH CSV",
            buffer
        )


def main(di: DataInjector):
    table = Elections2024StateResultsTable(di)
    table.execute()


if __name__ == "__main__":
    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create elections_2024_state_results table: {e}")
    finally:
        di.close()
