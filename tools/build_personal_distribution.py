"""Build the editable Scarlett Personal source distribution with Python 3."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

MODULES = ("core", "science", "mathematics", "engineering", "cryptography", "statistics", "quality-assurance")
NOTICE = """## Scarlett Personal source licence

Copyright (c) 2026 Kirtus Justus. SPDX-License-Identifier: GPL-3.0-only.

You may use, study, modify and redistribute this work under the GNU General Public License, version 3 only. The complete terms are in [LICENSE](../LICENSE). This work is provided without warranty under those terms.

The author and AI drafting credits in this manuscript identify their respective contributions. Citation of a standards body, publisher or software provider does not imply endorsement. Readers retain the rights in original findings and records they produce when applying the method.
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
