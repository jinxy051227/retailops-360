# 折り返しタスクの検証

2026-12-15、Salesforce Developer Edition の Web Console で [匿名 Apex](../scripts/apex/checkCallbacks.apex) を実行しました。各セルは新規作成直後と件名更新後の累計件数です。元のケースに紐づき、件名が「売場確認・お客様への折り返し」と一致する ToDo のみを数えます。

| ケース | 優先度 | 問い合わせ分類 | 期待値（作成 / 更新） | V1 実測 |
|---|---|---|---|---|
| A | High | Out of Stock | 1 / 1 | 1 / 1 |
| B | Medium | Complaint | 0 / 0 | 1 / 1 |
| C | High | 未入力 | 0 / 0 | 1 / 1 |
| D | High | Other | 1 / 1 | 1 / 1 |

V1 は B と C で余分なタスクを作成したため、期待値との比較で失敗しました。件名更新によるタスクの重複はありませんでした。テスト用ケースをロールバックし、残存件数がゼロであることを確認してから件数を比較しました。

## 再現方法

検証専用の環境で、対象フローの有効なバージョンと3項目の設定を確認します。Web Console でスクリプトを匿名 Apex として実行するか、接続済みの CLI で以下を実行します。

```sh
sf apex run --file scripts/apex/checkCallbacks.apex --target-org retailops-dev
```

他の自動化や外部通知が動作する環境では実行しないでください。権限別の表示、障害時の挙動、別組織へのデプロイは未検証です。
