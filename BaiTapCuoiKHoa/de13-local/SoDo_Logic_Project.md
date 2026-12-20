# Sơ đồ logic hoạt động

## 1. Khởi động và chuẩn bị mô hình

Mỗi lần chạy `npm start`, ứng dụng đọc dữ liệu và huấn luyện lại các mô hình trong bộ nhớ trước khi mở giao diện.

```mermaid
flowchart TD
    A["npm start"] --> B["Đọc data/student-mat.csv"]
    B --> C["Tạo nhãn: nguy cơ cao nếu G3 < 10"]
    C --> D["Chia phân tầng: train / validation / test"]
    D --> E1["Decision Tree: rời rạc hóa đặc trưng"]
    D --> E2["XGBoost: đặc trưng số"]
    D --> E3["Chuẩn hóa train → K-Means (k=3) → gán lớp đa số"]
    E1 --> F["Đánh giá trên validation và test"]
    E2 --> F
    E3 --> F
    F --> G["Chọn mô hình theo F1 validation"]
    G --> H["Khởi động HTTP server tại 127.0.0.1:3000"]
    H --> I["Hiển thị giao diện trong trình duyệt"]
```

`npm run train` dùng cùng pipeline, đồng thời tính thống kê EDA và ghi kết quả vào `reports/metrics.json`. File này lưu số liệu đánh giá, không lưu model.

## 2. Luồng dự đoán của người dùng

```mermaid
flowchart TD
    A["Người dùng nhập studytime, failures, absences, G1, G2"] --> B["Gửi yêu cầu tới Node.js server"]
    B --> C{"Đầu vào đúng kiểu và nằm trong miền cho phép?"}
    C -- Không --> D["Trả thông báo lỗi"]
    C -- Có --> E["Chọn mô hình trong giao diện"]
    E --> F{"Có chọn mô hình?"}
    F -- Không --> G["Dùng mô hình có F1 validation cao nhất"]
    F -- Có --> H["Dùng mô hình người dùng chọn"]
    G --> I["Dự đoán nguy cơ G3 < 10"]
    H --> I
    I --> J{"Nguy cơ cao?"}
    J -- Có --> K["Tạo gợi ý theo luật đơn giản"]
    J -- Không --> L["Gợi ý duy trì kế hoạch và theo dõi"]
    K --> M["Hiển thị kết quả và tên mô hình"]
    L --> M
```

Gợi ý là các luật cố định, không phải đầu ra của một mô hình khuyến nghị riêng. Bảng metric trên giao diện là kết quả đánh giá trên test set, không phải độ tin cậy của dự đoán hiện tại.
