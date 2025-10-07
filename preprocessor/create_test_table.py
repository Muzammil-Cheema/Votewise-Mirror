import psycopg2
from db_config import load_config

def main(config):
    """Create a test table with sample data"""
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
            cur.execute("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables
                    WHERE table_name = 'test_table'
                )
            """)
            table_exists = cur.fetchone()[0]

            # Create test table
            cur.execute("""
                CREATE TABLE IF NOT EXISTS test_table (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(100),
                    value INTEGER,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            print("✅ Created test_table")

            # Insert sample data only if table was just created
            if not table_exists:
                cur.execute("""
                    INSERT INTO test_table (name, value) VALUES
                    ('Sample 1', 100),
                    ('Sample 2', 200),
                    ('Sample 3', 300)
                """)
                print("✅ Inserted test data")
            else:
                print("➡️ Skipped test data insertion (table already existed)")

        conn.close()

    except Exception as e:
        print(f"❌ Failed to create test table: {e}")

if __name__ == "__main__":
    config = load_config()
    main(config)
