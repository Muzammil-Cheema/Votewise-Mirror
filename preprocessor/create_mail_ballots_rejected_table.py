import psycopg2
from io import StringIO
from db_config import load_config

def main(config, df_original):
    TABLE_NAME = 'mail_ballots_rejected'
    print(f"✏️ Writing to {TABLE_NAME}...")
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
            # Drop the table if it exists
            cur.execute(f"DROP TABLE IF EXISTS {TABLE_NAME}")

            # Create test table
            cur.execute(f"""
                CREATE TABLE IF NOT EXISTS {TABLE_NAME} (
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
            """)

            df = df_original.copy()[[
                'FIPSCode', 'Jurisdiction_Name', 'State_Full', 'State_Abbr',
                'C9a', 'C9b', 'C9c', 'C9d', 'C9e', 'C9f', 'C9g', 'C9h', 'C9i',
                'C9j', 'C9k', 'C9l', 'C9m', 'C9n', 'C9o', 'C9p', 'C9q'
            ]]

            # Replace non-numeric values with NULL
            df = df.replace(["Data not available", "Does not apply"], None)

            buffer = StringIO()
            df.to_csv(buffer, index=False, header=False)
            buffer.seek(0)
            cur.copy_expert(f"COPY {TABLE_NAME} FROM STDIN WITH CSV", buffer)
            print(f"✅ Wrote data to {TABLE_NAME}!")
            
        conn.close()

    except Exception as e:
        print(f"❌ Failed to write data to {TABLE_NAME}: {e}")

if __name__ == "__main__":
    config = load_config()
    main(config)
