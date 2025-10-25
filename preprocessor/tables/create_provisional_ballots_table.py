from io import StringIO
from tables.create_table import BaseTableCreator

class ProvisionalBallotsTable(BaseTableCreator):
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

    def __init__(self, conn):
        super().__init__(conn, "provisional_ballots")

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

    table = ProvisionalBallotsTable(conn)
    table.execute(df)

if __name__ == "__main__":
    from eavs import get_eavs
    from db_config import connect_db

    conn = connect_db()
    df = get_eavs()
    try:
        main(conn, df)
    except Exception as e:
        print("❌ Failed to create provisional_ballots table:", e)
    finally:
        conn.close()
