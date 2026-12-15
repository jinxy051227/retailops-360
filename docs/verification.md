# 検証記録　2026-12-16

## Developer Edition

| 操作 | 確認したこと |
|---|---|
| 匿名 Apex を実行 | High・Complaint・Seafood は1件、Medium・Product Inquiry・Produce は0件。不正な売場は拒否。実行前後のサンプル件数が一致 |
| Visualforce の Flow 検証ボタン | 異物の申告は1件、中国語のりんごの在庫照会は0件。どちらも画面で件数を確認 |
| 15時に交代して時計を進める | C008 の担当が E03 から E13 に移り、期限を過ぎると E11 への通知履歴が追加された |
| 責任者確認後に完了を記録 | この試行で期限内に完了した折り返しは2件中1件。実績値ではない |
| スタッフ一覧 | 責任者の参照先の誤りを修正。20名の表示と遅番への切り替えを再確認 |
| Agentforce Builder | RetailOps Store Assistant の下書きを保存。エラー0件、警告0件。ライブ会話、公開、顧客チャネル接続は未実施 |

## 再現する場合

1. 既存の [Flow 検証](test-plan.md) と [Apex の検証スクリプト](../scripts/apex/checkBridge.apex) は、外部通知がない開発組織でのみ使用します。架空データでもカスタム自動化が発火するためです。
2. Salesforce DX のマニフェストは3つの Case 項目、Flow、Apex クラス、Visualforce ページを含みます。別組織への移植は未検証です。ページの実行には、適切なクラス、ページ、レコードと項目の権限が必要です。
3. Agentforce の設定は別管理です。Agentforce アセットで呼び出し可能な Apex メソッド「RetailOps Open Callback Count」を選びます。現在の Case ID を必須入力にし、出力は参照可能な未完了件数です。従業員用の [Agent Script](../agent/RetailOps_Store_Assistant.agent) を使用し、組織で利用可能なモデルと言語を確認します。スクリプトは通常のメタデータ取得対象に含めていません。
4. 件数が0でも、権限で見えない場合や件名の異なるタスクが考えられます。完了扱いにはしません。

未検証の項目は、実在庫との同期、並行更新、本番権限、実際の配信、実顧客データでの分類精度です。
