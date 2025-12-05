import json
import io
import time
import shutil
import requests
import pandas as pd
from db_config import connect_db
from logger import log
import os

# this is just for florida btw

CENSUS_API_URL = "https://geocoding.geo.census.gov/geocoder/geographies/addressbatch"
BATCH_SIZE = 10000
MIN_BATCH_SIZE = 100
MAX_BATCH_SIZE = 10000
OUTPUT_FILE = './data/voter_census_blocks.json'
BACKUP_FILE = './data/voter_census_blocks.backup.json'
BACKUP_INTERVAL = 100  # batches between backups


def get_voter_addresses() -> pd.DataFrame:
    """
    Query voter addresses for voters who have not requested public records exemption.
    """
    query = """
        SELECT
            vr.voter_id,
            vr.residence_address_line_1,
            vr.residence_address_line_2,
            vr.residence_city,
            vr.residence_zipcode
        FROM voter_registration vr
        WHERE vr.requested_public_records_exemption = False
    """

    conn = connect_db()
    try:
        df = pd.read_sql_query(query, conn)  # type: ignore
        return df
    finally:
        conn.close()


def load_existing_results() -> dict:
    """Load existing results from JSON file if it exists."""
    if os.path.exists(OUTPUT_FILE):
        with open(OUTPUT_FILE, 'r') as f:
            return json.load(f)
    return {}


def save_results(results: dict):
    """Save results to JSON file."""
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    with open(OUTPUT_FILE, 'w') as f:
        json.dump(results, f, indent=2)


def sanitize_field(value) -> str:
    """Sanitize a field for CSV - remove problematic characters."""
    if pd.isna(value) or value is None:
        return ''
    s = str(value)
    # Remove newlines, carriage returns, tabs, and backslashes
    s = s.replace('\n', ' ').replace('\r', ' ').replace('\t', ' ').replace('\\', '')
    # Collapse multiple spaces
    s = ' '.join(s.split())
    return s


def vet_batch(df_batch: pd.DataFrame) -> list:
    """Check batch for problematic data and return list of issues."""
    issues = []
    for idx, row in df_batch.iterrows():
        row_issues = []

        if pd.isna(row['residence_address_line_1']) or not row['residence_address_line_1']:
            row_issues.append('empty address')
        if pd.isna(row['residence_city']) or not row['residence_city']:
            row_issues.append('empty city')
        if pd.isna(row['residence_zipcode']) or not row['residence_zipcode']:
            row_issues.append('empty zip')

        for field in ['residence_address_line_1', 'residence_address_line_2', 'residence_city']:
            val = str(row[field] or '')
            if '\n' in val or '\r' in val:
                row_issues.append(f'newline in {field}')

        if row_issues:
            issues.append((row['voter_id'], row_issues))

    return issues


def create_batch_csv(df_batch: pd.DataFrame) -> str:
    """Create CSV string for Census API batch submission (no header)."""
    lines = []
    for _, row in df_batch.iterrows():
        # Combine address lines
        address = sanitize_field(row['residence_address_line_1'])
        addr2 = sanitize_field(row['residence_address_line_2']) if row['residence_address_line_2'] else ''
        if addr2:
            address += ' ' + addr2

        # Format: unique_id, street_address, city, state, zip
        line = f"{row['voter_id']},{address},{sanitize_field(row['residence_city'])},FL,{sanitize_field(row['residence_zipcode'])}"
        lines.append(line)

    return '\n'.join(lines)


def parse_census_response(response_text: str) -> dict:
    """
    Parse Census API response and extract voter_id -> census_block mapping.
    Response format (CSV):
    unique_id, input_address, match_status, match_type, matched_address,
    coordinates, tiger_line_id, side, state_fips, county_fips, tract, block
    """
    results = {}

    for line in response_text.strip().split('\n'):
        if not line:
            continue

        # Parse CSV line (handle quoted fields)
        parts = []
        current = ''
        in_quotes = False
        for char in line:
            if char == '"':
                in_quotes = not in_quotes
            elif char == ',' and not in_quotes:
                parts.append(current.strip('"'))
                current = ''
            else:
                current += char
        parts.append(current.strip('"'))

        if len(parts) < 2:
            continue

        voter_id = parts[0]

        # Check if matched (index 2 is match status)
        if len(parts) > 2 and parts[2] == 'Match':
            # Census block is typically the last field (index 11)
            # Full GEOID = state(2) + county(3) + tract(6) + block(4) = 15 digits
            if len(parts) >= 12:
                state_fips = parts[8] if len(parts) > 8 else ''
                county_fips = parts[9] if len(parts) > 9 else ''
                tract = parts[10] if len(parts) > 10 else ''
                block = parts[11] if len(parts) > 11 else ''

                if state_fips and county_fips and tract and block:
                    census_block = f"{state_fips}{county_fips}{tract}{block}"
                    results[voter_id] = census_block
                else:
                    results[voter_id] = None
            else:
                results[voter_id] = None
        else:
            results[voter_id] = None

    return results


def geocode_batch(df_batch: pd.DataFrame) -> dict:
    """Send batch to Census API and return results."""
    csv_content = create_batch_csv(df_batch)
    content_size = len(csv_content.encode('utf-8'))

    files = {
        'addressFile': ('addresses.csv', io.StringIO(csv_content), 'text/csv')
    }
    data = {
        'benchmark': 'Public_AR_Current',
        'vintage': 'Current_Current'
    }

    response = requests.post(CENSUS_API_URL, files=files, data=data, timeout=300)

    if response.status_code != 200:
        log('-', f"API returned {response.status_code}")
        log('-', f"Response body: {response.text[:1000]}")
        log('-', f"Batch size: {content_size} bytes, {len(df_batch)} records")
        log('-', f"First few lines of CSV:\n{csv_content[:500]}")
        # Dump the failing batch for inspection
        with open('./data/failed_batch.csv', 'w', encoding='utf-8') as f:
            f.write(csv_content)
        log('-', f"Wrote failing batch to ./data/failed_batch.csv")
        response.raise_for_status()

    return parse_census_response(response.text)


def run():
    log('>', "Fetching voter addresses from database...", new_line=True)
    df = get_voter_addresses()
    total_voters = len(df)
    log('+', f"Retrieved {total_voters} voters")

    # Load existing results to resume
    results = load_existing_results()
    log('>', f"Loaded {len(results)} existing results")

    # Filter out already processed voter_ids
    processed_ids = set(results.keys())
    df['voter_id_str'] = df['voter_id'].astype(str)
    df_remaining = df[~df['voter_id_str'].isin(processed_ids)]

    remaining = len(df_remaining)
    log('>', f"Remaining to process: {remaining}")

    if remaining == 0:
        log('+', "All voters already processed!")
        return results

    # Adaptive batch size
    current_batch_size = BATCH_SIZE
    start_idx = 0
    recent_times = []  # Track recent batch times for ETA
    batch_count = 0
    error_retries = 0
    MAX_ERROR_RETRIES = 3

    while start_idx < remaining:
        end_idx = min(start_idx + current_batch_size, remaining)
        df_batch = df_remaining.iloc[start_idx:end_idx]

        processed_so_far = len(results)
        percent = (processed_so_far / total_voters) * 100

        log('>', f"Processing {len(df_batch)} records (batch size: {current_batch_size}, {percent:.1f}% complete)")

        try:
            batch_start = time.time()
            batch_results = geocode_batch(df_batch)
            batch_elapsed = time.time() - batch_start
            results.update(batch_results)

            matched = sum(1 for v in batch_results.values() if v is not None)
            log('+', f"Batch complete: {matched}/{len(batch_results)} matched in {batch_elapsed:.1f}s")

            # Track time per record for ETA calculation
            time_per_record = batch_elapsed / len(df_batch)
            recent_times.append(time_per_record)
            if len(recent_times) > 10:
                recent_times.pop(0)

            # Calculate ETA
            avg_time_per_record = sum(recent_times) / len(recent_times)
            records_remaining = remaining - (start_idx + len(df_batch))
            eta_seconds = records_remaining * avg_time_per_record

            if eta_seconds > 3600:
                eta_str = f"{eta_seconds / 3600:.1f} hours"
            elif eta_seconds > 60:
                eta_str = f"{eta_seconds / 60:.1f} minutes"
            else:
                eta_str = f"{eta_seconds:.0f} seconds"

            log('>', f"ETA: {eta_str} ({records_remaining:,} records remaining)")

            # Save after each batch
            save_results(results)
            batch_count += 1

            # Backup every 10 batches
            if batch_count % 10 == 0:
                timestamp = time.strftime('%Y%m%d_%H%M%S')
                backup_path = f'./data/voter_census_blocks_backup_{timestamp}.json'
                shutil.copy2(OUTPUT_FILE, backup_path)
                log('+', f"Backup saved to {backup_path}")

            # Success - try increasing batch size
            if current_batch_size < MAX_BATCH_SIZE:
                current_batch_size = min(current_batch_size * 2, MAX_BATCH_SIZE)
                log('>', f"Increasing batch size to {current_batch_size}")

            start_idx = end_idx

            # Be nice to the API
            time.sleep(1)

        except requests.exceptions.Timeout:
            log('-', f"Timeout with batch size {current_batch_size}")
            if current_batch_size > MIN_BATCH_SIZE:
                current_batch_size = max(current_batch_size // 2, MIN_BATCH_SIZE)
                log('>', f"Reducing batch size to {current_batch_size}, retrying...")
                time.sleep(5)
            else:
                log('-', "Already at minimum batch size, saving and stopping...")
                save_results(results)
                break

        except requests.exceptions.HTTPError as e:
            status_code = e.response.status_code if e.response else None
            if status_code and status_code >= 500 and error_retries < MAX_ERROR_RETRIES:
                error_retries += 1
                log('-', f"Server error {status_code}, retrying ({error_retries}/{MAX_ERROR_RETRIES})...")
                time.sleep(10)
                continue
            log('-', f"HTTP error: {e}")
            log('>', "Saving progress and stopping...")
            save_results(results)
            break

        except requests.RequestException as e:
            if error_retries < MAX_ERROR_RETRIES:
                error_retries += 1
                log('-', f"Request error: {e}, retrying ({error_retries}/{MAX_ERROR_RETRIES})...")
                time.sleep(10)
                continue
            log('-', f"API error: {e}")
            log('>', "Saving progress and stopping...")
            save_results(results)
            break

        # Reset error retries on success
        error_retries = 0

    # Final stats
    final_percent = (len(results) / total_voters) * 100
    matched_count = sum(1 for v in results.values() if v is not None)

    log('+', f"Complete! {len(results)}/{total_voters} processed ({final_percent:.1f}%)")
    log('+', f"Successfully matched: {matched_count} ({(matched_count/len(results))*100:.1f}% match rate)")
    log('+', f"Results saved to {OUTPUT_FILE}")

    return results


if __name__ == "__main__":
    run()
