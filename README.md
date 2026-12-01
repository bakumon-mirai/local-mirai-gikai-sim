# みらい議会 トップ構成・パーツ選択シミュレーター

自治体版みらい議会（[local-mirai-gikai](https://github.com/bakumon-mirai/local-mirai-gikai)）のトップページ構成（議事録・活動中心 / 議案中心）および各パーツの ON/OFF・PC/スマホ表示・会期状態を、ブラウザ上でそのまま試せる静的シミュレーターです。

すべての表示データは汎用サンプルデータのみで構成されており、データベースや API キーなしで GitHub Pages 上で動作します。

## ローカル起動

```bash
pnpm install
pnpm dev
```

http://localhost:3020 で開きます。

## テスト・ビルド

```bash
pnpm typecheck
pnpm test
pnpm build
```

## GitHub Pages 公開手順（`bakumon-mirai` アカウント）

1. `bakumon-mirai` アカウントで空の公開リポジトリを作成（例：`bakumon-mirai.github.io` または `mirai-gikai-top-simulator`）
2. このディレクトリから `main` ブランチをプッシュ：
   ```bash
   git remote add origin https://github.com/bakumon-mirai/<リポジトリ名>.git
   git push -u origin main
   ```
3. GitHub リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に変更
4. `.github/workflows/deploy-pages.yml` が自動実行され、数分で公開されます：
   - リポジトリ名が `bakumon-mirai.github.io` の場合：`https://bakumon-mirai.github.io/`
   - それ以外の場合：`https://bakumon-mirai.github.io/<リポジトリ名>/`

※ `vite.config.ts` で `base: "./"` を設定しているため、リポジトリ名にかかわらずそのまま動作します。

## ライセンス

[AGPL-3.0](LICENSE)
