"""Verify the Scarlett source deposit against its two published inventories."""
import hashlib
import json
import sys
from pathlib import Path

def read(path):
    return json.loads(path.read_text(encoding="utf-8"))

def index(rows):
    result = {row["path"]: row for row in rows}
    if len(rows) != len(result):
        raise ValueError("Repeated path in an inventory")
    return result

def verify(directory):
    name = "deposit-manifest.json"
    deposit = read(directory / name)
    historical = read(directory / "MANIFEST.json")
    files = index(deposit["files"])
    original = index(historical["files"])
    if deposit["historical_manifest"] != "MANIFEST.json" or deposit["algorithm"] != "SHA-256":
        raise ValueError("Unrecognized inventory reference or digest algorithm")
    actual = {p.relative_to(directory).as_posix(): p for p in directory.rglob("*") if p.is_file()}
    actual.pop(name)
    if actual.keys() != files.keys():
        raise ValueError(f"File list differs. Missing: {sorted(files.keys()-actual.keys())}. Additional: {sorted(actual.keys()-files.keys())}.")
    for path, entry in actual.items():
        data = entry.read_bytes()
        reference = files[path]
        identity = len(data), hashlib.sha256(data).hexdigest()
        if reference["historical_payload"] is not (path in original):
            raise ValueError(f"Historical classification differs for {path}")
        if identity != (reference["bytes"], reference["sha256"]):
            raise ValueError(f"Deposit identity differs for {path}")
        if path in original and identity != (original[path]["bytes"], original[path]["sha256"]):
            raise ValueError(f"Historical identity differs for {path}")
    outside = sorted(original.keys()-files.keys())
    counts = {"deposit_files":len(files), "historical_files":len(original),
              "historical_files_present":len(original)-len(outside), "historical_files_outside_deposit":len(outside)}
    if (historical["payload_count"] != len(original) or counts != deposit["counts"]
            or outside != deposit["historical_paths_outside_deposit"]):
        raise ValueError("Historical reconciliation or inventory counts differ")
    return counts

if __name__ == "__main__":
    directory = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/"publications/scarlett/method"
    print(json.dumps(verify(directory), indent=2))

