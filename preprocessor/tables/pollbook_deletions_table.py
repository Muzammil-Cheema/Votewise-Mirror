from io import StringIO
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log

class PollbookDeletionsTable(BaseTableCreator):
    columns = {
        'FIPS_Code': {
            'type': 'TEXT',
            'eavs': 'FIPSCode'
        },
        'Year': {
            'type': 'INTEGER',
            'eavs': None  # Added programmatically
        },
        'Total_Removed': {
            'type': 'INTEGER',
            'eavs': 'A12a'
        },
        'Moved': {
            'type': 'INTEGER',
            'eavs': 'A12b'
        },
        'Deceased': {
            'type': 'INTEGER',
            'eavs': 'A12c'
        },
        'Felony': {
            'type': 'INTEGER',
            'eavs': 'A12d'
        },
        'Fail_Response': {
            'type': 'INTEGER',
            'eavs': 'A12e'
        },
        'Incompetent_to_Vote': {
            'type': 'INTEGER',
            'eavs': 'A12f'
        },
        'Voter_Request': {
            'type': 'INTEGER',
            'eavs': 'A12g'
        },
        'Duplicate_Records': {
            'type': 'INTEGER',
            'eavs': 'A12h'
        }
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "pollbook_deletions")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {v['type']}" for col, v in self.columns.items()])},
                PRIMARY KEY (FIPS_Code, Year),
                FOREIGN KEY (FIPS_Code, Year) REFERENCES jurisdictions(FIPS_Code, Year)
            )
        """
    
    def insert(self, cursor) -> None:
        # Get dataframe from DI container
        df = self.di.get_eavs_df(2024)

        # Copy source df to avoid modifying the original
        df_copy = df.copy()

        # Add year column
        df_copy['Year'] = 2024

        # Rename columns based on eavs mapping
        df_copy.rename(columns={v['eavs']: k for k, v in self.columns.items() if v['eavs'] is not None}, inplace=True)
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
    table = PollbookDeletionsTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create pollbook_deletions table: {e}")
    finally:
        di.close()
