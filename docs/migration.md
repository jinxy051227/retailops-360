# メタデータの取得

2026-12-15 に Developer Edition の Web Console で manifest/package.xml を指定し、SFDX: Retrieve Source in Manifest from Org で Flow 1件と Case のカスタム項目3件を取得しました。Flow の実行 API バージョンは 68.0 です。

CLI で再取得する場合は、変更のない作業コピーで以下を実行します。

```sh
sf org login web --alias retailops-dev
sf project retrieve start --manifest manifest/package.xml --target-org retailops-dev
git diff -- force-app
```

差分の開始条件と Task の関連先を確認してください。接続情報、顧客データ、組織固有の識別子はコミットしません。画面レイアウト、権限セット、リストビューは取得範囲外です。別組織へのデプロイは未検証です。
