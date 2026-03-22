# cashflow-app - キャッシュフロー管理アプリ

React Native (Expo) + AWS サーバーレスバックエンドによるキャッシュフロー管理アプリです。

---

## ディレクトリ構成

```
cashflow-app/
├── app/                    # expo-router 画面
│   ├── _layout.tsx         # ルートレイアウト（認証ガード）
│   ├── (auth)/             # 認証グループ
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── confirm.tsx
│   ├── (tabs)/             # メインタブ
│   │   ├── index.tsx       # ホーム
│   │   ├── calendar.tsx    # カレンダー
│   │   ├── add.tsx         # 追加メニュー
│   │   └── settings.tsx    # 設定
│   └── modals/             # モーダル画面
│       ├── add-fixed-cost.tsx
│       ├── add-credit-card.tsx
│       ├── update-balance.tsx
│       └── add-credit-usage.tsx
├── src/
│   ├── types/index.ts      # TypeScript 型定義
│   ├── lib/amplifyConfig.ts # Amplify 設定
│   └── stores/             # Zustand ストア
│       ├── authStore.ts
│       ├── fixedCostStore.ts
│       ├── creditCardStore.ts
│       └── dashboardStore.ts
└── backend/                # AWS SAM バックエンド
    ├── template.yaml       # SAM テンプレート
    ├── functions/          # Lambda 関数 (8個)
    │   ├── getDashboard/
    │   ├── getFixedCosts/
    │   ├── createFixedCost/
    │   ├── deleteFixedCost/
    │   ├── getCreditCards/
    │   ├── createCreditCard/
    │   ├── upsertCreditUsage/
    │   └── updateBalance/
    └── layers/common/      # 共通ユーティリティ
```

---

## セットアップ

### 1. フロントエンド依存関係インストール

```bash
cd /Users/kojimashogo/cashflow-app
npm install
```

### 2. バックエンドデプロイ

```bash
cd backend
npm install

# AWS CLI / SAM CLI セットアップ済みであること
sam build
sam deploy --guided   # 初回: 対話型設定（dev 環境）
```

`sam deploy --guided` が完了すると Outputs に以下が表示されます：
- `ApiEndpoint` → `src/lib/amplifyConfig.ts` の `endpoint` に設定
- `UserPoolId` / `UserPoolClientId` → `src/lib/amplifyConfig.ts` に設定

### 3. Amplify 設定更新

`src/lib/amplifyConfig.ts` の placeholder を実際の値に置き換えてください：

```typescript
Auth: {
  Cognito: {
    userPoolId:       'ap-northeast-1_XXXXXXXX',  // UserPoolId
    userPoolClientId: 'XXXXXXXXXXXXXXXXXXXXXXXX', // UserPoolClientId
  },
},
API: {
  REST: {
    CashflowAPI: {
      endpoint: 'https://XXXXXXXXXX.execute-api.ap-northeast-1.amazonaws.com/dev',
    },
  },
},
```

### 4. アプリ起動

```bash
cd /Users/kojimashogo/cashflow-app
npx expo start
```

---

## API エンドポイント一覧

| Method | Path | 説明 |
|--------|------|------|
| GET    | /dashboard | ホーム画面集計データ取得 |
| GET    | /fixed-costs | 固定費一覧取得 |
| POST   | /fixed-costs | 固定費作成 |
| DELETE | /fixed-costs/{id} | 固定費削除 |
| GET    | /credit-cards | クレカ一覧取得 |
| POST   | /credit-cards | クレカ作成 |
| POST   | /credit-usage | クレカ使用額登録（upsert） |
| POST   | /balance | 口座残高更新 |

すべてのエンドポイントは Cognito JWT 認証必須（`Authorization: Bearer <token>`）。

---

## DynamoDB テーブル

| テーブル | パーティションキー | ソートキー |
|---------|-----------------|---------|
| cashflow-users | userId | - |
| cashflow-fixed-costs | userId | id |
| cashflow-credit-cards | userId | id |
| cashflow-credit-usage | userId | id (cardId#YYYY-MM) |
| cashflow-balance | userId | date (YYYY-MM-DD) |

---

## 技術スタック

- **フロントエンド**: React Native / Expo SDK ~52, expo-router ~4, Zustand ^5, react-native-calendars, dayjs
- **認証**: AWS Amplify v6 + Amazon Cognito
- **バックエンド**: AWS SAM, Lambda (Node.js 20 / TypeScript), API Gateway, DynamoDB, SNS, EventBridge
