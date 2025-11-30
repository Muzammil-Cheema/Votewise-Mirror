from io import StringIO
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log

class FloridaVoterRegistrationTable(BaseTableCreator):
    columns = {
        'Voter_ID': {
            'type': 'VARCHAR(10) PRIMARY KEY',
            'protected': True
        },
        'fips_code': {
            'type': 'TEXT',
            'protected': False
        },
        'year': {
            'type': 'INTEGER',
            'protected': False
        },
        'Name_Last': {
            'type': 'VARCHAR(30)',
            'protected': True
        },
        'Name_Suffix': {
            'type': 'VARCHAR(5)',
            'protected': True
        },
        'Name_First': {
            'type': 'VARCHAR(30)',
            'protected': True
        },
        'Name_Middle': {
            'type': 'VARCHAR(30)',
            'protected': True
        },
        'Requested_Public_Records_Exemption': {
            'type': 'BOOLEAN',
            'protected': False
        },
        'Residence_Address_Line_1': {
            'type': 'VARCHAR(50)',
            'protected': True
        },
        'Residence_Address_Line_2': {
            'type': 'VARCHAR(40)',
            'protected': True
        },
        'Residence_City': {
            'type': 'VARCHAR(40)',
            'protected': True
        },
        'Residence_State': {
            'type': 'VARCHAR(2)',
            'protected': True
        },
        'Residence_Zipcode': {
            'type': 'VARCHAR(10)',
            'protected': True
        },
        'Mailing_Address_Line_1': {
            'type': 'VARCHAR(40)',
            'protected': True
        },
        'Mailing_Address_Line_2': {
            'type': 'VARCHAR(40)',
            'protected': True
        },
        'Mailing_Address_Line_3': {
            'type': 'VARCHAR(40)',
            'protected': True
        },
        'Mailing_City': {
            'type': 'VARCHAR(40)',
            'protected': True
        },
        'Mailing_State': {
            'type': 'VARCHAR(2)',
            'protected': True
        },
        'Mailing_Zipcode': {
            'type': 'VARCHAR(12)',
            'protected': True
        },
        'Mailing_Country': {
            'type': 'VARCHAR(40)',
            'protected': True
        },
        'Gender': {
            'type': 'VARCHAR(1)',
            'protected': True,
            'check': "CHECK (Gender IN ('F', 'M', 'U'))"
        },
        'Race': {
            'type': 'VARCHAR(1)',
            'protected': True
        },
        'Birth_Date': {
            'type': 'DATE',
            'protected': True
        },
        'Registration_Date': {
            'type': 'DATE',
            'protected': True
        },
        'Party_Affiliation': {
            'type': 'VARCHAR(3)',
            'protected': True
        },
        'Precinct': {
            'type': 'VARCHAR(6)',
            'protected': True
        },
        'Precinct_Group': {
            'type': 'VARCHAR(3)',
            'protected': True
        },
        'Precinct_Split': {
            'type': 'VARCHAR(6)',
            'protected': True
        },
        'Precinct_Suffix': {
            'type': 'VARCHAR(3)',
            'protected': True
        },
        'Voter_Status': {
            'type': 'VARCHAR(3)',
            'protected': False,
            'check': "CHECK (Voter_Status IN ('ACT', 'INA'))"
        },
        'Congressional_District': {
            'type': 'VARCHAR(3)',
            'protected': True
        },
        'House_District': {
            'type': 'VARCHAR(3)',
            'protected': True
        },
        'Senate_District': {
            'type': 'VARCHAR(3)',
            'protected': True
        },
        'County_Commission_District': {
            'type': 'VARCHAR(3)',
            'protected': True
        },
        'School_Board_District': {
            'type': 'VARCHAR(2)',
            'protected': True
        }
    }

    county_codes = {
        "ALA": "Alachua",
        "BAK": "Baker",
        "BAY": "Bay",
        "BRA": "Bradford",
        "BRE": "Brevard",
        "BRO": "Broward",
        "CAL": "Calhoun",
        "CHA": "Charlotte",
        "CIT": "Citrus",
        "CLA": "Clay",
        "CLL": "Collier",
        "CLM": "Columbia",
        "DAD": "Miami-Dade",
        "DES": "Desoto",
        "DIX": "Dixie",
        "DUV": "Duval",
        "ESC": "Escambia",
        "FLA": "Flagler",
        "FRA": "Franklin",
        "GAD": "Gadsden",
        "GIL": "Gilchrist",
        "GLA": "Glades",
        "GUL": "Gulf",
        "HAM": "Hamilton",
        "HAR": "Hardee",
        "HEN": "Hendry",
        "HER": "Hernando",
        "HIG": "Highlands",
        "HIL": "Hillsborough",
        "HOL": "Holmes",
        "IND": "Indian River",
        "JAC": "Jackson",
        "JEF": "Jefferson",
        "LAF": "Lafayette",
        "LAK": "Lake",
        "LEE": "Lee",
        "LEO": "Leon",
        "LEV": "Levy",
        "LIB": "Liberty",
        "MAD": "Madison",
        "MAN": "Manatee",
        "MRN": "Marion",
        "MRT": "Martin",
        "MON": "Monroe",
        "NAS": "Nassau",
        "OKA": "Okaloosa",
        "OKE": "Okeechobee",
        "ORA": "Orange",
        "OSC": "Osceola",
        "PAL": "Palm Beach",
        "PAS": "Pasco",
        "PIN": "Pinellas",
        "POL": "Polk",
        "PUT": "Putnam",
        "SAN": "Santa Rosa",
        "SAR": "Sarasota",
        "SEM": "Seminole",
        "STJ": "St. Johns",
        "STL": "St. Lucie",
        "SUM": "Sumter",
        "SUW": "Suwannee",
        "TAY": "Taylor",
        "UNI": "Union",
        "VOL": "Volusia",
        "WAK": "Wakulla",
        "WAL": "Walton",
        "WAS": "Washington"
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "voter_registration")

    def get_drop_sql(self) -> str:
        return f"DROP TABLE IF EXISTS {self.table_name}"

    def get_create_sql(self) -> str:
        # Build column definitions with check constraints
        col_defs = []
        for col, config in self.columns.items():
            col_def = f"{col} {config['type']}"
            if 'check' in config:
                col_def += f" {config['check']}"
            col_defs.append(col_def)

        return f"""
            CREATE TABLE {self.table_name} (
                {', '.join(col_defs)},
                FOREIGN KEY (fips_code, year) REFERENCES jurisdictions(fips_code, year)
            )
        """

    def insert(self, cursor) -> None:
        import pandas as pd
        import os

        # Ensure voter registration data is downloaded
        self.di.get_voter_registration()

        # Get FIPS code mapping from database
        cursor.execute("""
            SELECT DISTINCT fips_code, jurisdiction_name
            FROM jurisdictions
            WHERE state_abbr = 'FL' AND year = 2024
        """)
        fips_mapping = {row[1].upper(): row[0] for row in cursor.fetchall()}

        log('>', f"Found {len(fips_mapping)} jurisdictions in database")

        # Process each county file
        for county_code, county_name in self.county_codes.items():
            tsv_path = f"data/florida_voter_registration/VoterDetail/{county_code}_20251014.txt"

            if not os.path.exists(tsv_path):
                log('!', f"File not found: {tsv_path}")
                continue

            # Map county name to FIPS code
            jurisdiction_lookup = f"{county_name.upper()} COUNTY"
            if jurisdiction_lookup not in fips_mapping:
                log('!', f"Could not find FIPS code for '{county_name}' (tried '{jurisdiction_lookup}')")
                continue

            fips_code = fips_mapping[jurisdiction_lookup]
            log('>', f"Processing {county_name} County ({county_code}) - FIPS: {fips_code}...")

            # Define column names based on the data format
            column_names = [
                'County_Code', 'Voter_ID', 'Name_Last', 'Name_Suffix', 'Name_First', 'Name_Middle',
                'Requested_Public_Records_Exemption',
                'Residence_Address_Line_1', 'Residence_Address_Line_2',
                'Residence_City', 'Residence_State', 'Residence_Zipcode',
                'Mailing_Address_Line_1', 'Mailing_Address_Line_2', 'Mailing_Address_Line_3',
                'Mailing_City', 'Mailing_State', 'Mailing_Zipcode', 'Mailing_Country',
                'Gender', 'Race', 'Birth_Date', 'Registration_Date', 'Party_Affiliation',
                'Precinct', 'Precinct_Group', 'Precinct_Split', 'Precinct_Suffix',
                'Voter_Status', 'Congressional_District', 'House_District', 'Senate_District',
                'County_Commission_District', 'School_Board_District',
                'Daytime_Area_Code', 'Daytime_Phone_Number', 'Daytime_Phone_Extension', 'Email_Address'
            ]

            # Read TSV file
            df = pd.read_csv(tsv_path, sep='\t', header=None, names=column_names, dtype=str, keep_default_na=False)

            # Add fips_code, and year
            df['fips_code'] = fips_code
            df['year'] = 2024

            # Convert date columns from MM/DD/YYYY to YYYY-MM-DD
            for date_col in ['Birth_Date', 'Registration_Date']:
                df[date_col] = pd.to_datetime(df[date_col], format='%m/%d/%Y', errors='coerce').dt.strftime('%Y-%m-%d')

            # Convert Y/N to boolean
            df['Requested_Public_Records_Exemption'] = df['Requested_Public_Records_Exemption'].map({'Y': True, 'N': False})

            # Replace empty strings with None for proper NULL handling
            df = df.replace('', None)

            # Select only the columns that match our table schema (excluding extra phone/email fields and County_Code)
            output_columns = [col for col in self.columns.keys()]
            df_output = df[output_columns]

            # Write to database using COPY
            buffer = StringIO()
            df_output.to_csv(buffer, index=False, header=False, na_rep='\\N')
            buffer.seek(0)

            cursor.copy_expert(
                f"COPY {self.table_name} FROM STDIN WITH (FORMAT CSV, NULL '\\N')",
                buffer
            )

            log('+', f"Loaded {len(df_output)} records from {county_name} County")


def main(di):
    table = FloridaVoterRegistrationTable(di)
    table.execute()

if __name__ == "__main__":
    from data_injector import DataInjector

    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('-', f"Failed to create voter_registration table: {e}")
    finally:
        di.close()
