
# 積歩（SEKIHO）データ構造仕様書

## 1. データベース概要

- データベース名：sekihoDB
- バージョン：1
- 保存方式：IndexedDB
- データベースの初期化・共通操作：js/db.js

## 2. オブジェクトストア一覧

| ストア名 | 用途 | キー |
|---|---|---|
| items | 項目情報 | id（自動採番） |
| plans | 予定情報 | id（自動採番） |
| records | 実績情報 | id（自動採番） |
| reflections | 振り返り情報 | id（自動採番） |
| settings | 設定情報 | key |

## 3. 共通データ操作関数

| 関数 | 役割 |
|---|---|
| openDB() | データベースを開く |
| saveData(storeName, data) | データの追加・保存・更新 |
| getAllData(storeName) | 全データを取得 |
| getData(storeName, id) | 指定キーのデータを取得 |
| deleteData(storeName, id) | 指定キーのデータを削除 |

## 4. データ構造の詳細

各ストアに保存する具体的なフィールドは、各機能のJavaScriptファイルと照合して記載する。


### items

項目情報を保存する。

| フィールド | 内容 |
|---|---|
| id | 項目ID（自動採番） |
| name | 項目名 |
| methods | 方法の一覧（配列） |
| memo | メモ |
| hidden | 表示・非表示（boolean） |
| createdAt | 登録日時（ISO形式の文字列） |
| updatedAt | 更新日時（ISO形式の文字列） |

主な操作：
- `addItem()`：項目を新規登録する。
- `updateItem()`：項目を編集する。
- `getItems()`：全項目を取得する。
- `getVisibleItems()`：表示対象の項目を取得する。
- `setItemVisibility()`：表示・非表示を切り替える。
- `removeItem()`：項目を削除する。

新規登録時は `hidden` を `false` に設定する。



### plans

予定情報を保存する。

| フィールド | 内容 |
|---|---|
| id | 予定ID（自動採番） |
| date | 予定日 |
| itemId | 関連する項目のID |
| content | 予定の内容 |
| method | 実施方法 |
| status | 予定の実施状態 |
| createdAt | 登録日時（ISO形式の文字列） |
| updatedAt | 更新日時（ISO形式の文字列） |

主な操作：
- `addPlan()`：予定を新規登録する。
- `getPlans()`：全予定を取得する。
- `getPlansByDate()`：指定した日付の予定を取得する。
- `updatePlan()`：予定を更新する。
- `updatePlanStatus()`：予定の状態を更新する。
- `deletePlan()`：予定を削除する。
- `deletePlanWithRecord()`：予定と紐づく実績を削除する。
- `updatePlanWithRecord()`：予定と紐づく実績の日付・項目IDを連動して更新する。

新規登録時の `status` は `"未記録"` とする。



### records

実績情報を保存する。

| フィールド | 内容 |
|---|---|
| id | 実績ID（自動採番） |
| planId | 関連する予定ID（予定外の場合はnull） |
| date | 実施日 |
| itemId | 項目ID |
| status | 実施状態 |
| content | 実施内容 |
| method | 実施方法 |
| duration | 所要時間（分）。未入力はnull |
| reason | 理由 |
| memo | メモ |
| createdAt | 登録日時（ISO形式の文字列） |
| updatedAt | 更新日時（ISO形式の文字列） |

実施状態：

| 内部値 | 表示名 |
|---|---|
| completed | 実施済み |
| partial | 一部実施 |
| not_done | 未実施 |
| postponed | 延期 |
| cancelled | 中止 |

主な操作：
- `addRecord()`：実績を新規登録する。
- `getRecords()`：全実績を取得する。
- `getRecordsByDate()`：指定した日付の実績を取得する。
- `updateRecord()`：実績を更新する。
- `deleteRecord()`：実績を削除する。

予定外の実績は `planId` を `null` として保存する。
所要時間は0以上の数値で管理する。



### reflections

振り返り情報を保存する。

今後、データ構造を変更する予定があるため、現行の詳細仕様は記載しない。
変更時に改めて設計・記録する。



### settings

設定情報を保存する。
現在、固定メモと現在進行中の日付を管理している。

#### 固定メモ

保存キー：`fixedMemo`

| フィールド | 内容 |
|---|---|
| key | 固定キー（fixedMemo） |
| text | メモ本文 |
| visible | 表示・非表示（boolean） |
| updatedAt | 更新日時（ISO形式の文字列） |

主な操作：
- `getFixedMemo()`：固定メモを取得する。
- `saveFixedMemo()`：固定メモを保存・更新する。
- `deleteFixedMemo()`：固定メモを削除する。
- `setFixedMemoVisibility()`：表示・非表示を切り替える。

#### 現在進行中の日付

保存キー：`activeDate`

| フィールド | 内容 |
|---|---|
| key | 固定キー（activeDate） |
| date | 現在進行中の日付 |
| updatedAt | 更新日時（ISO形式の文字列） |

主な操作：
- `getActiveDate()`：現在進行中の日付を取得する。未登録の場合は当日の日付を初期登録する。
- `saveActiveDate()`：現在進行中の日付を保存する。


## 5. データ管理上の注意

- ユーザーが入力した情報はIndexedDBに保存する。
- プログラムとユーザーデータを分離する。
- データ構造を変更する場合は既存データへの影響を確認する。
- データベースのバージョン変更が必要か確認してから修正する。


## 6. 確認状況

- [x] データベース名・バージョン
- [x] オブジェクトストア一覧
- [x] 共通操作関数
- [x] itemsの詳細
- [x] plansの詳細
- [x] recordsの詳細
- [ ] reflectionsの詳細（変更予定のため保留）
- [x] settingsの詳細

## 7. 今後の更新

- 振り返り機能の変更時に、reflectionsのデータ構造を改めて記録する。
- データ構造を変更した場合は、この資料も更新する。

