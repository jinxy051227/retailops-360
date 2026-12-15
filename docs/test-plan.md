# 折り返しタスクの検証

2026年12月15日、Developer Edition の Web Console で [匿名 Apex](../scripts/apex/checkCallbacks.apex) を実行しました。元のケースに紐づく「売場確認・お客様への折り返し」の累計件数を比較しました。

| ケース | 優先度 | 分類 | V1 作成時 | V2 作成時 |
|---|---|---|---:|---:|
| A | High | Out of Stock | 1 | 1 |
| B | Medium | Complaint | 1 | 0 |
| C | High | 未入力 | 1 | 0 |
| D | High | Other | 1 | 1 |

[V1 の検証記録](https://github.com/jinxy051227/retailops-360/tree/32b212beac8aa74c8b45fb19507cd8ee29dc8170) では B と C が想定外でした。V2 では以下の全段階で期待値と実測値が一致しました。

| 操作 | A | B | C | D |
|---|---:|---:|---:|---:|
| 新規作成 | 1 | 0 | 0 | 1 |
| 全件の件名を更新 | 1 | 0 | 0 | 1 |
| B を High に変更、C に Product Inquiry を入力 | 1 | 1 | 1 | 1 |
| A を Medium に変更、D の分類を解除 | 1 | 1 | 1 | 1 |
| A を High に戻し、D に Other を再入力 | 1 | 1 | 1 | 1 |
| 全件の件名を再更新 | 1 | 1 | 1 | 1 |

ロールバック後、テスト用のケースと関連タスクがともに0件であることを確認しました。

## 再現方法

検証専用の環境で、対象フローの有効なバージョンと3項目の設定を確認します。Web Console でスクリプトを匿名 Apex として実行するか、接続済みの CLI で以下を実行します。

```sh
sf apex run --file scripts/apex/checkCallbacks.apex --target-org retailops-dev
```

他の自動化や外部通知が動作する環境では実行しないでください。権限別の表示、障害時の挙動、別組織へのデプロイは未検証です。
