# SPDX-License-Identifier: LicenseRef-Scarlett-Personal
"""Build the editable Scarlett Personal source distribution with Python 3."""
import csv
import json
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

MODULES = ("core", "science", "mathematics", "engineering", "cryptography", "statistics", "quality-assurance")
NOTICE = """## Scarlett Personal source licence

Copyright © 2026 Kirtus Justus, publishing as Scarlett. SPDX-License-Identifier: LicenseRef-Scarlett-Personal.

The [Personal licence](../LICENSE) permits an individual to use and adapt the source for independent, noncommercial work. Client, business and organizational work requires a signed Commercial or Enterprise agreement. The [offline inventory](../DEPENDENCIES.md) identifies the governing specifications and conditional attachments.
"""

def build(source_root, output):
    source = source_root / "publications/scarlett"
    prior_notice = (source / "method/NOTICE.md").read_text(encoding="utf-8").strip()
    names = ["LICENSE", "README.md"]
    for module in MODULES:
        family = "personal" if module == "core" else "modules/" + module
        for kind in ("overview", "specification"):
            original = (source / family / kind / "source.md").read_text(encoding="utf-8").rstrip()
            if not original.endswith(prior_notice):
                raise ValueError(f"Review the source notice in {family}/{kind} before packaging.")
            manuscript = original[:-len(prior_notice)].rstrip()
            parts = manuscript.split("\n\n", 3)
            if len(parts) == 4 and parts[1] == parts[2]:
                manuscript = "\n\n".join((parts[0], parts[1], parts[3]))
            name = f"{module}/{kind}.md"
            target = output / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes((manuscript + "\n\n" + NOTICE).encode("utf-8"))
            names.append(name)
    method = source / "method"
    descriptor_path = "RELEASE/Core_Descriptor.json"
    descriptor_data = (method / descriptor_path).read_bytes()
    descriptor_hash = sha256(descriptor_data).hexdigest()
    descriptor = json.loads(descriptor_data)
    required = dict(descriptor["files"])
    if len(required) != 4 or descriptor["component_id"] != "acr.core":
        raise ValueError("Review the Core definition and its conditional attachments.")
    with (method / "REFERENCE/Module_Catalog.csv").open(encoding="utf-8", newline="") as source_catalogue:
        components = list(csv.DictReader(source_catalogue))
    if {r["component_id"] for r in components} != {"acr." + m.replace("-", "_") for m in MODULES}:
        raise ValueError("Module catalogue differs from the Personal selection.")
    for row in components:
        path = row["specification_path"]
        required[path] = row["specification_sha256"]
        if row["component_id"] != "acr.core":
            if row["required_component"] != "acr.core" or descriptor_hash not in (method / path).read_text(encoding="utf-8"):
                raise ValueError(f"Unresolved Core pin in {path}")
    reference_files = [descriptor_path, "RELEASE/Known_Limitations.md", "REFERENCE/Module_Catalog.csv", "REFERENCE/Path_Crosswalk.csv"]
    inventory = {}
    for path in sorted(set(required).union(reference_files)):
        data = (method / path).read_bytes()
        checksum = sha256(data).hexdigest()
        if path in required and checksum != required[path]:
            raise ValueError(f"Source digest differs for {path}")
        name = "method/" + path
        target = output / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        names.append(name)
        inventory[name] = checksum
    with (method / "REFERENCE/Path_Crosswalk.csv").open(encoding="utf-8", newline="") as crosswalk:
        aliases = {row["referenced_path"]: "method/" + row["packaged_path"] for row in csv.DictReader(crosswalk)}
    conditions = {"contracts/command_interface.md": "When the host offers the bounded text command profile",
                  "contracts/record_contracts.md": "When the activity or boundary covered by a record contract is present",
                  "methods/catalog.md": "When a method card is selected for activation"}
    if aliases.keys() != conditions.keys() or any(p not in inventory for p in aliases.values()):
        raise ValueError("A named Core attachment is missing or has no applicability rule.")
    guide = ["# Offline sources and conditions of use", "",
             "Start with the [Personal Core specification](core/specification.md). Its appendix reproduces the method for reading. The files below retain the exact bytes used to identify the governing requirements. Each specialist depends on the same Core descriptor. Selecting a specialist depends on the commission.", "",
             "| Name used in Core | File in this package | When it applies |", "| --- | --- | --- |"]
    for alias, path in sorted(aliases.items()):
        guide.append(f"| `{alias}` | [{path.rsplit('/', 1)[1]}]({path}) | {conditions[alias]} |")
    guide.extend(["", "## Governing specifications by component", ""])
    for row in components:
        guide.append(f"- [{row['user_facing_name']}](method/{row['specification_path']})")
    guide.extend(["", "## Source identification and evidence limits", "",
                  "[Core descriptor](method/RELEASE/Core_Descriptor.json) · [Component catalogue](method/REFERENCE/Module_Catalog.csv) · [Source path crosswalk](method/REFERENCE/Path_Crosswalk.csv) · [Known limitations](method/RELEASE/Known_Limitations.md)", "",
                  "The [dependency inventory](DEPENDENCIES.json) identifies the local paths and SHA-256 digests. SHA256SUMS identifies the contents of this distribution. A reference to MANIFEST.json in the governing text identifies its originating release. External citations provide further reading. A commission that adopts an external standard must obtain the applicable text separately.", ""])
    (output / "DEPENDENCIES.md").write_text("\n".join(guide), encoding="utf-8", newline="\n")
    (output / "DEPENDENCIES.json").write_text(json.dumps({"core_descriptor_sha256": descriptor_hash, "aliases": aliases, "files": inventory}, indent=2) + "\n", encoding="utf-8", newline="\n")
    names.extend(["DEPENDENCIES.md", "DEPENDENCIES.json"])
    entries = {name: (output / name).read_bytes() for name in sorted(names)}
    sums = "".join(f"{sha256(data).hexdigest()}  {name}\n" for name, data in entries.items())
    (output / "SHA256SUMS").write_bytes(sums.encode("utf-8"))
    entries["SHA256SUMS"] = sums.encode("utf-8")
    archive = output.parent / "scarlett-personal.zip"
    with ZipFile(archive, "w") as package:
        for name, data in entries.items():
            entry = ZipInfo("scarlett-personal/" + name, (2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            package.writestr(entry, data, compress_type=ZIP_DEFLATED)

if __name__ == "__main__":
    repository = Path(__file__).resolve().parents[1]
    build(repository, repository / "distributions/personal")
