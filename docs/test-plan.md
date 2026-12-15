# RetailOps 360 Test Plan

Status: **proposed tests; not executed as part of this GitHub export**.

| ID | Scenario | Expected result | Result |
|---|---|---|---|
| T01 | Create Case meeting verified high-priority conditions | Exactly one related follow-up Task created | Not run |
| T02 | Create Case outside the conditions | No follow-up Task created | Not run |
| T03 | Update existing Case | No unexpected duplicate Task | Not run |
| T04 | Confirm Task subject and link | Subject `売場確認・お客様への折り返し`, WhatId = Case Id | Not run |
| T05 | Repeat with different issue categories and store areas | Behavior follows configured criteria | Not run |
| T06 | Try with limited-access user | Only authorized fields and records visible | Not run |
| T07 | Check automation failure behavior | Failure logged / diagnosable; no silent incorrect updates | Not run |

Prior project notes describe successful related-task creation for a test Case in Developer Edition, but this is **not a new repeatable test run**.

For a public portfolio: use synthetic examples and sanitized screenshots; record date, prerequisites, exact inputs and observed outputs.
