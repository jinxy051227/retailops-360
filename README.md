# RetailOps 360

小売店で受け付けた問い合わせを Salesforce のケースに登録し、売場での確認とお客様への折り返しを関連 ToDo として残す個人制作のデモです。

## V1 の動作

ケースを新規作成すると、保存後に「売場確認・お客様への折り返し」という ToDo を作成します。担当者は ToDo の関連先から元のケースを開けます。既存ケースの更新では起動しません。

**検証で見つかった課題**　高優先度かつ問い合わせ分類が入力済みのケースを対象にする設計でした。2026年12月15日に Developer Edition から取得した V1 の XML には開始条件がなく、通常の問い合わせも対象になります。対象外のケースを使った検証が必要です。

- [フローの定義](force-app/main/default/flows/RetailOps_360_High_Priority_Case_Follow_Up.flow-meta.xml)
- [ケースの追加項目](force-app/main/default/objects/Case/fields)
- [処理と設計](docs/architecture.md) · [検証計画](docs/test-plan.md) · [メタデータ取得](docs/migration.md)

学習用の検証環境で架空データを使用しています。実店舗での運用や効果測定は行っていません。
