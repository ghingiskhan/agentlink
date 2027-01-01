# 作成証明 — Proof of creation

© 2026 Wasim Fukase. All rights reserved.

## 何を証明するか

アイディア自体は著作権では守れません。守れるのはコード・文面・デザインの表現と、**先に作った証拠**です。このフォルダはその証拠です。

- `manifest.sha256` — `proof/` 自体と `.git/` を除く全ファイルのSHA-256一覧（マニフェストは自分自身をハッシュできないため）。この一覧のハッシュが、ある日時に存在したことを証明します。2027-01-01（InvitePair final beta blockers、スクリーンショット24枚含む200ファイル）に再生成し、OpenTimestampsへスタンプを送信し、2027-01-01に `ots upgrade` でBitcoinブロック（982543 / 982546 / 982556）への確定を確認済みです。過去版も確定済みです（manifest-v1: 982374 / 982386 / 982407、manifest-v2: 982480 / 982484 / 982512）。
- `manifest.sha256.ots` — OpenTimestampsの証明ファイル。ファイル自体は外部に送られていません。送られたのはハッシュだけです。`manifest.sha256.ots.b64` はそのbase64版です。
- `manifest-v1.sha256` / `manifest-v2.sha256`（各 `.ots` 付き）— 過去版のマニフェストのアーカイブです。現在の `manifest.sha256` とは別物なので、検証時は対応する `.ots` と組み合わせてください。

## 検証方法

```sh
# 1. ファイルがマニフェスト通りか確認
sha256sum -c proof/manifest.sha256

# 2. タイムスタンプ証明を検証（OpenTimestampsクライアントが必要）
pip install opentimestamps-client
ots verify proof/manifest.sha256.ots
```

`ots verify` が成功すれば、マニフェスト（＝`proof/` 自体と `.git/` を除く全ファイルの内容）が、証明された日時より前に存在したことが、Bitcoinブロックチェーンで裏付けられます。`.ots` バイナリの代わりに `.ots.b64` を公開している場合は、`base64 -d proof/manifest.sha256.ots.b64 > proof/manifest.sha256.ots` で復元してから検証してください。

## 新しい版を証明する手順（無料）

```sh
# 1. マニフェストを作り直す（proof/ 自体と .git を除く）
find . -type f -not -path './proof/*' -not -path './.git/*' | sort | xargs sha256sum > proof/manifest.sha256

# 2. ハッシュだけを無料タイムスタンプに送る
pip install opentimestamps-client
ots stamp proof/manifest.sha256
# → proof/manifest.sha256.ots ができる。数時間後に ots upgrade で確定させる
ots upgrade proof/manifest.sha256.ots
```

他にも無料の選択肢があります: GitHubへの公開コミット自体が日時の証拠になります。日本の公証役場の確定日付、WIPO PROOF（有料・終了済みの時期あり）など。まず無料のOpenTimestampsと公開コミットで十分です。

## 正直な限界

- タイムスタンプは「その日時に存在した」ことの証明であり、「誰が作ったか」単独では証明しません。著作権表示・公開履歴・このリポジトリの所有と組み合わせて使います。
- 真似を止める力はありません。止めるのは、繋がった相手と終わった仕事の履歴が先に貯まることです。
