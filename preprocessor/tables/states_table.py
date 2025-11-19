from io import StringIO
import json
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log

class StatesTable(BaseTableCreator):
    columns = {
        'State_Abbr': {
            'type': 'VARCHAR(2) PRIMARY KEY',
            'eavs': 'State_Abbr'
        },
        'State_Full': {
            'type': 'TEXT NOT NULL',
            'eavs': 'State_Full'
        },
        'Boundaries': {
            'type': 'JSONB',
            'eavs': None # Not sourced from EAVS
        }
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "states")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name} CASCADE"

    def get_create_sql(self) -> str:
        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {v['type']}" for col, v in self.columns.items()])}
            )
        """

    def insert(self, cursor) -> None:
        # Get dataframe from DI container (using latest year to extract state data)
        df = self.di.get_eavs_df(2024)

        # Copy source df to avoid modifying the original
        df_copy = df.copy()

        # Rename columns based on eavs mapping (only for columns that have eavs source)
        eavs_columns = {v['eavs']: k for k, v in self.columns.items() if v['eavs'] is not None}
        df_copy.rename(columns=eavs_columns, inplace=True)

        # Keep only the EAVS-sourced columns
        df_copy = df_copy[[k for k, v in self.columns.items() if v['eavs'] is not None]]

        # Get unique states only
        df_copy = df_copy.drop_duplicates(subset=['State_Abbr'])

        # Sort by state abbreviation for consistency
        df_copy = df_copy.sort_values('State_Abbr')

        # Map GeoJSON boundaries to states
        boundaries = self.di.get_state_geojson()['features']

        # Create a lookup from state full name to abbreviation
        state_lookup = dict(zip(df_copy['State_Full'], df_copy['State_Abbr']))

        # Map each boundary feature to its state name (using uppercase for matching)
        boundary_map = {}
        for feature in boundaries:
            state_name = feature['properties']['NAME'].upper()

            # Add state abbreviation to properties if we have a match
            if state_name in state_lookup:
                # Create a copy of the feature to avoid modifying the original
                feature_copy = json.loads(json.dumps(feature))
                feature_copy['properties']['STATE_ABBR'] = state_lookup[state_name]
                boundary_map[state_name] = json.dumps(feature_copy)
            else:
                # Store as-is if no match
                boundary_map[state_name] = json.dumps(feature)

        # Add boundaries to dataframe by matching State_Full with GeoJSON NAME
        df_copy['Boundaries'] = df_copy['State_Full'].map(boundary_map)

        # Write to DB
        buffer = StringIO()
        df_copy.to_csv(buffer, index=False, header=False)
        buffer.seek(0)
        cursor.copy_expert(f"COPY {self.table_name} FROM STDIN WITH CSV", buffer)

def main(di):
    table = StatesTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create states table: {e}")
    finally:
        di.close()
