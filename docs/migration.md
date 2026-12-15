# Salesforce Metadata Export / 実設定の移行

This repository does **not** yet contain actual Flow or Case-field metadata. The manifest lists expected API names to retrieve; check and correct them against your org.

## 1. Setup
Install [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli), then log in to **your own Developer Edition**:

```bash
sf org login web --alias retailops-dev
sf org display --target-org retailops-dev
```

Do **not** paste an access token, Session ID, private key, or password into GitHub.

## 2. Retrieve
Run from the root of this project:

```bash
sf project retrieve start --manifest manifest/package.xml --target-org retailops-dev
```

Expected paths, if the metadata API names are correct:

- `force-app/main/default/objects/Case/fields/Issue_Category__c.field-meta.xml`
- `force-app/main/default/objects/Case/fields/Store_Area__c.field-meta.xml`
- `force-app/main/default/objects/Case/fields/Product_Name__c.field-meta.xml`
- `force-app/main/default/flows/RetailOps_360_High_Priority_Case_Follow_Up.flow-meta.xml`

If retrieval fails, check names in Setup/Flow Builder and adjust the manifest.

## 3. Review before publishing
- Verify Flow entry conditions, activation state and Task creation values.
- Check field types, picklist values, descriptions, and needed permission sets.
- Remove secrets, customer records, private names/emails, organization-specific identifiers and unrelated metadata.
- Include dependencies only when required.
- Validate on a separate scratch org or test org when feasible.

## 4. Publish
Commit reviewed metadata into `force-app/` and document test outcomes in `docs/test-plan.md`.

Do **not** imply that the source here can be deployed until actual retrieved files and dependencies have been checked.
