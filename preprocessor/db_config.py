import json
import os
import psycopg2
from logger import log

def load_config(path="config.json"):
    # Default configuration
    default_config = {
        "root_dbname": "postgres",
        "dbname": "VoteWise",
        "user": "postgres",
        "password": "password",
        "host": "localhost",
        "port": 5432
    }
    if not os.path.exists(path):
        # Create default config file if it doesn't exist
        with open(path, 'w') as f:
            json.dump(default_config, f, indent=4)
        log('+', f"Created default config file at {path}\n")
        return default_config

    with open(path, 'r') as f:
        return json.load(f)

def connect_db(root=False):
    config = load_config()
    conn = psycopg2.connect(
        dbname=config["root_dbname"] if root else config["dbname"],
        user=config["user"],
        password=config["password"],
        host=config["host"],
        port=config["port"]
    )
    conn.autocommit = True
    return conn
