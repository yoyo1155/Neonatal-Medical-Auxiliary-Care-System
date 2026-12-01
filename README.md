# 新生兒肺部醫療照護系統

Neonatal Medical Auxiliary Care System 提供網頁介面管理新生兒病患檔案、記錄生命徵象、上傳肺部影像，並查看與比較兩次輔助判讀結果。

## 系統架構

```mermaid
flowchart TD
    UI["瀏覽器 UI<br/>登入、病患檔案、影像上傳與結果"]
    Web["Node.js / Express<br/>網頁路由與 EJS 渲染"]
    DB[("MySQL<br/>帳號、病患檔案與判讀紀錄")]
    Files[("本機檔案<br/>已上傳的肺部影像")]
    API["Python / Flask<br/>POST /predict"]
    Model["OpenCV / NumPy 影像前處理<br/>TensorFlow / Keras 模型推論"]

    UI <-->|"網頁、表單與影像"| Web
    Web <-->|"Sequelize 讀寫"| DB
    Web -->|"儲存影像"| Files
    Web -->|"傳送紀錄 ID 與影像路徑"| API
    Files -->|"讀取影像"| API
    API --> Model
    Model -->|"分類結果"| API
    API -->|"回傳結果 ID，交由 Express 寫入紀錄"| Web
```

## 使用技術

| 層級 | 技術 | 用途 |
| --- | --- | --- |
| 網頁 UI | EJS、HTML、CSS、JavaScript、Bootstrap | 呈現登入、病患檔案、影像上傳與判讀結果畫面。 |
| 網頁伺服器 | Node.js、Express | 處理帳號與病患路由、影像上傳，並呼叫 Flask API。程式位於 [網頁/infant_v2](%E7%B6%B2%E9%A0%81/infant_v2/)。 |
| 影像判讀 API | Python、Flask、OpenCV、NumPy、TensorFlow/Keras | 透過 `POST /predict` 讀取並處理肺部影像，回傳分類結果 ID。入口位於 [api/test2.py](api/test2.py)。 |
| 模型訓練 | Jupyter Notebook、TensorFlow/Keras | 影像分類模型的訓練程式位於 [train.ipynb](train.ipynb)。 |
| 資料儲存 | MySQL、Sequelize、本機檔案 | 資料庫保存帳號、病患資料與判讀紀錄。上傳的影像存於網頁專案的 `public/images/uploadpic/infantLung/`。 |

## 執行畫面

以下畫面由本機執行 Express 與 EJS 後擷取。上傳畫面使用虛構病患與預先填入的示範結果。完整判讀流程需有 MySQL、Flask 程式引用的 `templates.model` 模組，以及程式指定的 `model.h5` 模型檔。

### 登入畫面

![新生兒肺部醫療照護系統登入畫面，包含帳號與密碼欄位](docs/images/login.png)

### 肺部影像上傳與結果畫面

![虛構病患的肺部影像上傳畫面，顯示兩次資料輸入區與示範判讀結果](docs/images/medical-record.png)

## 把專案搬到自己的電腦，接一個獨立的 MySQL 開發資料庫。

1.在自己的 MySQL 8.0.18 或更新版本，以管理員身分執行以下 SQL。`CREATE USER` 會回傳產生的密碼，下一步會用到它。建立帳號 · 資料庫權限

CREATE DATABASE infant CHARACTER SET utf8mb4;
CREATE USER 'nmac_app'@'127.0.0.1' IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, CREATE, REFERENCES
  ON infant.* TO 'nmac_app'@'127.0.0.1';

2.在你自己的專案副本，把 development 裡的 host 設為 127.0.0.1、`database` 設為 infant、`username` 設為 nmac_app，並把產生的密碼填到 password。

3.在 網頁/infant_v2 執行 npm start。程式會建立六張表並加入初始資料。開啟 http://localhost:3000/register 建立測試帳號，就能先驗證註冊和登入，這兩項功能不需要影像模型。

