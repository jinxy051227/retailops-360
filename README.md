# RetailOps 360
### Salesforce CRM Case Management & Store Follow-up Automation

小売店舗の問い合わせを **Salesforce Case → Flow → Task** で管理し、担当スタッフによるフォローアップを支援する学習用 PoC（個人制作）。

**Portfolio note:** This repository currently contains a Salesforce DX project scaffold, documentation and a metadata retrieval manifest. **The configuration XML from my Salesforce Developer Edition has not yet been retrieved.** Do not treat this repository as a deployable export until that step is complete.

## Problem / 課題
Customer inquiries and in-store follow-ups can be fragmented across staff and departments. A workflow that creates a related task for a relevant customer case can reduce the risk of missed follow-ups.

## Current progress / 実装状況

| Component | Status | Evidence |
|---|---|---|
| Case-based inquiry records | Built in Developer Edition; metadata export pending | Prior project work |
| Custom Case fields: `Issue_Category__c`, `Store_Area__c`, `Product_Name__c` | Reported in prior implementation; metadata export pending | Prior project notes |
| Record-triggered Flow `RetailOps_360_High_Priority_Case_Follow_Up` | **Active** in Flow Builder (checked 2026-12-15) | Salesforce org |
| Flow element `Create_Store_Follow_Up_Task` | Visible in Flow Builder | Salesforce org |
| Task subject `売場確認・お客様への折り返し` | Visible in Flow Builder | Salesforce org |
| Task linked to triggering Case | Visible in Flow Builder | Salesforce org |
| Production deployment / measurable business improvement | **Not done** | N/A |
| Apex, Lightning Web Components, custom Agentforce agent | **Not verified / not claimed** | N/A |

The precise entry criteria, custom-field definitions and all dependencies must be checked against exported metadata. This project is **not affiliated with or endorsed by Salesforce**.

## Architecture / 処理イメージ

```mermaid
flowchart LR
    A[Store customer inquiry] --> B[Salesforce Case]
    B --> C{Record-triggered Flow condition}
    C -->|Matches| D[Create follow-up Task]
    C -->|Does not match| E[No follow-up Task]
    D --> F[Staff follow-up / status review]
```

This is a conceptual workflow, not a full export of the org's internal configuration.

## Repository layout

- `sfdx-project.json` — Salesforce DX project definition
- `manifest/package.xml` — targeted retrieval of Case custom fields and the Flow
- `docs/migration.md` — how to export actual metadata
- `docs/test-plan.md` — validation checklist
- `docs/architecture.md` — design decisions, assumptions and current limits
- `force-app/` — **reserved for actual metadata export**

## Exporting the real Salesforce source

Install Salesforce CLI and run, from this repository:

```bash
sf org login web --alias retailops-dev
sf project retrieve start --manifest manifest/package.xml --target-org retailops-dev
```

Then review the generated XML, remove personal data and environment-specific secrets, and commit the sanitized metadata. See [migration instructions](docs/migration.md).

## Next steps
1. Retrieve and validate Salesforce metadata, replacing placeholder scaffolding with actual source.
2. Test positive, negative, and duplicate-task cases; capture reproducible results.
3. Create sanitized workflow screenshots or short demo GIF.
4. Add concise Japanese/English project walkthrough and documented findings.

## Security
No real customer data, credentials, refresh tokens, browser session data or confidential corporate materials may be committed. Use a personal Developer Edition and synthetic records for demonstrations.

---
**Status as of 2026-12-15:** documented PoC and repository scaffold; Salesforce metadata retrieval still required.
