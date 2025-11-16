from io import StringIO
from create_table import BaseTableCreator
from data_injector import DataInjector

class StatesTable(BaseTableCreator):
    columns = {
        'State_Abbr': {
            'type': 'VARCHAR(2) PRIMARY KEY',
            'eavs': 'State_Abbr'
        },
        'State_Full': {
            'type': 'TEXT NOT NULL',
            'eavs': 'State_Full'
        }
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "states")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name} CASCADE"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {v['type']}" for col, v in self.columns.items()])}
            )
        """

    def insert(self, cursor) -> None:
        # Get dataframe from DI container (using latest year to extract state data)
        df = self.di.get_eavs_df(2024)

        # Copy source df to avoid modifying the original
        df_copy = df.copy()

        # Rename columns based on eavs mapping
        df_copy.rename(columns={v['eavs']: k for k, v in self.columns.items()}, inplace=True)

        # Keep only the relevant columns
        df_copy = df_copy[[*self.columns.keys()]]

        # Get unique states only
        df_copy = df_copy.drop_duplicates(subset=['State_Abbr'])

        # Sort by state abbreviation for consistency
        df_copy = df_copy.sort_values('State_Abbr')

        # Write to DB
        buffer = StringIO()
        df_copy.to_csv(buffer, index=False, header=False)
        buffer.seek(0)
        cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)

def main(di):
    table = StatesTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        print("[-] Failed to create states table:", e)
    finally:
        di.close()
