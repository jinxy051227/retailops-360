# ケースから折り返しまで

```mermaid
flowchart TD
    A[ケースの保存] --> B{新規作成か}
    B -->|はい| C[関連 ToDo を作成]
    B -->|いいえ| D[処理なし]
    C --> E[担当者が売場を確認]
    E --> F[折り返し後に担当者が完了を記録]
```

V1 は Case の保存後に実行されます。Create_Store_Follow_Up_Task が Task.Subject に「売場確認・お客様への折り返し」、Task.WhatId に $Record.Id を設定します。担当者による確認と完了処理は手動です。

| Case 項目 | 定義 |
|---|---|
| Issue_Category__c | 選択リスト（Out of Stock / Product Inquiry / Complaint / Other） |
| Store_Area__c | 選択リスト（Seafood / Produce / Grocery / Checkout / Other） |
| Product_Name__c | テキスト（255文字） |

3項目とも任意入力で、選択リストは定義済みの値に制限されます。V1 の説明文にある優先度と分類の条件は start 要素に存在しません。
