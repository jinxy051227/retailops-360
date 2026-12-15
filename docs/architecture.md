# Architecture, Scope and Assumptions

## Scope
The existing demo in Salesforce Developer Edition uses **standard Case and Task records** with a **record-triggered Flow**.

```mermaid
flowchart LR
  I[Customer inquiry] --> C[Case with retail issue data]
  C --> F{Record-triggered Flow}
  F -->|Entry condition passes| T[Create linked follow-up Task]
  F -->|Does not pass| N[No task created]
  T --> S[Staff reviews follow-up]
```

## Confirmed UI details (2026-12-15)
- Flow: `RetailOps_360_High_Priority_Case_Follow_Up`
- Status visible in Flow Builder: `有効` (active)
- Flow type: record-triggered, Case creation; one visible condition.
- Create Records element API name: `Create_Store_Follow_Up_Task`
- Object: Task (`ToDo` in Japanese UI)
- Task Subject: `売場確認・お客様への折り返し`
- Related To: triggering Case Id

**Not confirmed:** exact condition expression/values, trigger execution semantics, field definitions and permissions. Review original metadata rather than guessing.

## Portfolio integrity
This is a learning PoC, **not a deployed production retail tool**. No claim of measured time savings, integration with a retailer's systems, or verified Apex/LWC/Agentforce implementation should be made without supporting evidence.

## Future improvements
- Export & version control actual Salesforce metadata.
- Build anonymized demo data and reproducible tests.
- Validate criteria, permissions and duplicate handling.
- Capture a 2-minute demonstration showing Case creation -> resulting Task.
