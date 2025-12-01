import json
from io import StringIO
import pandas as pd
from shapely.geometry import shape
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log

class CensusBlocksTable(BaseTableCreator):
    def __init__(self, di: DataInjector):
        super().__init__(di, "census_blocks")
        self.columns = {
            'GEOID': 'TEXT PRIMARY KEY',
            'Year': 'INTEGER',
            'Boundaries': 'JSONB',
            'Center_Lat': 'DOUBLE PRECISION',
            'Center_Lng': 'DOUBLE PRECISION'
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
        boundaries = self.di.get_census_block_geojson()
        year = 2020

        rows = []
        for feature in boundaries['features']:
            geoid = feature['properties']['GEOID20']
            geometry = feature['geometry']
            boundary_json = json.dumps(geometry)

            centroid = shape(geometry).centroid

            rows.append({
                'GEOID': geoid,
                'Year': year,
                'Boundaries': boundary_json,
                'Center_Lat': centroid.y,
                'Center_Lng': centroid.x
            })

        df = pd.DataFrame(rows)

        buffer = StringIO()
        df.to_csv(buffer, index=False, header=False)
        buffer.seek(0)
        cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)

def main(di):
    table = CensusBlocksTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create census blocks table: {e}")
    finally:
        di.close()
