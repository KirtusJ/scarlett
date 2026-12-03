# Scarlett Cryptography overview

Scarlett Cryptography helps an editor state exactly what a cryptographic check establishes about a publication. A reader comparing a saved file with the publisher’s reference needs to know which bytes were checked, where the reference came from and what conclusion follows from agreement. A statement about the identity or authority of a person requires separate evidence.

## Following a saved file to its reference

Consider an editor preparing a small test enclosure. Its entire contents are the three ASCII letters abc, with no trailing space or line ending. The editor registers its SHA-256 digest in a separately controlled publisher record. A colleague obtains that record through the publisher’s established channel and calculates the digest of the enclosure as received.

| Item examined | Observation |
| --- | --- |
| Original enclosure | Three bytes, hexadecimal 61 62 63 |
| Renamed copy | Same three bytes under a different filename |
| Copy saved by a text editor | Four bytes, hexadecimal 61 62 63 0A |

The original and the renamed copy produce the registered value. The four-byte copy produces a different value although the letters look the same on screen. The comparison supports a finding about the file contents. The filename, the person who sent it and the reason the fourth byte appeared fall outside that finding.

## How the result enters an editorial record

Name the algorithm, the file actually examined, the origin of the expected digest and the comparison outcome. If the expected value arrived in the same unverified message as the file, report the agreement between the two supplied items and leave publisher origin open. When a saved publication matches a trusted deposit, use the deposit’s correction record to determine whether a notice applies.

The Secure Hash Standard defines the digest calculation. The publisher supplies the reference and editorial authority for this example. The companion specification sets the controls for recording their different contributions. [NIST Secure Hash Standard](https://csrc.nist.gov/pubs/fips/180-4/upd1/final) · [Scarlett Cryptography specification](https://kirtusj.github.io/scarlett/publications/scarlett/modules/cryptography/specification/)

## Appendix A. Reading an enclosure comparison

For a short finding an editor could write, “The SHA-256 digest of the three-byte enclosure agreed with the publisher’s entry for that enclosure. A second copy included a line feed after the letters and produced a different digest.” Record the trusted entry beside the finding. If only the matching digest is available, the evidence cannot settle who sent the enclosure or who authorized publication.
