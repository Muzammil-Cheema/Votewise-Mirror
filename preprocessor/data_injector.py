class DataInjector:
    """
    Dependency injection container for managing expensive resources.
    Provides lazy loading and caching for database connections and data files.
    """
    def __init__(self):
        self._conn = None
        self._dataframes = {}  # Cache dataframes by year

    def get_conn(self):
        """
        Get database connection, create once and reuse.
        Returns: psycopg2 connection object
        """
        if self._conn is None:
            from db_config import connect_db
            self._conn = connect_db()
        return self._conn

    def get_eavs_df(self, year: int):
        """
        Get EAVS dataframe for a specific year, load once and cache.
        Args:
            year: Election year (e.g., 2016, 2020, 2024)
        Returns: pandas DataFrame with EAVS data
        """
        if year not in self._dataframes:
            print(f"📥 Loading {year} EAVS data...")
            from eavs import get_eavs
            self._dataframes[year] = get_eavs(year)
            print(f"✅ {year} EAVS data loaded and cached")
        return self._dataframes[year]

    def close(self):
        """Clean up resources - close connection and clear caches"""
        if self._conn:
            self._conn.close()
            self._conn = None
        self._dataframes.clear()
