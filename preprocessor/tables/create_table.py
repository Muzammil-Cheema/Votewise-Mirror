import psycopg2
from abc import ABC, abstractmethod

class BaseTableCreator(ABC):
    def __init__(self, conn, table_name: str):
        self.conn = conn
        self.table_name = table_name

    @abstractmethod
    def get_drop_sql(self) -> str:
        pass

    @abstractmethod
    def get_create_sql(self) -> str:
        pass

    @abstractmethod
    def insert(self, cursor, df) -> None:
        pass

    def execute(self, *args, **kwargs):
        try:
            if self.conn is None:
                raise ValueError("Database connection must be provided")

            with self.conn.cursor() as cur:
                print(f"✏️ Writing data into {self.table_name}...")
                # Drop
                cur.execute(self.get_drop_sql())

                # Create
                cur.execute(self.get_create_sql())

                # Insert
                self.insert(cur, *args, **kwargs)

            print(f"✅ Successfully wrote to {self.table_name}!")

        except Exception as e:
            print(f"❌ Failed to write to {self.table_name}: {e}")
            raise
