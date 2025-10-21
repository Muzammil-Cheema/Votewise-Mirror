import psycopg2
from abc import ABC, abstractmethod

class BaseTableCreator(ABC):
    def __init__(self, table_name: str):
        self.table_name = table_name

    @abstractmethod
    def get_drop_sql(self) -> str:
        pass

    @abstractmethod
    def get_create_sql(self) -> str:
        pass

    @abstractmethod
    def get_insert_sql(self, cursor, df) -> None:
        pass

    def execute(self, config, *args, **kwargs):
        try:
            # Connect to the VoteWise database
            conn = psycopg2.connect(
                dbname=config["dbname"],
                user=config["user"],
                password=config["password"],
                host=config["host"],
                port=config["port"]
            )
            conn.autocommit = True

            with conn.cursor() as cur:
                print(f"✏️ Writing data into {self.table_name}...")
                # Drop
                cur.execute(self.get_drop_sql())

                # Create
                cur.execute(self.get_create_sql())

                # Insert
                self.get_insert_sql(cur, *args, **kwargs)

            conn.close()
            print(f"✅ Successfully wrote to {self.table_name}!")

        except Exception as e:
            print(f"❌ Failed to write to {self.table_name}: {e}")
            raise
