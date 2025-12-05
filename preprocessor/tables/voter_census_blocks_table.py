import json
from io import StringIO
import pandas as pd
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log

class VoterCensusBlocksTable(BaseTableCreator):
    def __init__(self, di: DataInjector):
        super().__init__(di, "voter_census_blocks")
        self.columns = {
            'Voter_ID': 'VARCHAR(10) PRIMARY KEY REFERENCES voter_registration(voter_id)',
            'GEOID': 'TEXT'
            # 'GEOID': 'TEXT REFERENCES census_blocks(GEOID)'
        }

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name} CASCADE"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {v}" for col, v in self.columns.items()])}
            )
        """

    def insert(self, cursor) -> None:
        voter_to_block = self.di.get_voter_census_blocks()
        if voter_to_block is None:
            log('-', "No voter census block data available to insert.")
            return

        # Filter out voters with no matched census block
        rows = [
            {'Voter_ID': voter_id, 'GEOID': geoid}
            for voter_id, geoid in voter_to_block.items()
            if geoid is not None
        ]

        df = pd.DataFrame(rows)

        buffer = StringIO()
        df.to_csv(buffer, index=False, header=False)
        buffer.seek(0)
        cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)

def main(di):
    table = VoterCensusBlocksTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create voter_census_blocks table: {e}")
    finally:
        di.close()
