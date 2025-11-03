from io import StringIO
from tables.create_table import BaseTableCreator
from data_injector import DataInjector

class ActiveVotersTable(BaseTableCreator):
    columns = {
        'FIPS_Code': {
            'type': 'TEXT PRIMARY KEY',
            'eavs': 'FIPSCode'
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

    def __init__(self, di: DataInjector):
        super().__init__(di, "active_voters")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {v['type']}" for col, v in self.columns.items()])}
            )
        """
    
    def insert(self, cursor) -> None:
        # Get dataframe from DI container
        df = self.di.get_eavs_df(2024)

        # Copy source df to avoid modifying the original
        df_copy = df.copy()
        # Rename columns based on eavs mapping
        df_copy.rename(columns={v['eavs']: k for k, v in self.columns.items()}, inplace=True)
        # Keep only the relevant columns
        df_copy = df_copy[[
            *self.columns.keys()
        ]]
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
