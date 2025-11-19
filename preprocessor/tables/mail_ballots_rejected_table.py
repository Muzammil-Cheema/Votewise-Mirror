from io import StringIO
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log

class MailBallotsRejectedTable(BaseTableCreator):
    columns = {
        'FIPS_Code': {
            'type': 'TEXT',
            'eavs': 'FIPSCode'
        },
        'Year': {
            'type': 'INTEGER',
            'eavs': None  # Added programmatically
        },
        'Total_Counted': {
            'type': 'INTEGER',
            'eavs': 'C8a'
        },
        'Total_Rejected': {
            'type': 'INTEGER',
            'eavs': 'C9a'
        },
        'Late': {
            'type': 'INTEGER',
            'eavs': 'C9b'
        },
        'Missing_Voter_Signature': {
            'type': 'INTEGER',
            'eavs': 'C9c'
        },
        'Missing_Witness_Signature': {
            'type': 'INTEGER',
            'eavs': 'C9d'
        },
        'Non_Matching_Voter_Signature': {
            'type': 'INTEGER',
            'eavs': 'C9e'
        },
        'Unofficial_Envelope': {
            'type': 'INTEGER',
            'eavs': 'C9f'
        },
        'Ballot_Missing_from_Envelope': {
            'type': 'INTEGER',
            'eavs': 'C9g'
        },
        'No_Secrecy_Envelope': {
            'type': 'INTEGER',
            'eavs': 'C9h'
        },
        'Multiple_Ballots_in_One_Envelope': {
            'type': 'INTEGER',
            'eavs': 'C9i'
        },
        'Envelope_Not_Sealed': {
            'type': 'INTEGER',
            'eavs': 'C9j'
        },
        'No_Postmark': {
            'type': 'INTEGER',
            'eavs': 'C9k'
        },
        'No_Resident_Address_on_Envelope': {
            'type': 'INTEGER',
            'eavs': 'C9l'
        },
        'Voter_Deceased': {
            'type': 'INTEGER',
            'eavs': 'C9m'
        },
        'Voter_Already_Voted': {
            'type': 'INTEGER',
            'eavs': 'C9n'
        },
        'Missing_Documentation': {
            'type': 'INTEGER',
            'eavs': 'C9o'
        },
        'Voter_Not_Eligible': {
            'type': 'INTEGER',
            'eavs': 'C9p'
        },
        'No_Ballot_Application': {
            'type': 'INTEGER',
            'eavs': 'C9q'
        }
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "mail_ballots_rejected")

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
    table = MailBallotsRejectedTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create mail_ballots_rejected table: {e}")
    finally:
        di.close()
