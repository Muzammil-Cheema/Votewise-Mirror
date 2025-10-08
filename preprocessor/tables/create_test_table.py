from db_config import load_config
from tables.create_table import BaseTableCreator

class TestTable(BaseTableCreator):
    def __init__(self):
        super().__init__("test_table")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100),
                value INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """

    def get_insert_sql(self, cursor) -> None:
        cursor.execute(f"""
            INSERT INTO {self.table_name} (name, value) VALUES
            ('Sample 1', 100),
            ('Sample 2', 200),
            ('Sample 3', 300)
        """)

def main(config):
    table = TestTable()
    table.execute(config)

if __name__ == "__main__":
    config = load_config()
    main(config)
