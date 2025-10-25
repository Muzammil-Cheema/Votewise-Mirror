import argparse
from psycopg2 import sql
from db_config import load_config, connect_db
from eavs import get_eavs

def recreate_db():
    conn = connect_db(root=True)
    db_name = load_config()["dbname"]
    with conn.cursor() as cur:
        cur.execute(sql.SQL("DROP DATABASE IF EXISTS {}").format(sql.Identifier(db_name)))
        print(f"ℹ️ Dropped database {db_name} if it existed.")

        cur.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(db_name)))
        print(f"✅ Created database {db_name}!")

def main():
    parser = argparse.ArgumentParser(description="VoteWise data preprocessor")
    parser.add_argument("--recreate-db", action="store_true", help="Drop and recreate the database")
    args = parser.parse_args()

    df = get_eavs()
    try:
        if args.recreate_db:
            recreate_db()

        print("")

        conn = connect_db()
        # Import and run table creation scripts
        from tables import create_pollbook_deletions_table
        create_pollbook_deletions_table.main(conn, df)
        from tables import create_mail_ballots_rejected_table
        create_mail_ballots_rejected_table.main(conn, df)
        from tables import create_early_voting_state_comparison_table
        create_early_voting_state_comparison_table.main(conn, df)
        from tables import create_active_voters_table
        create_active_voters_table.main(conn, df)
        from tables import create_provisional_ballots_table
        create_provisional_ballots_table.main(conn, df)
        conn.close()

        # Run jOOQ code generation via gradle
        import subprocess, platform
        print("\n🔄 Running jOOQ code generation...")
        gradlew = "gradlew.bat" if platform.system() == "Windows" else "./gradlew"
        result = subprocess.run([gradlew, "generateJooq"], cwd="../server", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        if result.returncode == 0:
            print("✅ jOOQ code generation completed successfully!")
        else:
            print("❌ jOOQ code generation failed!")

    except Exception as e:
        print("❌ Database operation failed:", e)

if __name__ == "__main__":
    main()
