# Đề tài 13 — Phân loại nguy cơ học tập

## Mục đích

Demo mô phỏng hệ thống hỗ trợ cố vấn học tập: dựa vào thông tin trước kỳ cuối, dự đoán nguy cơ điểm cuối kỳ dưới 10 và đưa ra gợi ý hỗ trợ đơn giản. Đây là nguyên mẫu học thuật, không dùng để đánh giá sinh viên thật hay thay thế quyết định của giảng viên.

## Dữ liệu

Dùng 395 bản ghi môn Toán trong bộ [UCI Student Performance](https://archive.ics.uci.edu/dataset/320/student+performance). Đầu vào gồm thời gian tự học (`studytime`), số lần trượt (`failures`), số buổi nghỉ (`absences`), điểm kỳ 1 (`G1`) và kỳ 2 (`G2`). Nhãn nguy cơ cao là `G3 < 10`; `G3` chỉ tạo nhãn, không làm đầu vào.

Dữ liệu là học sinh trung học ở Bồ Đào Nha, không đại diện cho PTIT. Vì dùng `G1`/`G2`, bài toán là dự đoán sau khi đã có điểm hai kỳ trước. Không đưa dữ liệu cá nhân thật vào demo.

## Logic và thư viện

Luồng xử lý: **CSV → tạo nhãn và chia train/validation/test → huấn luyện, so sánh → chọn theo F1 validation → nhập dữ liệu trên giao diện → dự đoán và gợi ý theo luật.**

- `decision-tree`: Decision Tree dùng đặc trưng đã rời rạc hóa.
- `@wlearn/xgboost`: XGBoost phân loại nhị phân trên đặc trưng số.
- `ml-kmeans`: chia train thành 3 cụm; gán nhãn đa số của từng cụm để làm phương án phân loại.
- Node.js built-in HTTP server phục vụ giao diện và API; HTML/JavaScript thuần cho UI. Không dùng Python, Java, database, GPU hay dịch vụ cloud.

Dữ liệu được chia phân tầng xấp xỉ 60/20/20. Tiền xử lý/chia cụm chỉ fit trên train; mô hình được chọn bằng F1 validation, còn test dùng báo cáo kết quả cuối. `npm run train` xuất EDA và metric vào `reports/metrics.json`. Gợi ý học tập là các luật dễ giải thích, không phải mô hình AI riêng.

## Cài đặt, kiểm tra và chạy

Yêu cầu: Node.js 20+ và npm. Trong PowerShell:

```powershell
Set-Location -LiteralPath 'D:\VB2\HK_3\PT&TKHT_Thong_Minh\BaiTapCuoiKHoa\de13-local'
npm install
npm test
npm run train
npm start
```

`npm run train` tạo báo cáo EDA/metric; `npm start` cũng huấn luyện các mô hình trong bộ nhớ khi khởi động, rồi chạy server local. Vì chưa lưu model, mỗi lần `npm start` sẽ train lại. Đợi dòng `Local demo ready`, sau đó mở <http://127.0.0.1:3000>.

## Cách demo

1. Nhập `studytime` (1–4), `failures` (0–4), `absences` (0–93), `G1` và `G2` (0–20).
2. Chọn Decision Tree, XGBoost hoặc K-Means + majority classifier; bấm **Dự đoán**.
3. Giải thích kết quả nguy cơ và các gợi ý; đổi mô hình để so sánh dự đoán.
4. Bảng trên giao diện là metric trên test set, không phải độ tin cậy của riêng hồ sơ vừa nhập.

## Cấu trúc và nhóm

- `src/data.js`: đọc dữ liệu, tạo nhãn, chia tập và chuẩn bị đặc trưng.
- `src/models.js`: huấn luyện, đánh giá, dự đoán và gợi ý.
- `src/train.js`: EDA và xuất `reports/metrics.json`.
- `src/server.js`, `public/index.html`: API và giao diện local.
- `src/models.test.js`: kiểm thử dữ liệu, chia tập, metric và dự đoán.

Thành viên: K25DTCN431 Phan Thành Giang (dữ liệu/EDA); K25DTCN438 Nguyễn Đức Hiệu (mô hình/kiểm thử); K25DTCN455 Nguyễn Trọng Tài (trưởng nhóm, tích hợp/báo cáo). Phân công này là đề xuất để nhóm xác nhận.

**Giới hạn:** dữ liệu nhỏ và khác bối cảnh PTIT; metric không chứng minh khả năng áp dụng thực tế. Đề bài còn nêu MLOps/CI/CD/Docker ở mức chung; xác nhận với giảng viên phần nào bắt buộc. Hiện demo chưa có lưu model, Docker hay CI.
