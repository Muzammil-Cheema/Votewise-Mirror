import argparse
from psycopg2 import sql
from db_config import load_config, connect_db
from logger import log

REBUILD_TABLES = False
GENERATE_JOOQ = True
GENERATE_ER = False

def recreate_db():
    conn = connect_db(root=True)
    db_name = load_config()["dbname"]
    with conn.cursor() as cur:
        cur.execute(sql.SQL("DROP DATABASE IF EXISTS {}").format(sql.Identifier(db_name)))
        log('>', f"Dropped database {db_name} if it existed.")

        cur.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(db_name)))
        log('+', f"Created database {db_name}!")

def main():
    parser = argparse.ArgumentParser(description="VoteWise data preprocessor")
    parser.add_argument("--recreate-db", action="store_true", help="Drop and recreate the database")
    args = parser.parse_args()

    try:
        if args.recreate_db:
            recreate_db()

        if REBUILD_TABLES:
            print()

            # Create DI container
            from data_injector import DataInjector
            di = DataInjector()

            # Import and run table creation scripts
            # Create normalized tables first (States -> Jurisdictions -> others)

            # Root normalized tables
            from tables import states_table
            states_table.main(di)
            from tables import jurisdictions_table
            jurisdictions_table.main(di)

            # Layer 1 tables
            from tables import active_voters_table
            active_voters_table.main(di)
            from tables import census_blocks_table
            census_blocks_table.main(di)
            from tables import cvap_table
            cvap_table.main(di)
            from tables import drop_box_state_comparison_table
            drop_box_state_comparison_table.main(di)
            from tables import early_voting_state_comparison_table
            early_voting_state_comparison_table.main(di)
            from tables import felony_voting_rights_table
            felony_voting_rights_table.main(di)
            from tables import mail_ballots_rejected_table
            mail_ballots_rejected_table.main(di)
            from tables import pollbook_deletions_table
            pollbook_deletions_table.main(di)
            from tables import provisional_ballots_table
            provisional_ballots_table.main(di)
            from tables import voter_registration_state_comparison_table
            voter_registration_state_comparison_table.main(di)
            from tables import voter_registration_table
            voter_registration_table.main(di)
            from tables import voting_equipment_table
            voting_equipment_table.main(di)

            # Layer 2 tables
            from tables import voter_census_blocks_table
            voter_census_blocks_table.main(di)

            # Close DI resources
            di.close()
        else:
            log('!', "Table recreation skipped")

        # Run jOOQ code generation via gradle
        if GENERATE_JOOQ:
            from scripts import generate_jooq
            generate_jooq.run()
        else:
            log('!', "JOOQ code generation skipped")

        # Generate ER diagram
        if GENERATE_ER:
            from scripts import generate_er_diagram
            generate_er_diagram.run()
        else:
            print()
            log('!', "ER code generation skipped")

    except Exception as e:
        log('-', f"Database operation failed: {e}")

if __name__ == "__main__":
    main()