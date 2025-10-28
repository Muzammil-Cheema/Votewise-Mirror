import psycopg2
import argparse
import pandas as pd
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
        print(f"ℹ️ Dropped database {db_name} if it existed.")

        cur.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(db_name)))
        print(f"✅ Created database {db_name}!")

def main():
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
        download_file(
            url="https://github.com/tonmcg/US_County_Level_Election_Results_08-24/raw/master/2024_US_County_Level_Presidential_Results.csv",
            filename="Election_2024.csv"
        )

        print("📥 Loading csv data into dataframes...")
        eavs_df = pd.read_excel("./data/2024_EAVS.xlsx")
        eavs_df = eavs_df.replace(["Data not available", "Does not apply", "Valid skip", "PENDING"], None)
        election_2024_df = pd.read_csv("./data/Election_2024.csv")


        if args.recreate_db:
            conn = connect_db(config)
            conn.autocommit = True
            recreate_db(conn, config)
            conn.close()

        print("")

        # Import and run table creation scripts
        from tables import create_pollbook_deletions_table
        create_pollbook_deletions_table.main(config, eavs_df)
        from tables import create_mail_ballots_rejected_table
        create_mail_ballots_rejected_table.main(config, eavs_df)
        from tables import create_early_voting_state_comparison_table
        create_early_voting_state_comparison_table.main(config, eavs_df)
        from tables import create_drop_box_state_comparison_table
        create_drop_box_state_comparison_table.main(config, eavs_df, election_2024_df)
        from tables import create_active_voters_table
        create_active_voters_table.main(config, eavs_df)

        # Run jOOQ code generation via gradle
        import subprocess
        print("\n🔄 Running jOOQ code generation...")
        result = subprocess.run(["./gradlew", "generateJooq"], cwd="../server", stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        if result.returncode == 0:
            print("✅ jOOQ code generation completed successfully!")
        else:
            print(result.returncode)
            print("❌ jOOQ code generation failed!")

    except Exception as e:
        print("❌ Database operation failed:", e)

if __name__ == "__main__":
    main()