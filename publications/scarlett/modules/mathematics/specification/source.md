# Scarlett Mathematics specification

This specification covers a result presented as following from mathematical premises in a Scarlett publication. It applies to the person writing the derivation and the reviewer checking it. Scarlett Core governs the publication record and its disposition. A formally correct result still requires a justified mapping before it can describe a particular physical or administrative system.

## Statement, domain and inference

**MATH-01 — Quantification and definitions.** State the objects, their domain, the intended conclusion and any restrictions. Define equality, units and notation wherever they affect the result. An assertion about all finite sets must be readable as such. A computation on two named lists must identify the lists and the rule for turning them into sets.

**MATH-02 — Reconstructible argument.** Supply the premises and the steps that connect them to the conclusion. Identify a cited result at the point where the argument uses it. If a transformation needs an additional premise, state it before accepting the transformation. The reviewer records the first unsupported step when the evidence permits only part of a derivation.

## Boundary cases and application

**MATH-03 — Challenge to the stated domain.** Test a boundary case and a case that violates a material assumption. A counterexample within the stated domain defeats a universal claim. A case outside the stated domain identifies a limit of application. Record the distinction so the published correction addresses the actual defect.

**MATH-04 — Checking a concrete application.** Verify the arithmetic and the correspondence between the published definitions and the supplied inputs. If an identity rule for real records is unsettled, the abstract result can stand while the numerical application remains open. Hand the source question to its owner and retain the competing interpretations when they affect the result.

Quantifiers determine what evidence can refute the statement. The cited text provides background for interpreting them. The acceptance test below supplies its own argument and inputs. [OpenStax, Statements and Quantifiers](https://openstax.org/books/contemporary-mathematics/pages/2-1-statements-and-quantifiers) · [Scarlett Core specification](https://kirtusj.github.io/scarlett/publications/scarlett/modules/core/specification/)

## Appendix A. Independent reconstruction of a finite-set result

For finite sets A and B, partition the union into all members of A and the members of B outside A. These two parts are disjoint and exhaust the union. The second part has size equal to the size of B less the size of the intersection. The resulting count is the size of A plus the size of B less the size of their intersection.

For A containing P, Q, R and B containing Q, S, a reviewer should list four members and record an intersection of size one. For an empty B the formula returns three. For B equal to A it returns three. The latter also disproves the unrestricted proposal to add list sizes. The editor may accept simple addition if disjointness is established for the case at hand. [Scarlett Mathematics overview](https://kirtusj.github.io/scarlett/publications/scarlett/modules/mathematics/overview/)
