# Demo đề tài 13 — Phân loại nguy cơ học tập

Ứng dụng Node.js chạy hoàn toàn trên máy cá nhân. Ứng dụng huấn luyện và so sánh Decision Tree, XGBoost và K-Means kết hợp phân loại theo nhãn đa số của cụm; sau đó cho phép nhập thông tin học tập để dự đoán nguy cơ và xem gợi ý hỗ trợ theo luật đơn giản.

## Thành viên

| Mã sinh viên | Họ tên | Vai trò gợi ý |
|---|---|---|
| K25DTCN431 | Phan Thành Giang | Khảo sát dữ liệu, EDA và mô tả dữ liệu |
| K25DTCN438 | Nguyễn Đức Hiệu | Huấn luyện, so sánh và đánh giá mô hình |
| K25DTCN455 | Nguyễn Trọng Tài — trưởng nhóm | Tích hợp demo, kiểm thử và điều phối báo cáo |

Phân công trên là gợi ý ban đầu, nhóm có thể điều chỉnh theo thống nhất chung.

## Dữ liệu

Dùng `data/student-mat.csv` từ bộ **Student Performance** của UCI Machine Learning Repository, môn Toán. Dữ liệu có 395 dòng. Nhãn được định nghĩa là nguy cơ cao khi điểm cuối kỳ `G3 < 10`; `G3` chỉ dùng để tạo nhãn, không dùng làm đầu vào.

Các đầu vào của demo: thời gian tự học, số lần trượt môn, số buổi nghỉ, điểm kỳ 1 và điểm kỳ 2. Vì `G1`/`G2` được dùng để dự đoán `G3`, diễn giải bài toán là dự đoán kết quả cuối kỳ sau khi đã có điểm hai kỳ trước. Không dùng các trường tuổi, giới tính hay sức khỏe trong demo.

Nguồn: Cortez, P. & Silva, A. (2008), *Using Data Mining to Predict Secondary School Student Performance*, UCI Machine Learning Repository, <https://archive.ics.uci.edu/dataset/320/student+performance>.

Đây là dữ liệu học sinh trung học tại Bồ Đào Nha, chỉ dùng cho demo học thuật; không đại diện cho sinh viên PTIT. Không dùng kết quả để đánh giá cá nhân thật.

## Chạy local

Yêu cầu: Node.js 20 trở lên và npm. Không cần cài Java, Python, database, GPU hay dịch vụ cloud.

```powershell
Set-Location -LiteralPath 'D:\VB2\HK_3\PT&TKHT_Thong_Minh\BaiTapCuoiKHoa\de13-local'
npm install
npm test
npm run train
npm start
```

`npm install` chỉ cài các thư viện JavaScript của dự án, không cài lại Node.js. `npm run train` in thống kê EDA ngắn gọn, huấn luyện và ghi kết quả vào `reports/metrics.json`. `npm start` huấn luyện mô hình trong bộ nhớ rồi khởi chạy ứng dụng; đợi dòng `Local demo ready` trước khi mở <http://127.0.0.1:3000>.

## Mô hình và đánh giá

- **Decision Tree:** dùng các mức đặc trưng đã rời rạc hóa.
- **XGBoost:** phân loại nhị phân nguy cơ.
- **K-Means + majority classifier:** chuẩn hóa đặc trưng trên train set, phân cụm train set, gán lớp đa số cho từng cụm rồi áp dụng lên test set.
- Tách dữ liệu phân tầng thành train/validation/test xấp xỉ 60/20/20. Chọn mô hình theo F1 trên validation; test chỉ dùng để báo cáo cuối. Lớp dương là nguy cơ cao.
- Báo cáo Accuracy, Precision, Recall, F1 và confusion matrix trên test set.
- Gợi ý học tập được tạo bằng luật dễ giải thích từ đặc trưng và kết quả dự đoán; đây không phải mô hình recommender đã huấn luyện.

## Cấu trúc

```text
data/student-mat.csv    Dữ liệu mẫu
public/index.html       Giao diện local
src/data.js             Đọc dữ liệu, chia tập và chuẩn bị đặc trưng
src/models.js           Huấn luyện, đánh giá và dự đoán
src/server.js           HTTP server/API local
src/train.js            Xuất báo cáo metric
src/models.test.js      Kiểm thử
reports/metrics.json    Được tạo bởi npm run train
```

## Giới hạn và phần cần trình bày trong báo cáo

- Kết quả phụ thuộc vào một dataset nhỏ, cũ và thuộc bối cảnh khác; metric không khẳng định mô hình phù hợp với PTIT.
- K-Means là phân cụm không giám sát; bước gán lớp đa số giúp biến cụm thành phương án phân loại để so sánh.
- Đây là demo local tối giản, chưa triển khai Kubernetes, PostgreSQL, monitoring production hay tự động deploy. Đề bài có nêu yêu cầu MLOps/CI/CD/Docker ở mức chung; xác nhận với giảng viên phần nào bắt buộc. Có thể bổ sung workflow CI và Docker sau khi demo chạy ổn.
