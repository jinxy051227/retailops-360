# 折り返しを登録する条件

```mermaid
flowchart TD
    A["ケースを作成・更新"] --> B{"新たに高優先度かつ分類入力済みになったか"}
    B -->|いいえ| E["追加しない"]
    B -->|はい| C{"同じケースに同名の未完了 ToDo があるか"}
    C -->|はい| E
    C -->|いいえ| D["ケースに紐づく ToDo を作成"]
```

V2 は Case の保存後に動作します。作成時は Priority が High で Issue_Category__c が入力済みの場合に起動します。更新時は条件を満たさない状態から満たす状態に変わった場合のみ起動します。

Find_Open_Callback は WhatId が対象ケースの ID、Subject が「売場確認・お客様への折り返し」、IsClosed が false の Task を1件検索します。Check_Callback で該当する ID がない場合のみ Create_Store_Follow_Up_Task を実行します。

条件から外れても既存の ToDo は残ります。完了後に再び条件を満たすと新しい ToDo を作成できます。件名を変更したタスクは検索対象外です。同時実行時の一意性は保証していません。

## ケースの追加項目

| Case 項目 | 定義 |
|---|---|
| Issue_Category__c | 選択リスト（Out of Stock / Product Inquiry / Complaint / Other） |
| Store_Area__c | 選択リスト（Seafood / Produce / Grocery / Checkout / Other） |
| Product_Name__c | テキスト（255文字） |

3項目とも任意入力で、選択リストは定義済みの値に制限されます。
