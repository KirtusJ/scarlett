# Scarlett Cryptography specification

This specification governs editorial claims based on a cryptographic comparison. Its worked case compares a received file with a publisher-controlled reference using SHA-256. The contributor supplies the evidence for the comparison. Scarlett Core governs the publication record, credit and correction route.

## Identifying the object and the expected value

**CRYP-01 — Object and representation.** Identify the file as received, its byte length, algorithm and the exact representation hashed. Specify any conversion if a claim expressly concerns a converted representation. For the saved-file claim, read the original bytes. Name the reference item separately so the calculation can be repeated on the same objects.

**CRYP-02 — Reference provenance.** Record who controls the expected value, how the reviewer obtained it and why that channel is trusted for this publication. Preserve both expected and observed digests in full. When provenance is missing, restrict the finding to agreement with the supplied reference. Refer a claim about a signer, publisher identity or release authority to its own evidence.

## Reporting the comparison and its limits

**CRYP-03 — Outcome and controls.** Identify the algorithm on both sides and compare the complete digests. Record agreement, disagreement or an incomplete check. A control with a known input tests the calculation. A second input with one changed byte tests whether the comparison detects the specific change. Preserve the bytes and recorded results for both.

**CRYP-04 — Editorial disposition.** State which claim the observed outcome supports. A mismatch warrants checking the named file, reference and representation. Its cause remains open until investigated. The responsible editor records the disposition and links the applicable correction notice. [Scarlett Core specification](https://kirtusj.github.io/scarlett/publications/scarlett/modules/core/specification/) · [NIST Secure Hash Standard](https://csrc.nist.gov/pubs/fips/180-4/upd1/final)

## Appendix A. Acceptance checks with an exact byte fixture

For the positive control, compute SHA-256 over hexadecimal 61 62 63. The expected digest is printed in four successive groups. Join the groups in order for comparison.

| Group | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| SHA-256 | ba7816bf8f01cfea | 414140de5dae2223 | b00361a396177a9c | b410ff61f20015ad |

Repeat the check after changing only the filename. Agreement is expected. Next append the single byte 0A, a line feed. The resulting four-byte enclosure must disagree with the three-byte reference. Finally, withhold the publisher-controlled record and supply a digest alongside the enclosure. Even if the full strings agree, leave attribution to the publisher unresolved. [Scarlett Cryptography overview](https://kirtusj.github.io/scarlett/publications/scarlett/modules/cryptography/overview/)
