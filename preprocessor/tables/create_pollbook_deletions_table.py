from io import StringIO
from tables.create_table import BaseTableCreator

class PollbookDeletionsTable(BaseTableCreator):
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

    def __init__(self, conn):
        super().__init__(conn, "pollbook_deletions")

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

    table = PollbookDeletionsTable(conn)
    table.execute(df)

if __name__ == "__main__":
    from eavs import get_eavs
    from db_config import connect_db

    conn = connect_db()
    df = get_eavs()
    try:
        main(conn, df)
    except Exception as e:
        print("❌ Failed to create pollbook_deletions table:", e)
    finally:
        conn.close()
