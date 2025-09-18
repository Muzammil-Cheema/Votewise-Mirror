import json
import psycopg2

def load_config(path="config.json"):
    with open(path, 'r') as f:
        return json.load(f)

def reset_test_table():
    cfg = load_config()

    conn = psycopg2.connect(
        dbname="VoteWise",
        user=cfg["user"],
        password=cfg["password"],
        host="localhost",
        port=5432
    )
    cur = conn.cursor()

    # Drop old table
    cur.execute("DROP TABLE IF EXISTS test_table;")

    # Create new table
    cur.execute("""
        CREATE TABLE test_table (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            age INT
        );
    """)

    # Insert some test data
    sample_data = [
        ("Alice", 30),
        ("Bob", 25),
        ("Charlie", 35),
    ]
    cur.executemany("INSERT INTO test_table (name, age) VALUES (%s, %s);", sample_data)

    # Commit changes
    conn.commit()

    # Verify
    cur.execute("SELECT * FROM test_table;")
    for row in cur.fetchall():
        print(row)

    # Cleanup
    cur.close()
    conn.close()

if __name__ == "__main__":
    reset_test_table()
