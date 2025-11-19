from io import StringIO
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log

class ProvisionalBallotsTable(BaseTableCreator):
    columns = {
        'FIPS_Code': {
            'type': 'TEXT',
            'eavs': 'FIPSCode'
        },
        'Year': {
            'type': 'INTEGER',
            'eavs': None  # Added programmatically
        },
        'Total_Cast': {
            'type': 'INTEGER',
            'eavs': 'E1a'
        },
        'Fully_Counted': {
            'type': 'INTEGER',
            'eavs': 'E1b'
        },
        'Partially_Counted': {
            'type': 'INTEGER',
            'eavs': 'E1c'
        },
        'Rejected': {
            'type': 'INTEGER',
            'eavs': 'E1d'
        },
        'Other': {
            'type': 'INTEGER',
            'eavs': 'E1e'
        },
        'Voter_Not_on_List': {
            'type': 'INTEGER',
            'eavs': 'E2a'
        },
        'Voter_Lacked_ID': {
            'type': 'INTEGER',
            'eavs': 'E2b'
        },
        'Election_Official_Challenged_Eligibility': {
            'type': 'INTEGER',
            'eavs': 'E2c'
        },
        'Another_Person_Challenged_Eligibility': {
            'type': 'INTEGER',
            'eavs': 'E2d'
        },
        'Voter_Not_Resident': {
            'type': 'INTEGER',
            'eavs': 'E2e'
        },
        'Voter_Registration_Not_Updated': {
            'type': 'INTEGER',
            'eavs': 'E2f'
        },
        'Voter_Did_Not_Surrender_Mail_Ballot': {
            'type': 'INTEGER',
            'eavs': 'E2g'
        },
        'Judge_Extended_Voting_Hours': {
            'type': 'INTEGER',
            'eavs': 'E2h'
        },
        'Voter_Used_SDR': {
            'type': 'INTEGER',
            'eavs': 'E2i'
        }
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "provisional_ballots")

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
    table = ProvisionalBallotsTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create provisional_ballots table: {e}")
    finally:
        di.close()
