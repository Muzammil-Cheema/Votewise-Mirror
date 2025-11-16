import subprocess
import os
from db_config import load_config
from data_injector import download_file

# SchemaSpy and PostgreSQL JDBC driver versions/URLs
SCHEMASPY_VERSION = "7.0.2"
SCHEMASPY_JAR = f"schemaspy-app.jar"
SCHEMASPY_URL = f"https://github.com/schemaspy/schemaspy/releases/download/v{SCHEMASPY_VERSION}/{SCHEMASPY_JAR}"

POSTGRES_JDBC_VERSION = "42.7.8"
POSTGRES_JDBC_JAR = f"postgresql-{POSTGRES_JDBC_VERSION}.jar"
POSTGRES_JDBC_URL = f"https://jdbc.postgresql.org/download/{POSTGRES_JDBC_JAR}"

def run():
    print("\n[>] Running ER diagram generation with SchemaSpy...")

    # Get script directory
    script_dir = os.path.dirname(os.path.abspath(__file__))

    # Paths for JAR files
    schemaspy_path = os.path.join(script_dir, SCHEMASPY_JAR)
    jdbc_path = os.path.join(script_dir, POSTGRES_JDBC_JAR)

    # Download JARs if needed
    download_file(SCHEMASPY_URL, schemaspy_path)
    download_file(POSTGRES_JDBC_URL, jdbc_path)

    # Load database configuration
    config = load_config()

    # Output directory
    output_dir = os.path.join(os.path.dirname(script_dir), "data", "schemaspy")
    os.makedirs(output_dir, exist_ok=True)

    # Run SchemaSpy
    print(f"[>] Generating ER diagram...")
    result = subprocess.run(
        [
            "java", "-jar", schemaspy_path,
            "-t", "pgsql",
            "-db", config['dbname'],
            "-host", config['host'],
            "-port", str(config['port']),
            "-u", config['user'],
            "-p", config['password'],
            "-o", output_dir,
            "-dp", jdbc_path,
            "-s", "public",
            "-vizjs"
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )

    if result.returncode == 0:
        print(f"\n[+] ER diagram generated successfully!")
        print(f"[>] Open {os.path.join(output_dir, 'index.html')} in your browser")
    else:
        print("\n[-] ER diagram generation failed!")

    return result.returncode

if __name__ == "__main__":
    exit(run())
