from abc import ABC, abstractmethod
from data_injector import DataInjector

class BaseTableCreator(ABC):
    def __init__(self, di: DataInjector, table_name: str):
        """
        Initialize table creator with dependency injector.

        Args:
            di: DataInjector instance for accessing connections and data
            table_name: Name of the table to create
        """
        self.di = di
        self.table_name = table_name

    def get_drop_sql(self):
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self):
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {dtype}" for col, dtype in self.columns.items()])}
            )
        """

    @abstractmethod
    def insert(self, cursor) -> None:
        """
        Insert data into the table.

        Args:
            cursor: Database cursor
        """
        pass

    def execute(self):
        """
        Execute table creation and data insertion.
        """
        try:
            conn = self.di.get_conn()
            if conn is None:
                raise ValueError("Database connection must be provided")

            with conn.cursor() as cur:
                print(f"✏️ Writing data into {self.table_name}...")
                # Drop table only on first execution
                cur.execute(self.get_drop_sql())

                # Create table
                cur.execute(self.get_create_sql())

                # Insert data
                self.insert(cur)

            conn.commit()
            print(f"✅ Successfully wrote data to {self.table_name}!")

        except Exception as e:
            print(f"❌ Failed to write data to {self.table_name}: {e}")
            raise
