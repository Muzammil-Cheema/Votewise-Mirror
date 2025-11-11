from io import StringIO
import pandas as pd
from create_table import BaseTableCreator
from data_injector import DataInjector

class VotingEquipmentTable(BaseTableCreator):
    def __init__(self, di: DataInjector):
        super().__init__(di, "voting_equipment")
    
    def get_drop_sql(self):
        return f"DROP TABLE IF EXISTS {self.table_name}"
    
    columns = {
        'FIPS_Code': {
            'type': 'TEXT',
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
        'Type': { # DRE no VVPAT, Optical Scan, etc.
            'type': 'TEXT',
            'eavs': None,
        },
        'Make_And_Model': { # From F3b_1, F3b_2, F3b_3... etc.
            'type': 'TEXT',
            'eavs': None,
        },
        'Quantity': {
            'type': 'INTEGER',
            'eavs': None,
        },
    }
    def get_create_sql(self):
        return f"""
            CREATE TABLE {self.table_name} (
                ID SERIAL PRIMARY KEY,
                {', '.join([f"{col} {v['type']}" for col, v in self.columns.items()])}
            )
        """
    
    def insert(self, cursor) -> None:
        # Define voting equipment types with their EAVS field prefixes
        # Each type has: type_name, presence_field, make_model_fields (b_1, b_2, b_3),
        # other_fields (b_1other, etc.), quantity_fields (c_1, c_2, c_3)
        equipment_types = [
            {
                'type_name': 'DRE no VVPAT',
                'prefix': 'F3',
                'presence_field': 'F3a',
            },
            {
                'type_name': 'DRE with VVPAT',
                'prefix': 'F4',
                'presence_field': 'F4a',
            },
            {
                'type_name': 'Ballot Marking Device',
                'prefix': 'F5',
                'presence_field': 'F5a',
            },
            {
                'type_name': 'Scanner',
                'prefix': 'F6',
                'presence_field': 'F6a',
            },
            {
                'type_name': 'Hand Count',
                'prefix': 'F7',
                'presence_field': 'F7a',
            },
            {
                'type_name': 'E-Poll Book',
                'prefix': 'F8',
                'presence_field': 'F8a',
            }
        ]

        df_orig = self.di.get_eavs_df(2024)

        # List to hold all normalized rows
        all_rows = []

        for _, row in df_orig.iterrows():
            fips_code = row.get('FIPSCode')
            jurisdiction_name = row.get('Jurisdiction_Name')
            state_full = row.get('State_Full')
            state_abbr = row.get('State_Abbr')

            # Process each equipment type
            for eq_type in equipment_types:
                prefix = eq_type['prefix']
                presence_field = eq_type['presence_field']
                type_name = eq_type['type_name']

                # Check if this jurisdiction uses this equipment type
                has_equipment = row.get(presence_field)
                if pd.notna(has_equipment) and (has_equipment == 1 or has_equipment == 'Yes'):
                    # Process up to 3 make/model entries per type
                    for i in range(1, 4):
                        make_model_field = f'{prefix}b_{i}'
                        make_model_other_field = f'{prefix}b_{i}other'
                        quantity_field = f'{prefix}c_{i}'

                        make_model_main = row.get(make_model_field)
                        make_model_other = row.get(make_model_other_field)
                        quantity = row.get(quantity_field)

                        # Only create a row if there's a make/model or quantity
                        if pd.notna(make_model_main) or pd.notna(make_model_other) or pd.notna(quantity):
                            # Build the make/model string
                            make_model_parts = []

                            # Check if main field says "Other (use text box to describe)"
                            # Note: "VALID SKIP" is already converted to None in eavs.py
                            if pd.notna(make_model_main) and str(make_model_main).strip():
                                main_str = str(make_model_main).strip()
                                # Skip if it says "Other" - use the "other" field instead
                                if "Other (use text box to describe)" not in main_str:
                                    make_model_parts.append(main_str)

                            if pd.notna(make_model_other) and str(make_model_other).strip():
                                make_model_parts.append(str(make_model_other).strip())

                            make_model = ' - '.join(make_model_parts) if make_model_parts else None

                            # Convert quantity to int if present
                            if pd.notna(quantity):
                                try:
                                    # Convert float to int first, then to Python int
                                    quantity = int(float(quantity))
                                except (ValueError, TypeError):
                                    quantity = None
                            else:
                                quantity = None

                            all_rows.append({
                                'FIPS_Code': fips_code,
                                'Jurisdiction_Name': jurisdiction_name,
                                'State_Full': state_full,
                                'State_Abbr': state_abbr,
                                'Type': type_name,
                                'Make_And_Model': make_model,
                                'Quantity': quantity
                            })

        # Convert to DataFrame
        df = pd.DataFrame(all_rows)

        # Convert Quantity column to nullable integer type to avoid .0 in CSV
        df['Quantity'] = df['Quantity'].astype('Int64')

        # Reorder columns to match the table schema
        column_order = list(self.columns.keys())
        df = df[column_order]

        if len(df) > 0:
            # Write to DB using COPY
            buffer = StringIO()
            df.to_csv(buffer, index=False, header=False)
            buffer.seek(0)

            # Specify columns explicitly to exclude the auto-generated ID column
            columns_str = ', '.join(column_order)
            cursor.copy_expert(f"COPY {self.table_name} ({columns_str}) FROM STDIN WITH CSV", buffer)

    def _decode_make_model(self, prefix: str, code: int) -> str:
        """
        Decode numeric make/model codes to their string representations.
        This is a placeholder - you may need to add actual mappings from the codebook.
        """
        # For now, return the code as a string
        # TODO: Add actual make/model mappings from EAVS codebook
        return f"Code_{code}"

def main(di):
    table = VotingEquipmentTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        print("❌ Failed to create voting_equipment table:", e)
    finally:
        di.close()