# Scarlett Statistics specification

This specification governs statistical statements in Scarlett publications. The contributor defines the population, observation unit, estimator or descriptive calculation, and the uncertainty the evidence supports. The publication inherits the source, credit and correction requirements in Scarlett Core.

## Population, units and admissible records

**STAT-01 — Target quantity.** Identify the population, unit, period and outcome condition before calculating. State whether the quantity describes records held, outcomes among observed units or an inference about a wider population. Define eligibility and repeat handling. Several events for one sheet need an explicit aggregation rule before they can be counted as sheets.

**STAT-02 — Accounting for observations.** Supply the counts or reproducible source locators for eligible, included, missing and excluded units. Give reasons for exclusions. If a weight or sampling design is used, identify its source and how it changes the calculation. Report an observed subset as such when the information needed for inference is absent.

## Calculation, uncertainty and acceptance

**STAT-03 — Reconstructing the result.** Record the numerator, denominator, units and rounding rule for a rate. Identify the relevant group at the point where the result is quoted. The editor must be able to reproduce the displayed value and explain how the answer changes under a materially different denominator.

**STAT-04 — Basis of uncertainty.** State the source of the uncertainty and the assumptions behind any bound or interval. A range obtained by assigning all missing outcomes to opposite extremes has a different interpretation from an interval calculated under a sampling model. Use a confidence level only when the design and calculation support its stated meaning.

**STAT-05 — Editorial handover.** Retain the result, the eligible and observed counts, evidence cutoff and outstanding observations. Refer empirical interpretation to Science or implementation discrepancies to Quality Assurance where applicable. The editor records any later update under Core so a reader can distinguish two reporting cutoffs. [Scarlett Core specification](https://kirtusj.github.io/scarlett/publications/scarlett/modules/core/specification/) · [U.S. Census Bureau, Standard D3 on nonsampling error](https://www.census.gov/about/policies/quality/standards/standardd3.html)

## Appendix A. Denominator and missing-outcome checks

The inspection register contains twelve eligible sheets, ten recorded outcomes, three requiring correction, seven clear and two unknown. A reviewer should recover 3/10 = 30% among observed sheets and 3/12 = 25% with a documented finding among eligible sheets. Under unrestricted outcomes for the two missing sheets the full-register correction proportion can range from 3/12 to 5/12. Round to one decimal place after division to obtain 41.7%.

Consider how the result changes if both unknown outcomes are recorded as clear. The value 25% now describes a complete set of outcomes only because two unsupported values were supplied. Preserve the missing category instead. If the denominator is zero, report that the proportion is undefined and supply the counts. [Scarlett Statistics overview](https://kirtusj.github.io/scarlett/publications/scarlett/modules/statistics/overview/)
