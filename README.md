# RetailOps 360

**[お客様対応を試す](https://retail-lab-360-jp.drycress1024.chatgpt.site/)　｜　[Salesforce 体験版で引き継ぐ](https://retail-lab-360-jp.drycress1024.chatgpt.site/ops-crm/)**

インストール・ログイン不要。公開版は架空データを使うブラウザー内のシミュレーションです。Salesforce 組織には接続しません。再読込すると入力内容は消えます。

- **単体版**　「15時に交代」を押し、C008 の担当者と期限を確認します。
- **Salesforce 体験版**　「水産担当に確認中」とメモを入力して「自分が引き受ける」を押し、結果を記録して完了します。

<details>
<summary>開発組織での処理の流れと検証記録</summary>

```mermaid
flowchart TD
  A[Case 登録・更新] --> B{高優先度で分類済みの条件を新たに満たす}
  B -->|はい| C{未完了の同名 ToDo がある}
  B -->|いいえ| D[作成なし]
  C -->|はい| D
  C -->|いいえ| E[折り返し ToDo を作成]
```

[実機検証の記録](docs/verification.md) · [Flow の設定](force-app/main/default/flows/RetailOps_360_High_Priority_Case_Follow_Up.flow-meta.xml)
</details>

**小売店の問い合わせを、交代後も追える折り返しタスクに。**

売場で確認が必要な問い合わせを担当者に引き継ぎ、誰がいつまでに折り返すかを記録する Salesforce Developer Edition の個人制作デモです。架空のスーパーで、20名が早番と遅番に分かれて働く場面を想定しました。

**開発組織での試験運用**　[操作手順と制約](docs/pilot.md) · [検証記録](docs/verification.md)

`/apex/RetailOpsPilotDesk` では、架空の問い合わせを Salesforce に保存し、担当者が交代しても処理経緯を確認できます。以下のダウンロード版はブラウザー内で完結します。

## まずはデモを試す

[日本語デモをダウンロード](https://raw.githubusercontent.com/jinxy051227/retailops-360/main/demo/RetailOps360.html)してブラウザーで開きます。ソースが表示される場合は [HTML ファイル](demo/RetailOps360.html) の **Download raw file** から保存できます。インストールやログインは不要です。

1. **品質の申告**　C008 を選ぶと、責任者への引き継ぎと折り返し期限を確認できます。
2. **シフト交代**　「15時に交代」→「＋ 15分」で担当の変更と期限超過の通知を追えます。
3. **定型の問い合わせ**　「新規受付」→「在庫」で回答を確認します。「店舗分析」で担当者に回した件数と自動回答を比較できます。

[デモ手順・処理の境界](docs/demo.md)　·　[検証記録](docs/verification.md)　·　[在庫サンプル](demo/inventory.json)

## 実装範囲

| 層 | 実装 |
|---|---|
| Salesforce Flow | Case の優先度と問い合わせ分類を判定し、未完了の同名 ToDo がない場合のみ関連タスクを作成 |
| Visualforce / Apex | [RetailOpsDesk](force-app/main/default/pages/RetailOpsDesk.page) で選択した条件を [RetailOpsBridge](force-app/main/default/classes/RetailOpsBridge.cls) に渡し、テストケース作成と件数確認後にロールバック |
| 店舗シミュレーション | 20名の担当割り当て、交代、期限管理、責任者確認、集計、在庫 JSON 取り込み。データは画面内のみ |
| 分類と返信 | [短文の類似度とルール](demo/engine.js)で分類。定型の在庫・営業時間照会に限定して回答を表示。顧客への送信なし |
| Agentforce | [従業員用の日本語スクリプト](agent/RetailOps_Store_Assistant.agent)と、実行ユーザーの権限で未完了件数を取得するアクション。下書き段階。自動回答とは独立 |

## 最初の検証で見つけた課題

V1 では開始条件が抜け、4件すべてに ToDo が作成されました。V2 では条件を満たした2件だけに絞り、残る2件は後で条件が揃った時点で作成しました。検証に使ったケースは架空で、実店舗での効果は測定していません。

- [フローの定義](force-app/main/default/flows/RetailOps_360_High_Priority_Case_Follow_Up.flow-meta.xml) · [ケースの追加項目](force-app/main/default/objects/Case/fields)
- [処理の流れと制約](docs/architecture.md) · [V1 と V2 の比較](docs/test-plan.md)
- [検証用 Apex](scripts/apex/checkCallbacks.apex) · [メタデータの取得](docs/migration.md)
