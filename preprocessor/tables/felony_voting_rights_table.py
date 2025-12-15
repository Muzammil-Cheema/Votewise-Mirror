from io import StringIO
from create_table import BaseTableCreator
from data_injector import DataInjector
from logger import log

# Mapping from raw felony voting rights strings to enum values
ENUM_MAP = {
    "No Restrictions": "NO_RESTRICTIONS",
    "Prison Only": "PRISON_ONLY",
    "Prison, Parole, And Probation": "PRISON_PAROLE_PROBATION",
    "Prison, Parole, Probation, And Post-Sentence": "POST_SENTENCE"
}

VALID_ENUMS = set(ENUM_MAP.values())


class FelonyVotingRightsTable(BaseTableCreator):
    columns = {
        'State_Abbr': 'VARCHAR(2) PRIMARY KEY REFERENCES states(State_Abbr)',
        'Felony_Voting_Rights': 'felony_voting_rights_enum NOT NULL',
        'Total_Disenfranchised_Voters': 'INTEGER'
    }

    def __init__(self, di: DataInjector):
        super().__init__(di, "felony_voting_rights")

    def get_drop_sql(self) -> str:
        return f"""
            DROP TABLE IF EXISTS {self.table_name};
            DROP TYPE IF EXISTS felony_voting_rights_enum CASCADE;
        """

    def get_create_sql(self) -> str:
        enum_sql = """
        DO $$
        BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'felony_voting_rights_enum') THEN
                CREATE TYPE felony_voting_rights_enum AS ENUM (
                    'NO_RESTRICTIONS',
                    'PRISON_ONLY',
                    'PRISON_PAROLE_PROBATION',
                    'POST_SENTENCE'
                );
            END IF;
        END$$;
        """

        table_sql = f"""
            CREATE TABLE {self.table_name} (
                {', '.join([f"{col} {v}" for col, v in self.columns.items()])}
            );
        """
        return enum_sql + "\n" + table_sql

    def insert(self, cursor) -> None:
        df = self.di.get_felony_voting_rights_df()

        if df is None or df.empty:
            log('X', "Felony voting rights dataframe is empty or missing")
            return

        df_copy = df.copy()
        df_copy.rename(columns={
            'state_abbr': 'State_Abbr',
            'felony_voting_rights': 'Felony_Voting_Rights',
            'total_disenfranchised_felons': 'Total_Disenfranchised_Voters'
        }, inplace=True)

        # Filter out unwanted states
        df_copy = df_copy[~df_copy["State_Abbr"].isin(["AK", "HI"])]

        # Map raw strings to enum values
        df_copy["Felony_Voting_Rights"] = df_copy["Felony_Voting_Rights"].map(ENUM_MAP)

        # Validate enum mapping
        unmapped = df_copy[df_copy["Felony_Voting_Rights"].isna()]
        if not unmapped.empty:
            states = unmapped["State_Abbr"].tolist()
            raw_values = unmapped["Felony_Voting_Rights"].unique()
            log('-',f"Unmapped felony voting rights for states {states}. \n"
                    f"Allowed values: {list(ENUM_MAP.keys())}")
            return

        # Validate enum integrity
        invalid = df_copy.loc[~df_copy["Felony_Voting_Rights"].isin(VALID_ENUMS)]
        if not invalid.empty:
            log('X',f"Invalid enum values detected: {invalid['Felony_Voting_Rights'].unique()}")
            return

        df_copy = df_copy[[
            'State_Abbr',
            'Felony_Voting_Rights',
            'Total_Disenfranchised_Voters'
        ]]

        # Insert via COPY
        buffer = StringIO()
        df_copy.to_csv(buffer, index=False, header=False)
        buffer.seek(0)

        try:
            cursor.copy_expert(
                f"COPY {self.table_name} FROM STDIN WITH CSV",
                buffer
            )
        except Exception as e:
            log('X', f"Failed to insert Felony Voting Rights table: {e}")


def main(di):
    table = FelonyVotingRightsTable(di)
    table.execute()


if __name__ == "__main__":
    di = DataInjector()
    try:
        main(di)
    except Exception as e:
        log('X', f"Fatal error creating Felony Voting Rights table: {e}")
    finally:
        di.close()
