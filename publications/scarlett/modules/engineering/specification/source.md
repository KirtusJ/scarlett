# Scarlett Engineering specification

This specification applies when a Scarlett publication reports verification of an engineering requirement. The contributor supplies the requirement, configuration and evidence of the check. Scarlett Core supplies the common rules for attribution, correction and release.

## Configuration and the decision rule

**ENG-01 — Requirement and scope.** Identify the requirement, its source and the function, property or interface being examined. Record the units, threshold, interval endpoints and decision rule when relevant. If the applicable requirement is missing, describe the observation and identify the outstanding comparison.

**ENG-02 — Configuration and method.** Identify the artifact, settings, environment and measurement method closely enough for a reviewer to determine which run the evidence covers. Record any departure from the intended configuration. Where measurement uncertainty affects a decision, identify how the governing rule treats it. A rounded display or nominal value by itself cannot resolve an unspecified decision rule.

## Verification results and change of configuration

**ENG-03 — Reproducible comparison.** For each claimed outcome, retain a locator for the run, the actual value or observed behavior and the comparison to the criterion. Preserve an adverse result beside the successful one when both are admitted. A reviewer must be able to calculate each outcome using the retained evidence.

**ENG-04 — Transfer and disposition.** State the tested configuration in the conclusion. Extending the finding to another configuration requires evidence that the result transfers, or an additional check. Route a discrepancy to the responsible office, identify any change to the item and connect subsequent evidence to that changed item. Acceptance of a report for publication and acceptance of a product are separate recorded decisions.

The requirement-to-evidence relationship follows the engineering distinction described in NASA’s handbook. The numeric tolerance below belongs solely to the fictional print trial. [NASA, Product Verification](https://www.nasa.gov/reference/5-3-product-verification/) · [Scarlett Core specification](https://kirtusj.github.io/scarlett/publications/scarlett/modules/core/specification/)

## Appendix A. Verification record for a reference line

PR-14 specifies 100.0 mm with an inclusive range of 99.5 to 100.5 mm. The trial compares the recorded values directly. E1 records 100.2 mm at actual size. E2 records 97.0 mm at fit-to-page. Both name artwork PR-14, printer T and profile P. A reviewer should accept the E1 comparison and record the E2 reading as 2.5 mm below the lower limit.

Challenge the interpretation with a recorded value of 99.5 mm under the same rule. It meets the lower endpoint. Then remove the scaling setting from the E1 record. The numerical comparison remains possible, but the claim that an identified actual-size configuration passed lacks its setting evidence. Record that limit before handing the case to Quality Assurance. [Scarlett Engineering overview](https://kirtusj.github.io/scarlett/publications/scarlett/modules/engineering/overview/)
