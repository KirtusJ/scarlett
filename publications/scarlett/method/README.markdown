# Scarlett method source library

This directory holds the adopted overviews and specifications for Core and the six specialist modules, their supporting records and the evidence used to compare source texts. The [source correspondence catalogue](https://kirtusj.github.io/scarlett/publications/scarlett/method/) maps those records to the published reading copies.

## Current deposit and historical release inventories

The [current deposit manifest](deposit-manifest.json) identifies each other file in this directory by relative path, byte length and SHA-256 digest. It includes the inventory from the historical release as a deposited file. The manifest excludes its own bytes.

The [historical release manifest](MANIFEST.json) records 58 files in the original distribution. The deposit contains 24 at their original paths, including all fourteen module sources. Each matches the historical size and digest. The current manifest lists the 34 historical paths outside this deposit, alongside the inventory of files available here.

From a Scarlett repository checkout, run `python tools/verify_method_deposit.py`. The verifier checks the complete file list, hashes, lengths and historical correspondence. A hash match establishes the identity of the checked bytes. The [rights notice](NOTICE.md) describes the terms for the source material.
