import json
import os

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
        print(f"Created default config file at {path}")
        return default_config

    with open(path, 'r') as f:
        return json.load(f)