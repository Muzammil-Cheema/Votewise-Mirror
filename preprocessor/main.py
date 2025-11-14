import argparse
from psycopg2 import sql
from db_config import load_config, connect_db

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

    try:
        if args.recreate_db:
            recreate_db()

        print("")

        # Create DI container
        from data_injector import DataInjector
        di = DataInjector()

        # Import and run table creation scripts
        from tables import pollbook_deletions_table
        pollbook_deletions_table.main(di)
        from tables import mail_ballots_rejected_table
        mail_ballots_rejected_table.main(di)
        from tables import early_voting_state_comparison_table
        early_voting_state_comparison_table.main(di)
        from tables import active_voters_table
        active_voters_table.main(di)
        from tables import provisional_ballots_table
        provisional_ballots_table.main(di)
        from tables import voting_equipment_table
        voting_equipment_table.main(di)

        # Close DI resources
        di.close()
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