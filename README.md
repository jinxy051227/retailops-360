# RetailOps 360

小売店で受け付けた問い合わせから、売場での確認とお客様への折り返しが必要なケースを抽出する Salesforce の個人制作デモです。

## 例えば、在庫切れの問い合わせを受けたら

担当者がケースに「High」と「Out of Stock」を登録すると、元のケースに紐づく「売場確認・お客様への折り返し」が ToDo に追加されます。受付後に優先度が上がった場合や、分類を後から入力した場合にも対応します。同じケースに同名の未完了 ToDo があれば追加しません。

## 検証で見つけた課題と改善

V1 では開始条件が抜けており、架空の問い合わせ4件すべてに ToDo が作成されました。V2 では、作成時に条件を満たした2件だけに絞り込めました。残る2件も、後から条件を満たした時点で各1件が作成されました。

**2026年12月15日、Developer Edition で V2 を有効化。** 匿名 Apex で4件のケースを6段階にわたって検証し、件数とロールバックの確認に成功しました。実店舗での運用や業務時間の削減効果は未検証です。

- [フローの定義](force-app/main/default/flows/RetailOps_360_High_Priority_Case_Follow_Up.flow-meta.xml) · [ケースの追加項目](force-app/main/default/objects/Case/fields)
- [処理の流れと制約](docs/architecture.md) · [V1 と V2 の比較](docs/test-plan.md)
- [検証用 Apex](scripts/apex/checkCallbacks.apex) · [メタデータの取得](docs/migration.md)
