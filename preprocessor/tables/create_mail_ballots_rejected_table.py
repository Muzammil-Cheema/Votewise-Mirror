from io import StringIO
from tables.create_table import BaseTableCreator

class MailBallotsRejectedTable(BaseTableCreator):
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

    def __init__(self, conn):
        super().__init__(conn, "mail_ballots_rejected")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {v['type']}" for col, v in self.columns.items()])}
            )
        """
    
    def insert(self, cursor, df) -> None:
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

def main(conn, df):
    if df is None or df.empty:
        print("❌ Failed to write data: DataFrame is empty or None.")
        return

    table = MailBallotsRejectedTable(conn)
    table.execute(df)

if __name__ == "__main__":
    from eavs import get_eavs
    from db_config import connect_db

    conn = connect_db()
    df = get_eavs()
    try:
        main(conn, df)
    except Exception as e:
        print("❌ Failed to create mail_ballots_rejected table:", e)
    finally:
        conn.close()
