from io import StringIO
import pandas as pd
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log


class GeneralStateComparisonTable(BaseTableCreator):
    columns = {
        'State_Abbr': 'VARCHAR(2) PRIMARY KEY REFERENCES states(State_Abbr)',
        'Mail_Voter_Rate': 'DECIMAL(6,4)',
        'Drop_Box_Rate': 'DECIMAL(6,4)'
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "general_state_comparison")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {dtype}" for col, dtype in self.columns.items()])}
            )
        """

    def insert(self, cursor) -> None:
        # Aggregate EAVS data to compute rates
        eavs_df = self.di.get_eavs_df(2024)
        df_copy = eavs_df.copy()
        rates_df = aggregate_rates(df_copy)
        rates_df = rates_df.replace(["Data not available", "Does not apply"], None)

        buffer = StringIO()
        rates_df.to_csv(buffer, index=False, header=False)
        buffer.seek(0)

        # 5. Insert into DB
        try:
            cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)
            print(f"Inserted {len(rates_df)} rows into {self.table_name}")
        except Exception as e:
            log('-', f"Failed to insert into {self.table_name}: {e}")


def aggregate_rates(df: pd.DataFrame) -> pd.DataFrame:
    """
    Aggregate EAVS data by state to compute Mail_Voter_Rate and Drop_Box_Rate.
    Mail_Voter_Rate = C8a / F1a
    Drop_Box_Rate   = C6a / F1a
    """
    for col in ['F1a', 'C8a', 'C6a']:
        df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)

    grouped = df.groupby('State_Abbr', as_index=False)[['F1a', 'C8a', 'C6a']].sum()
    grouped['Mail_Voter_Rate'] = (grouped['C8a'] / grouped['F1a'].replace(0, pd.NA)).fillna(0).clip(0, 1).round(4)
    grouped['Drop_Box_Rate'] = (grouped['C6a'] / grouped['F1a'].replace(0, pd.NA)).fillna(0).clip(0, 1).round(4)

    return grouped[['State_Abbr', 'Mail_Voter_Rate', 'Drop_Box_Rate']]


def main(di: DataInjector):
    table = GeneralStateComparisonTable(di)
    table.execute()


if __name__ == "__main__":
    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create {GeneralStateComparisonTable.__name__} table: {e}")
    finally:
        di.close()
