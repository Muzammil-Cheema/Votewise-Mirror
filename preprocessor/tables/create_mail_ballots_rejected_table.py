from io import StringIO
from db_config import load_config
from tables.create_table import BaseTableCreator

class MailBallotsRejectedTable(BaseTableCreator):
    def __init__(self):
        super().__init__("mail_ballots_rejected")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                FIPSCode TEXT PRIMARY KEY,
                Jurisdiction_Name TEXT,
                State_Full TEXT,
                State_Abbr VARCHAR(2),
                C9a INTEGER,
                C9b INTEGER,
                C9c INTEGER,
                C9d INTEGER,
                C9e INTEGER,
                C9f INTEGER,
                C9g INTEGER,
                C9h INTEGER,
                C9i INTEGER,
                C9j INTEGER,
                C9k INTEGER,
                C9l INTEGER,
                C9m INTEGER,
                C9n INTEGER,
                C9o INTEGER,
                C9p INTEGER,
                C9q INTEGER
            )
        """
    
    def get_insert_sql(self, cursor, df) -> None:
        df_copy = df.copy()[[
            'FIPSCode', 'Jurisdiction_Name', 'State_Full', 'State_Abbr',
            'C9a', 'C9b', 'C9c', 'C9d', 'C9e', 'C9f', 'C9g', 'C9h', 'C9i',
            'C9j', 'C9k', 'C9l', 'C9m', 'C9n', 'C9o', 'C9p', 'C9q'
        ]]
        df_copy = df_copy.replace(["Data not available", "Does not apply"], None)
        buffer = StringIO()
        df_copy.to_csv(buffer, index=False, header=False)
        buffer.seek(0)
        cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)

def main(config, df):
    if df is None or df.empty:
        print("❌ Failed to write data: DataFrame is empty or None.")
        return
    table = MailBallotsRejectedTable()
    table.execute(config, df)

if __name__ == "__main__":
    config = load_config()
    main(config)
