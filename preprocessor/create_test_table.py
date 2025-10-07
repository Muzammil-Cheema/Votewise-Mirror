import psycopg2
from db_config import load_config

def main(config):
    TABLE_NAME = 'test_table'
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
            # Check if table already exists
            cur.execute(f"""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables
                    WHERE table_name = '{TABLE_NAME}'
                )
            """)
            table_exists = cur.fetchone()[0]

            # Create test table
            cur.execute(f"""
                CREATE TABLE IF NOT EXISTS {TABLE_NAME} (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(100),
                    value INTEGER,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            print(f"✅ Created {TABLE_NAME}")

            # Insert sample data only if table was just created
            if not table_exists:
                cur.execute(f"""
                    INSERT INTO {TABLE_NAME} (name, value) VALUES
                    ('Sample 1', 100),
                    ('Sample 2', 200),
                    ('Sample 3', 300)
                """)
                print("✅ Inserted test data")
            else:
                print("➡️ Skipped test data insertion (table already existed)")

        conn.close()

    except Exception as e:
        print(f"❌ Failed to create {TABLE_NAME}: {e}")

if __name__ == "__main__":
    config = load_config()
    main(config)
