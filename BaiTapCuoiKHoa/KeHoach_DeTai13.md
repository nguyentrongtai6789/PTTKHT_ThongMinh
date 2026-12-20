# Kế hoạch đồ án cuối khóa — Đề tài 13

## Tên đề tài đề xuất

**Hệ thống phân loại nguy cơ học tập và gợi ý hỗ trợ sinh viên**

Phạm vi demo: một ứng dụng chạy trên máy cá nhân, nhận thông tin học tập, dự đoán mức độ nguy cơ học tập và đưa ra gợi ý hỗ trợ đơn giản. Không làm hệ thống quản lý sinh viên hoàn chỉnh.

## 1. Sản phẩm cần hoàn thành

- Ứng dụng local bằng Streamlit: nhập thông tin → dự đoán → xem gợi ý.
- Pipeline huấn luyện và so sánh tối thiểu ba phương án:
  1. Decision Tree.
  2. XGBoost.
  3. K-Means kết hợp một bộ phân loại.
- Báo cáo kết quả trên cùng một tập kiểm thử.
- Báo cáo đồ án theo mẫu trong thư mục `BaiTapCuoiKHoa`.
- Mã nguồn, hướng dẫn cài đặt/chạy và dữ liệu hoặc hướng dẫn tải dữ liệu.

## 2. Các việc cần làm

### A. Chốt bài toán và dữ liệu

- [x] Định nghĩa đầu ra là **nguy cơ học tập thấp/cao**.
- [x] Chọn UCI Student Performance, file môn Toán `student-mat.csv`; ghi lại nguồn trong README của demo.
- [ ] Khảo sát các cột, số dòng, giá trị thiếu, kiểu dữ liệu và phân bố nhãn.
- [x] Phạm vi demo dùng 5 đặc trưng: thời gian tự học, số lần trượt, số buổi nghỉ, điểm kỳ 1 và điểm kỳ 2.
- [x] Không đưa điểm cuối kỳ/nhãn mục tiêu vào dữ liệu đầu vào để tránh rò rỉ dữ liệu.
- [x] Tách train/validation/test phân tầng; chỉ fit bước chuẩn hóa/phân cụm trên train.

**Đầu ra:** CSV đã chọn, mô tả dữ liệu và nhãn nguy cơ cao khi `G3 < 10`. `G3` chỉ tạo nhãn, không phải đầu vào. Do dùng `G1`/`G2`, demo dự đoán kết quả cuối kỳ sau khi đã có điểm hai kỳ trước; dữ liệu UCI không đại diện cho sinh viên PTIT.

### B. Huấn luyện và đánh giá mô hình

- [x] Rời rạc hóa đặc trưng cho Decision Tree; giữ đặc trưng số cho XGBoost và chuẩn hóa số trên train cho K-Means.
- [x] Cài đặt Decision Tree và XGBoost.
- [x] Với phương án K-Means, fit cụm trên dữ liệu train rồi gán lớp đa số của cụm.
- [x] Dùng cùng train/validation/test split để so sánh các phương án.
- [x] Tính Accuracy, Precision, Recall, F1 và confusion matrix; chỉ số được tạo khi chạy demo.
- [x] Chọn mô hình theo F1 trên validation; test set được giữ để báo cáo cuối.
- [ ] Lưu pipeline mô hình đã chọn và bảng metric để ứng dụng local sử dụng.

**Lưu ý:** K-Means là thuật toán phân cụm, không phải bộ phân loại trực tiếp; cần mô tả rõ cách kết hợp nó với classifier.

### C. Làm ứng dụng demo local

- [x] Tạo form local bằng Node.js cho các đặc trưng đã chọn.
- [x] Huấn luyện model trong bộ nhớ khi app khởi động và hiện mức nguy cơ dự đoán.
- [x] Hiện gợi ý hỗ trợ theo luật đơn giản, ví dụ:
  - Nguy cơ cao: đề xuất tăng thời gian tự học và trao đổi với cố vấn/giảng viên.
  - Nguy cơ trung bình: đề xuất theo dõi tiến độ và bổ sung nội dung còn yếu.
  - Nguy cơ thấp: đề xuất duy trì kế hoạch hiện tại.
- [x] Hiển thị thông báo đây là kết quả tham khảo, không phải kết luận chính thức về sinh viên.
- [ ] Chạy thử bằng `streamlit run app.py` trên máy cá nhân.

Không cần đăng nhập, cơ sở dữ liệu, API, cloud, Kubernetes hay giao diện nhiều trang.

### D. Kiểm thử và phần vận hành tối thiểu

- [ ] Kiểm tra đầu vào thiếu/sai kiểu và trường hợp dự đoán bình thường.
- [ ] Thêm một lệnh/script kiểm tra pipeline có thể nạp và metric được tính.
- [ ] Ghi lại phiên bản thư viện, cách chạy, metric và thời điểm tạo model.
- [ ] Nếu kịp, thêm Dockerfile để chạy cùng ứng dụng local và GitHub Actions để chạy kiểm thử tự động.

Đề bài có nêu yêu cầu chung về MLOps/CI/CD/container/monitoring. Với demo local, ưu tiên pipeline tái lập được, metric và kiểm thử tự động cơ bản; không cần dựng hạ tầng phân tán. Vector database không phù hợp trực tiếp với bài toán dữ liệu bảng này. Nên xác nhận với giảng viên nếu các yêu cầu chung bị chấm như mục bắt buộc cho mọi đề tài.

## 3. Nội dung báo cáo

Theo `template_bao_cao.txt`, tập trung vào:

1. **Giới thiệu:** vấn đề, mục tiêu, phạm vi, thành viên và tiến độ.
2. **Triển khai:** nguồn dữ liệu, tiền xử lý, cách chia tập, ba phương án mô hình, quy trình từ nhập dữ liệu đến trả kết quả.
3. **Kết quả:** EDA, bảng metric/confusion matrix, mô hình được chọn, ảnh giao diện và kiểm thử.
4. **Tác động và cải tiến:** lợi ích dự kiến, giới hạn dữ liệu và hướng phát triển.
5. **Kết luận.**

Chỉ ghi kết quả đo được từ lần chạy thật; không tự đặt số liệu.

## 4. Phân chia việc (điều chỉnh theo số thành viên)

- **K25DTCN431 — Phan Thành Giang:** khảo sát nguồn dữ liệu, EDA và mô tả dữ liệu.
- **K25DTCN438 — Nguyễn Đức Hiệu:** kiểm thử, so sánh mô hình và tổng hợp metric.
- **K25DTCN455 — Nguyễn Trọng Tài (trưởng nhóm):** tích hợp demo Node.js, điều phối kiểm thử và báo cáo.

Đây là phân công gợi ý để nhóm xác nhận và điều chỉnh; thống nhất định dạng đầu vào/đầu ra model sớm để tránh lỗi tích hợp.

## 5. Thứ tự thực hiện

1. Chốt dataset, nhãn và đặc trưng.
2. Hoàn thành baseline và so sánh ba phương án.
3. Chọn model, lưu pipeline và làm giao diện local.
4. Kiểm thử toàn luồng, ghi lại kết quả và hoàn thiện báo cáo.

**Ưu tiên:** hoàn thành dự đoán và demo chạy được trước; Docker/CI chỉ làm sau khi luồng chính ổn định.
