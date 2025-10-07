import psycopg2
import argparse
from psycopg2 import sql
from db_config import load_config
from download_eavs import download_file

def connect_db(config):
    conn = psycopg2.connect(
        dbname=config["root_dbname"],
        user=config["user"],
        password=config["password"],
        host=config["host"],
        port=config["port"]
    )
    conn.autocommit = True
    return conn

def recreate_db(conn, config):
    db_name = config["dbname"]
    with conn.cursor() as cur:
        cur.execute(sql.SQL("DROP DATABASE IF EXISTS {}").format(sql.Identifier(db_name)))
        print(f"Dropped database {db_name} if it existed.")

        cur.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(db_name)))
        print(f"Created database {db_name}.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="VoteWise data preprocessor")
    parser.add_argument("--recreate-db", action="store_true", help="Drop and recreate the database")
    args = parser.parse_args()

    config = load_config()
    try:
        download_file(
            url="https://www.eac.gov/sites/default/files/2025-06/2024_EAVS_Codebook.xlsx",
            filename="2024_EAVS_Codebook.xlsx"
        )
        download_file(
            url="https://www.eac.gov/sites/default/files/2025-06/2024_EAVS_for_Public_Release_V1_xlsx.xlsx",
            filename="2024_EAVS.xlsx"
        )

        if args.recreate_db:
            conn = connect_db(config)
            conn.autocommit = True
            recreate_db(conn, config)
            conn.close()

        # Import and run table creation scripts
        import create_test_table
        create_test_table.main(config)

    except Exception as e:
        print("❌ Database operation failed:", e)
