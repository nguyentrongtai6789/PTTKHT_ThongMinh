# PHÁT TRIỂN HỆ THỐNG THÔNG MINH

# Kế hoạch dự án

---

## Thông tin chung

| Mục | Nội dung |
|-----|----------|
| **Môn học** | Phát triển hệ thống thông minh |
| **Tên nhóm** | Nhóm Đề tài 13 |
| **Trưởng nhóm** | Nguyễn Trọng Tài (K25DTCN455) |
| **Các thành viên** | Phan Thành Giang (K25DTCN431), Nguyễn Đức Hiệu (K25DTCN438) |
| **Tên đề tài** | Hệ thống Gợi ý Lộ trình Học tập và Phân loại Trình độ Sinh viên (AI-Powered Adaptive Learning & Student Performance Prediction) |

---

## Mục tiêu

Xây dựng hệ thống Machine Learning để:

1. **Dự đoán nguy cơ học tập:** Phân loại sinh viên có nguy cơ điểm cuối kỳ < 6.5 (theo thang điểm 10 của Việt Nam)

2. **So sánh phương pháp ML:** Triển khai và đánh giá 3 thuật toán khác nhau:
   - Decision Tree (Cây quyết định)
   - XGBoost (Gradient Boosting)
   - K-Means + Majority Classifier (Phân cụm)

3. **Gợi ý hỗ trợ cá nhân hóa:** Đề xuất các biện pháp cải thiện phù hợp với từng sinh viên

4. **Triển khai DevOps/MLOps:** Docker, Kubernetes, CI/CD theo yêu cầu CLO2

---

## Tóm tắt

Đề tài xây dựng một ứng dụng web demo chạy trên máy cá nhân, cho phép:

- **Nhập thông tin học tập:** Giờ tự học, chuyên cần, điểm trước đó, giờ ngủ, số buổi phụ đạo
- **Dự đoán mức độ nguy cơ:** Sử dụng mô hình XGBoost (F1 = 71.4%)
- **Xem gợi ý hỗ trợ:** Khuyến nghị cá nhân hóa dựa trên các yếu tố đầu vào

**Phạm vi:** Demo local, không làm hệ thống quản lý sinh viên hoàn chỉnh. Kết quả chỉ mang tính tham khảo, không phải kết luận chính thức về năng lực học tập.

---

## Phương pháp

### Phương pháp Machine Learning

| Mô hình | Phương pháp | Tiền xử lý |
|---------|-------------|------------|
| **Decision Tree** | Supervised Learning - Cây quyết định | Rời rạc hóa đặc trưng (discretization) |
| **XGBoost** | Supervised Learning - Ensemble Gradient Boosting | Giữ nguyên đặc trưng số |
| **K-Means** | Unsupervised Learning - Phân cụm + Majority Voting | Chuẩn hóa (standardization) |

### Quy trình xử lý

```
Thu thập dữ liệu → Tiền xử lý → EDA → Chia dữ liệu → Training → Đánh giá → Chọn model tốt nhất → Deploy
```

### Đánh giá mô hình

- **Metrics:** Accuracy, Precision, Recall, F1 Score, Confusion Matrix
- **Tiêu chí chọn:** F1 Score cao nhất trên validation set
- **Split:** Stratified 60% train / 20% validation / 20% test

---

## Dữ liệu

### Nguồn dữ liệu

| Thông tin | Chi tiết |
|-----------|----------|
| **Tên dataset** | Student Performance Factors |
| **Nguồn** | Kaggle (https://www.kaggle.com/datasets/lainguyn123/student-performance-factors) |
| **Số lượng** | 6,607 bản ghi |
| **Thang điểm** | 0-10 (phù hợp Việt Nam) |

### Các đặc trưng sử dụng

| # | Đặc trưng | Mô tả | Miền giá trị |
|---|-----------|-------|--------------|
| 1 | `hours_studied` | Số giờ tự học/tuần | 1 - 44 |
| 2 | `attendance` | Tỷ lệ chuyên cần | 60 - 100% |
| 3 | `previous_scores` | Điểm TB kỳ trước | 0 - 10 |
| 4 | `sleep_hours` | Số giờ ngủ/ngày | 4 - 10 |
| 5 | `tutoring_sessions` | Số buổi phụ đạo/tháng | 0 - 8 |

### Biến mục tiêu

- **Biến:** `Exam_Score` (Điểm thi cuối kỳ)
- **Ngưỡng nguy cơ:** < 6.5 điểm
- **Phân bố:** 78% an toàn (Safe), 22% nguy cơ (Risk)

---

## Đầu ra mong muốn đạt được

### CLO1 - Mô hình xử lý thông minh

| Đầu ra | Mô tả | Trạng thái |
|--------|-------|------------|
| 3 mô hình ML | Decision Tree, XGBoost, K-Means | ✅ Hoàn thành |
| Báo cáo EDA | Thống kê mô tả, correlation, outliers | ✅ Hoàn thành |
| Đánh giá metrics | Accuracy, Precision, Recall, F1 | ✅ Hoàn thành |
| So sánh mô hình | Chọn model tốt nhất (XGBoost) | ✅ Hoàn thành |
| Unit tests | 5 unit tests cho models | ✅ Hoàn thành |

### CLO2 - Kiến trúc & Quy trình phát triển

| Đầu ra | Mô tả | Trạng thái |
|--------|-------|------------|
| Web Portal | Node.js + HTML/JS | ✅ Hoàn thành |
| Docker | Dockerfile + docker-compose.yml | ✅ Hoàn thành |
| Kubernetes | Deployment, Service, HPA, ConfigMap | ✅ Hoàn thành |
| CI/CD | GitHub Actions (ci.yml, cd.yml) | ✅ Hoàn thành |
| Database | PostgreSQL schema (init.sql) | ✅ Hoàn thành |

### Sản phẩm bàn giao

| Sản phẩm | File/Thư mục | Trạng thái |
|----------|--------------|------------|
| Mã nguồn | `src/` | ✅ Hoàn thành |
| Dataset | `data/StudentPerformanceFactors.csv` | ✅ Hoàn thành |
| Documentation | `docs/`, `README.md` | ✅ Hoàn thành |
| Báo cáo kỹ thuật | `reports/`, `docs/BaoCao_DuAn.md` | ✅ Hoàn thành |
| Hướng dẫn demo | `docs/DEMO_GUIDE.md` | ✅ Hoàn thành |

---

## Vai trò của từng thành viên trong nhóm

| MSSV | Họ tên | Vai trò | Công việc cụ thể |
|------|--------|---------|------------------|
| **K25DTCN455** | **Nguyễn Trọng Tài** | **Trưởng nhóm, Tích hợp** | Điều phối nhóm, tích hợp Web UI (`public/index.html`, `src/server.js`), Docker (`Dockerfile`, `docker-compose.yml`), Kubernetes (`k8s/`), CI/CD (`.github/workflows/`), tổng hợp documentation |
| K25DTCN431 | Phan Thành Giang | Dữ liệu, EDA | Thu thập dataset Kaggle, phát triển EDA module (`src/eda.js`), tạo báo cáo EDA (`reports/BaoCao_EDA.txt`), phân tích dữ liệu |
| K25DTCN438 | Nguyễn Đức Hiệu | Mô hình, Kiểm thử | Implement 3 mô hình ML (`src/models.js`), viết unit tests (`src/models.test.js`), đánh giá metrics, so sánh mô hình (`reports/PhanTich_MoHinh.md`) |

### Phân công chi tiết theo file

```
K25DTCN455 (Tài - Trưởng nhóm):
├── public/index.html        # Web UI
├── src/server.js            # API Server
├── Dockerfile               # Container image
├── docker-compose.yml       # Multi-container
├── k8s/                     # Kubernetes manifests
├── .github/workflows/       # CI/CD pipelines
├── docs/ARCHITECTURE.md     # Kiến trúc hệ thống
├── docs/DEPLOYMENT.md       # Hướng dẫn triển khai
└── README.md                # Documentation chính

K25DTCN431 (Giang - Dữ liệu):
├── data/                    # Dataset
├── src/data.js              # Data loading & preprocessing
├── src/eda.js               # EDA module
├── reports/BaoCao_EDA.txt   # Báo cáo EDA
├── reports/eda-full.json    # EDA data
└── reports/histograms.json  # Feature distributions

K25DTCN438 (Hiệu - Mô hình):
├── src/models.js            # 3 ML models
├── src/models.test.js       # Unit tests
├── src/model-storage.js     # Model persistence
├── reports/metrics.json     # Full metrics
├── reports/PhanTich_MoHinh.md    # Phân tích mô hình
└── reports/SoDo_SoSanh_MoHinh.md # Sơ đồ so sánh
```

---

## Tóm tắt lịch trình

| Tuần | Thời gian | Công việc | Người thực hiện | Trạng thái |
|------|-----------|-----------|-----------------|------------|
| **Tuần 1** | 01/11 - 07/11 | Chọn đề tài, tìm hiểu yêu cầu, lập kế hoạch | Cả nhóm | ✅ Done |
| **Tuần 2** | 08/11 - 14/11 | Thu thập dataset Kaggle, khảo sát dữ liệu | Giang | ✅ Done |
| **Tuần 3** | 15/11 - 21/11 | Tiền xử lý dữ liệu, EDA chi tiết | Giang | ✅ Done |
| **Tuần 4** | 22/11 - 28/11 | Implement 3 mô hình ML | Hiệu | ✅ Done |
| **Tuần 5** | 29/11 - 05/12 | Đánh giá, so sánh, chọn model tốt nhất | Hiệu | ✅ Done |
| **Tuần 6** | 06/12 - 12/12 | Xây dựng Web UI, API Server | Tài | ✅ Done |
| **Tuần 7** | 13/12 - 19/12 | Docker, Kubernetes, CI/CD | Tài | ✅ Done |
| **Tuần 8** | 20/12 - 26/12 | Kiểm thử, documentation, báo cáo | Cả nhóm | ✅ Done |

### Mốc quan trọng (Milestones)

| Mốc | Ngày | Nội dung | Trạng thái |
|-----|------|----------|------------|
| M1 | 14/11 | Dataset sẵn sàng | ✅ |
| M2 | 21/11 | EDA hoàn thành | ✅ |
| M3 | 05/12 | 3 models trained & evaluated | ✅ |
| M4 | 12/12 | Web UI hoạt động | ✅ |
| M5 | 19/12 | DevOps hoàn thành | ✅ |
| M6 | 22/12 | Demo & báo cáo ready | ✅ |

---

## Kết quả đạt được

### Kết quả mô hình (Test Set)

| Mô hình | Accuracy | Precision | Recall | F1 Score |
|---------|----------|-----------|--------|----------|
| **XGBoost** ⭐ | **88.5%** | 78.5% | **65.5%** | **71.4%** |
| Decision Tree | 80.8% | 86.0% | 14.8% | 25.3% |
| K-Means | 78.0% | 0% | 0% | 0% |

**Kết luận:** XGBoost là mô hình tốt nhất với F1 = 71.4%, phát hiện được 65.5% sinh viên có nguy cơ.

### Trạng thái hoàn thành

| Phần | Tiến độ | Ghi chú |
|------|---------|---------|
| **CLO1**: Mô hình ML | ✅ 100% | 3 mô hình + EDA + Tests |
| **CLO2**: DevOps/MLOps | ✅ 100% | Docker, K8s, CI/CD, PostgreSQL |
| **Sản phẩm bàn giao** | ✅ 100% | Web portal, Reports, Documentation |

---

## Hướng dẫn chạy demo

### Option 1: Local Development
```bash
cd de13-local
npm install
npm test          # Chạy 5 unit tests
npm run train     # Train models + EDA
npm start         # Khởi động server
# Truy cập: http://localhost:3000
```

### Option 2: Docker Compose
```bash
cd de13-local
docker-compose up -d
# App: http://localhost:3000
# pgAdmin: http://localhost:5050
```

### Option 3: Kubernetes
```bash
cd de13-local
kubectl apply -f k8s/
kubectl port-forward svc/student-prediction-service 3000:80 -n student-prediction
# Truy cập: http://localhost:3000
```

---

## Cấu trúc thư mục dự án

```
de13-local/
├── .github/workflows/     # CI/CD Pipelines
│   ├── ci.yml            # Continuous Integration
│   └── cd.yml            # Continuous Deployment
├── data/                  # Dataset
│   └── StudentPerformanceFactors.csv
├── db/                    # Database scripts
│   ├── init.sql          # Schema
│   └── seed.sql          # Sample data
├── docs/                  # Documentation
│   ├── ARCHITECTURE.md   # Kiến trúc hệ thống
│   ├── BaoCao_DuAn.md    # Báo cáo dự án
│   ├── CHECKLIST_DETAI.md
│   ├── DEMO_GUIDE.md     # Hướng dẫn demo
│   ├── DEPLOYMENT.md     # Hướng dẫn triển khai
│   └── SLIDES.md         # Nội dung slides
├── k8s/                   # Kubernetes manifests
│   ├── namespace.yml
│   ├── deployment.yml
│   ├── service.yml
│   ├── hpa.yml           # Auto-scaling
│   ├── configmap.yml
│   ├── secret.yml
│   └── postgres-deployment.yml
├── models/                # Trained model metadata
├── public/                # Frontend
│   └── index.html
├── reports/               # EDA & metrics reports
│   ├── BaoCao_EDA.txt
│   ├── eda-full.json
│   ├── histograms.json
│   ├── metrics.json
│   ├── PhanTich_MoHinh.md
│   └── SoDo_SoSanh_MoHinh.md
├── scripts/               # Utility scripts
│   └── demo-check.js
├── src/                   # Source code
│   ├── data.js           # Data loading
│   ├── eda.js            # EDA module
│   ├── models.js         # ML models
│   ├── models.test.js    # Unit tests
│   ├── model-storage.js  # Model persistence
│   ├── server.js         # API server
│   └── train.js          # Training pipeline
├── Dockerfile            # Container image
├── docker-compose.yml    # Multi-container
├── package.json          # Dependencies
└── README.md             # Documentation
```

---

## Thay đổi so với kế hoạch ban đầu

| Kế hoạch ban đầu | Thực tế | Lý do thay đổi |
|------------------|---------|----------------|
| UCI Student Performance (395 records, thang 20) | Kaggle StudentPerformanceFactors (6,607 records, thang 10) | Phù hợp hệ thống chấm điểm VN, dữ liệu nhiều hơn |
| Streamlit (Python) | Node.js Web App | Nhẹ hơn, dễ containerize, production-ready |
| Local only | Docker + Kubernetes + CI/CD | Đáp ứng yêu cầu CLO2 về DevOps/MLOps |
| Không database | PostgreSQL | Lưu trữ predictions và model metrics |

---

## ✅ KẾT LUẬN

**Đề tài 13 đã hoàn thành 100% các yêu cầu:**

- ✅ 3 mô hình ML với đánh giá đầy đủ (Decision Tree, XGBoost, K-Means)
- ✅ EDA chi tiết với báo cáo
- ✅ Web UI demo hoạt động
- ✅ Docker + Kubernetes (vượt yêu cầu)
- ✅ CI/CD Pipeline (vượt yêu cầu)
- ✅ Documentation đầy đủ

**Mô hình tốt nhất:** XGBoost với F1 = 71.4%

**Sẵn sàng để demo và nộp báo cáo!**

---

*Cập nhật lần cuối: 22/12/2026*
