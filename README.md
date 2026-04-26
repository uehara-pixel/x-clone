# X クローン

Vite + React + TypeScript + Supabase でつくった、ごく簡単な X(旧 Twitter) ライクな投稿アプリ。

## ローカル起動

1. `.env.example` を `.env.local` にコピーし、Supabase の値を入れる
2. 依存をインストール: `npm install`
3. 開発サーバー起動: `npm run dev`

## Supabase セットアップ

1. <https://supabase.com> でプロジェクト作成
2. **Project Settings → API** から `URL` と `anon public` キーを取得し `.env.local` に設定
3. **SQL Editor** で `supabase/schema.sql` の内容を実行（`posts` テーブル + RLS + Realtime）
4. **Authentication → Providers → Email** を有効化（メール確認をオフにすると検証が楽）

## GitHub Pages へのデプロイ

1. GitHub に push（`.github/workflows/deploy.yml` が動く）
2. リポジトリの **Settings → Pages** で Source を **GitHub Actions** に変更
3. リポジトリの **Settings → Secrets and variables → Actions** で以下を登録
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. main にもう一度 push すると Pages にデプロイされる

公開先: `https://<user>.github.io/<repo>/`

## 注意

- `.env*` は `.gitignore` 済み。Supabase の値は GitHub Secrets 経由でのみ渡す。
- `anon` キーはクライアントに露出する前提のキーだが、必ず RLS を有効にしておくこと（このリポジトリの schema は有効化済み）。
