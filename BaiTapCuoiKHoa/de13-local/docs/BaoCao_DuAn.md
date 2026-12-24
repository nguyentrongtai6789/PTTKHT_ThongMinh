# Môn Phát triển Hệ thống Thông minh

# BÁO CÁO DỰ ÁN CUỐI KHÓA

---

## ĐỀ TÀI 13: HỆ THỐNG GỢI Ý LỘ TRÌNH HỌC TẬP VÀ PHÂN LOẠI TRÌNH ĐỘ SINH VIÊN

### (AI-Powered Adaptive Learning & Student Performance Prediction)

---

**Ngày nộp:** 22/12/2026

---

### Thành viên nhóm

| STT | MSSV | Họ và tên | Vai trò |
|-----|------|-----------|---------|
| 1 | K25DTCN431 | Phan Thành Giang | Dữ liệu, EDA |
| 2 | K25DTCN438 | Nguyễn Đức Hiệu | Mô hình, Kiểm thử |
| 3 | K25DTCN455 | Nguyễn Trọng Tài | Trưởng nhóm, Tích hợp |

---

## Mục lục

1. [Giới thiệu](#1-giới-thiệu)
   - 1.1. Thông tin cơ bản
   - 1.2. Động lực và Mục tiêu
   - 1.3. Thành viên và Phân công vai trò
   - 1.4. Lịch trình và Các mốc quan trọng
2. [Triển khai dự án](#2-triển-khai-dự-án)
   - 2.1. Thu thập dữ liệu
   - 2.2. Phương pháp huấn luyện
   - 2.3. Quy trình xử lý hệ thống
   - 2.4. Sơ đồ hệ thống
3. [Kết quả](#3-kết-quả)
   - 3.1. Tiền xử lý dữ liệu
   - 3.2. Phân tích dữ liệu khám phá (EDA)
   - 3.3. Xây dựng mô hình
   - 3.4. Giao diện người dùng
   - 3.5. Kiểm thử và cải tiến
4. [Tác động dự kiến](#4-tác-động-dự-kiến)
   - 4.1. Thành tựu và Lợi ích
   - 4.2. Cải tiến trong tương lai
5. [Kết luận](#5-kết-luận)
6. [Nhận xét của giáo viên](#6-nhận-xét-của-giáo-viên)

---

## 1. Giới thiệu

### 1.1. Thông tin cơ bản

| Thông tin | Chi tiết |
|-----------|----------|
| **Tên đề tài** | Hệ thống Gợi ý Lộ trình Học tập và Phân loại Trình độ Sinh viên |
| **Mã đề tài** | Đề tài 13 |
| **Nhóm dữ liệu** | Dữ liệu giáo dục có cấu trúc (Điểm số, thời gian học, tương tác LMS) |
| **Phạm vi** | Ứng dụng demo chạy trên máy cá nhân, hỗ trợ dự đoán và gợi ý |
| **Công nghệ** | Node.js, Machine Learning (Decision Tree, XGBoost, K-Means) |

**Yêu cầu đề bài:**
- **CLO1 (Mô hình xử lý thông minh):** So sánh Decision Tree, XGBoost, K-Means + Classification
- **CLO2 (Kiến trúc & Quy trình phát triển):** DevOps/MLOps, Web Portal, PostgreSQL, Kubernetes/Docker, CI/CD
- **Sản phẩm bàn giao:** Web Portal, Pipeline MLOps, Báo cáo kỹ thuật

### 1.2. Động lực và Mục tiêu

#### Động lực

Trong môi trường giáo dục đại học, việc xác định sớm sinh viên có nguy cơ kết quả học tập kém là vô cùng quan trọng. Thực tế cho thấy:

- Nhiều sinh viên có biểu hiện học tập kém nhưng không được phát hiện kịp thời
- Cố vấn học tập thường phải theo dõi hàng trăm sinh viên, khó cá nhân hóa hỗ trợ
- Thiếu công cụ dự đoán và cảnh báo sớm dựa trên dữ liệu
- Việc can thiệp muộn dẫn đến tỷ lệ sinh viên bỏ học hoặc kéo dài thời gian học tăng cao

#### Mục tiêu

| Mục tiêu | Mô tả |
|----------|-------|
| **Dự đoán nguy cơ** | Xây dựng mô hình ML dự đoán sinh viên có nguy cơ điểm cuối kỳ < 6.5 |
| **So sánh phương pháp** | Triển khai và đánh giá 3 thuật toán ML khác nhau |
| **Gợi ý hỗ trợ** | Đưa ra khuyến nghị cá nhân hóa cho sinh viên |
| **Demo hoàn chỉnh** | Xây dựng ứng dụng web cho phép nhập liệu và xem kết quả |
| **DevOps/MLOps** | Triển khai Docker, Kubernetes, CI/CD theo yêu cầu CLO2 |

### 1.3. Thành viên và Phân công vai trò

| MSSV | Họ tên | Vai trò | Công việc cụ thể |
|------|--------|---------|------------------|
| K25DTCN431 | Phan Thành Giang | Dữ liệu, EDA | Thu thập dataset Kaggle, phân tích dữ liệu, tạo EDA module, viết báo cáo EDA |
| K25DTCN438 | Nguyễn Đức Hiệu | Mô hình, Kiểm thử | Implement 3 mô hình ML, viết unit tests, đánh giá metrics, so sánh mô hình |
| K25DTCN455 | Nguyễn Trọng Tài | Trưởng nhóm, Tích hợp | Điều phối nhóm, tích hợp Web UI, Docker, Kubernetes, CI/CD, documentation |

### 1.4. Lịch trình và Các mốc quan trọng

| Tuần | Công việc | Trạng thái |
|------|-----------|------------|
| Tuần 1 | Chọn đề tài, tìm hiểu yêu cầu, lập kế hoạch | ✅ Hoàn thành |
| Tuần 2 | Thu thập và khảo sát dataset | ✅ Hoàn thành |
| Tuần 3 | Tiền xử lý dữ liệu và EDA | ✅ Hoàn thành |
| Tuần 4 | Implement 3 mô hình ML | ✅ Hoàn thành |
| Tuần 5 | Đánh giá và so sánh mô hình | ✅ Hoàn thành |
| Tuần 6 | Xây dựng Web UI và API | ✅ Hoàn thành |
| Tuần 7 | Docker, Kubernetes, CI/CD | ✅ Hoàn thành |
| Tuần 8 | Kiểm thử, documentation, báo cáo | ✅ Hoàn thành |

---

## 2. Triển khai dự án

### 2.1. Thu thập dữ liệu

#### Nguồn dữ liệu

| Thông tin | Chi tiết |
|-----------|----------|
| **Tên dataset** | Student Performance Factors |
| **Nguồn** | Kaggle (https://www.kaggle.com/datasets/lainguyn123/student-performance-factors) |
| **Số lượng bản ghi** | 6,607 sinh viên |
| **Số đặc trưng** | 20 đặc trưng gốc, sử dụng 5 đặc trưng chính |
| **Thang điểm** | 0-10 (phù hợp hệ thống chấm điểm Việt Nam) |

#### Lý do chọn dataset này

1. **Quy mô phù hợp:** 6,607 bản ghi đủ lớn để training và validation
2. **Thang điểm 10:** Phù hợp với hệ thống giáo dục Việt Nam (thay vì thang 20 của UCI Portugal)
3. **Đặc trưng phong phú:** Bao gồm thông tin về thời gian học, chuyên cần, điểm trước đó
4. **Chất lượng cao:** Không có missing values, dữ liệu đã được làm sạch

#### Các đặc trưng sử dụng

| Đặc trưng | Mô tả | Miền giá trị | Đơn vị |
|-----------|-------|--------------|--------|
| `hours_studied` | Số giờ tự học/tuần | 1 - 44 | Giờ |
| `attendance` | Tỷ lệ chuyên cần | 60 - 100 | % |
| `previous_scores` | Điểm trung bình kỳ trước | 0 - 10 | Điểm |
| `sleep_hours` | Số giờ ngủ trung bình/ngày | 4 - 10 | Giờ |
| `tutoring_sessions` | Số buổi phụ đạo/tháng | 0 - 8 | Buổi |

#### Biến mục tiêu

- **Biến:** `Exam_Score` (Điểm thi cuối kỳ)
- **Ngưỡng nguy cơ:** < 6.5 điểm
- **Phân loại:** 
  - `risk = true`: Sinh viên có nguy cơ cao (điểm < 6.5)
  - `risk = false`: Sinh viên an toàn (điểm ≥ 6.5)

### 2.2. Phương pháp huấn luyện

#### Chia dữ liệu (Stratified Split)

```
Tổng: 6,607 bản ghi
├── Training Set: 60% (3,964 bản ghi)
├── Validation Set: 20% (1,322 bản ghi)
└── Test Set: 20% (1,321 bản ghi)

Stratified: Giữ nguyên tỷ lệ 78% safe / 22% risk trong mỗi tập
```

#### Ba mô hình Machine Learning

**1. Decision Tree (Cây quyết định)**

```javascript
// Tiền xử lý: Rời rạc hóa đặc trưng
const categoricalFeatures = (features) => {
  const scoreBand = (value) => 
    value < 5 ? 'yeu' : value < 6.5 ? 'tb' : value < 8 ? 'kha' : 'gioi';
  // ... tương tự cho các đặc trưng khác
};

// Training với thư viện decision-tree
const model = new DecisionTree('target', FEATURE_KEYS);
model.train(trainData);
```

**2. XGBoost (Extreme Gradient Boosting)**

```javascript
// Giữ nguyên đặc trưng số
const model = await XGBModel.create({
  task: 'classification',
  objective: 'binary:logistic',
  max_depth: 4,
  eta: 0.1,
  numRound: 50,
});
model.fit(trainFeatures, trainLabels);
```

**3. K-Means + Majority Classifier**

```javascript
// Chuẩn hóa dữ liệu (standardization)
const standardize = (trainRows) => {
  const means = [...]; // Trung bình mỗi đặc trưng
  const stds = [...];  // Độ lệch chuẩn
  return (x) => x.map((v, i) => (v - means[i]) / stds[i]);
};

// Phân cụm K-Means
const clusters = kmeans(standardizedData, 3, { seed: 42 });

// Gán nhãn cho mỗi cụm theo đa số (majority voting)
const clusterLabels = clusters.map(cluster => 
  cluster.riskCount >= cluster.safeCount ? 'RISK' : 'SAFE'
);
```

#### Chỉ số đánh giá

| Chỉ số | Công thức | Ý nghĩa |
|--------|-----------|---------|
| **Accuracy** | (TP + TN) / Total | Tỷ lệ dự đoán đúng tổng thể |
| **Precision** | TP / (TP + FP) | Độ chính xác khi cảnh báo nguy cơ |
| **Recall** | TP / (TP + FN) | Khả năng phát hiện sinh viên nguy cơ |
| **F1 Score** | 2 × (P × R) / (P + R) | Trung bình điều hòa của Precision và Recall |

### 2.3. Quy trình xử lý hệ thống

#### Training Pipeline

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│   CSV    │───▶│   Load   │───▶│   EDA    │───▶│  Split   │───▶│  Train   │
│   Data   │    │  & Clean │    │ Analysis │    │   Data   │    │  Models  │
└──────────┘    └──────────┘    └──────────┘    └──────────┘    └──────────┘
                                                                      │
                                                                      ▼
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Select  │◀───│  Compare │◀───│ Evaluate │◀───│   Test   │◀───│   Save   │
│   Best   │    │  Models  │    │ Metrics  │    │   Set    │    │  Models  │
└──────────┘    └──────────┘    └──────────┘    └──────────┘    └──────────┘
```

#### Prediction Pipeline

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│   User   │───▶│  Validate│───▶│  Select  │───▶│  Predict │───▶│  Return  │
│   Input  │    │   Input  │    │  Model   │    │   Risk   │    │  Result  │
└──────────┘    └──────────┘    └──────────┘    └──────────┘    └──────────┘
                                                                      │
                                                                      ▼
                                                               ┌──────────┐
                                                               │ Generate │
                                                               │ Recommend│
                                                               └──────────┘
```

### 2.4. Sơ đồ hệ thống

#### Kiến trúc tổng quan

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            SYSTEM ARCHITECTURE                               │
└─────────────────────────────────────────────────────────────────────────────┘

                              ┌──────────────┐
                              │    Users     │
                              │  (Browser)   │
                              └──────┬───────┘
                                     │ HTTP
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           KUBERNETES CLUSTER                                 │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         LOAD BALANCER                                │   │
│  └─────────────────────────────┬───────────────────────────────────────┘   │
│                                │                                            │
│  ┌─────────────────────────────▼───────────────────────────────────────┐   │
│  │                    APPLICATION LAYER (HPA: 2-10 pods)               │   │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐                 │   │
│  │  │  Pod 1  │  │  Pod 2  │  │  ...    │  │  Pod N  │                 │   │
│  │  │ Node.js │  │ Node.js │  │         │  │ Node.js │                 │   │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘                 │   │
│  └─────────────────────────────┬───────────────────────────────────────┘   │
│                                │                                            │
│  ┌─────────────────────────────▼───────────────────────────────────────┐   │
│  │                         DATA LAYER                                   │   │
│  │  ┌─────────────────────┐       ┌─────────────────────┐              │   │
│  │  │     PostgreSQL      │       │    Model Storage    │              │   │
│  │  └─────────────────────┘       └─────────────────────┘              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘

                              ┌──────────────┐
                              │   CI/CD      │
                              │   GitHub     │
                              │   Actions    │
                              └──────────────┘
```

#### Component Diagram

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   PUBLIC/UI     │     │   SRC/API       │     │   SRC/ML        │
│                 │     │                 │     │                 │
│  index.html     │────▶│  server.js      │────▶│  models.js      │
│  (Frontend)     │     │  (REST API)     │     │  (ML Models)    │
│                 │     │                 │     │                 │
│  - Form input   │     │  Endpoints:     │     │  - Decision Tree│
│  - Results      │     │  - GET /        │     │  - XGBoost      │
│                 │     │  - GET /health  │     │  - K-Means      │
│                 │     │  - POST /predict│     │                 │
└─────────────────┘     └────────┬────────┘     └────────┬────────┘
                                 │                       │
                                 ▼                       ▼
                        ┌─────────────────┐     ┌─────────────────┐
                        │   SRC/DATA      │     │   SRC/EDA       │
                        │                 │     │                 │
                        │  data.js        │     │  eda.js         │
                        │  - Load CSV     │     │  - Statistics   │
                        │  - Transform    │     │  - Correlation  │
                        │  - Split        │     │  - Outliers     │
                        └─────────────────┘     └─────────────────┘
```

---

## 3. Kết quả

### 3.1. Tiền xử lý dữ liệu

#### Kiểm tra dữ liệu thiếu (Missing Values)

```
Kết quả: ✓ Không có missing values - Dữ liệu đầy đủ 100%
```

| Đặc trưng | Missing Count | Missing % |
|-----------|---------------|-----------|
| hours_studied | 0 | 0% |
| attendance | 0 | 0% |
| previous_scores | 0 | 0% |
| sleep_hours | 0 | 0% |
| tutoring_sessions | 0 | 0% |

#### Phân bố lớp (Class Distribution)

```
┌─────────────────────────────────────────────────────────────┐
│                    PHÂN BỐ LỚP                              │
├─────────────────────────────────────────────────────────────┤
│  ████████████████████████████████████████  78.0% Safe       │
│  ████████████                              22.0% Risk       │
└─────────────────────────────────────────────────────────────┘
```

| Lớp | Số lượng | Tỷ lệ |
|-----|----------|-------|
| Nguy cơ thấp (Safe) | 5,155 | 78.02% |
| Nguy cơ cao (Risk) | 1,452 | 21.98% |
| **Tỷ lệ imbalance** | - | **3.55:1** |

**Nhận xét:** Dữ liệu mất cân bằng (imbalanced), cần lưu ý khi đánh giá model.

### 3.2. Phân tích dữ liệu khám phá (EDA)

#### Thống kê mô tả các đặc trưng

| Đặc trưng | Min | Max | Mean | Median | Std |
|-----------|-----|-----|------|--------|-----|
| Số giờ tự học/tuần | 1 | 44 | 19.98 | 20 | 5.99 |
| Tỷ lệ chuyên cần (%) | 60 | 100 | 79.98 | 80 | 11.55 |
| Điểm TB trước đó | 5 | 10 | 7.51 | 7.5 | 1.44 |
| Số giờ ngủ/ngày | 4 | 10 | 7.03 | 7 | 1.47 |
| Số buổi phụ đạo/tháng | 0 | 8 | 1.49 | 1 | 1.23 |

#### Tương quan với Điểm thi (Correlation)

```
Tỷ lệ chuyên cần        ████████████████████████  r = 0.5811 (Mạnh)
Số giờ tự học           █████████████████        r = 0.4455 (Trung bình)
Điểm TB trước đó        ██████                   r = 0.1751 (Yếu)
Số buổi phụ đạo         █████                    r = 0.1565 (Yếu)
Số giờ ngủ              █                        r = -0.0170 (Rất yếu)
```

**Insight quan trọng:**
- **Tỷ lệ chuyên cần** có tương quan mạnh nhất với điểm thi (r = 0.58)
- **Số giờ tự học** cũng có ảnh hưởng đáng kể (r = 0.45)
- **Số giờ ngủ** gần như không tương quan với điểm thi

#### Phát hiện Outliers (IQR Method)

| Đặc trưng | Số outliers | Tỷ lệ | Ngưỡng |
|-----------|-------------|-------|--------|
| Số giờ tự học/tuần | 43 | 0.65% | [4, 36] |
| Số buổi phụ đạo/tháng | 430 | 6.51% | [-0.5, 3.5] |

### 3.3. Xây dựng mô hình

#### Kết quả đánh giá trên Test Set

| Mô hình | Accuracy | Precision | Recall | F1 Score |
|---------|----------|-----------|--------|----------|
| **XGBoost** ⭐ | **88.5%** | 78.5% | **65.5%** | **71.4%** |
| Decision Tree | 80.8% | **86.0%** | 14.8% | 25.3% |
| K-Means + Majority | 78.0% | 0% | 0% | 0% |

#### Confusion Matrix

**XGBoost (Best Model):**
```
                    Predicted
                 Safe    Risk
Actual  Safe     981      42    
        Risk     100     190    

TP=190, TN=981, FP=42, FN=100
```

**Decision Tree:**
```
                    Predicted
                 Safe    Risk
Actual  Safe    1000      23    
        Risk     247      43    

TP=43, TN=1000, FP=23, FN=247
```

**K-Means:**
```
                    Predicted
                 Safe    Risk
Actual  Safe    1023       0    
        Risk     290       0    

TP=0, TN=1023, FP=0, FN=290
```

#### Phân tích kết quả

**1. XGBoost (Mô hình tốt nhất):**
- F1 Score cao nhất (71.4%) - cân bằng tốt giữa Precision và Recall
- Phát hiện được 65.5% sinh viên nguy cơ (190/290)
- Chỉ cảnh báo nhầm 42 sinh viên - có thể chấp nhận được

**2. Decision Tree:**
- Precision cao (86%) nhưng Recall rất thấp (14.8%)
- Bỏ sót 85% sinh viên cần hỗ trợ (247/290)
- Quá "thận trọng", chỉ cảnh báo khi rất chắc chắn

**3. K-Means:**
- Hoàn toàn thất bại với F1 = 0%
- Dự đoán tất cả là "Safe" do dữ liệu imbalanced
- Không phù hợp cho bài toán classification

### 3.4. Giao diện người dùng

#### Màn hình chính (Web UI)

```
┌─────────────────────────────────────────────────────────────────┐
│          HỆ THỐNG DỰ ĐOÁN KẾT QUẢ HỌC TẬP                      │
│                     Đề tài 13 - PTIT                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  THÔNG TIN HỌC TẬP                                      │   │
│  │                                                          │   │
│  │  Số giờ tự học/tuần:        [      15      ] (1-44)     │   │
│  │  Tỷ lệ chuyên cần (%):      [      75      ] (60-100)   │   │
│  │  Điểm TB kỳ trước:          [      5.5     ] (0-10)     │   │
│  │  Số giờ ngủ/ngày:           [      6       ] (4-10)     │   │
│  │  Số buổi phụ đạo/tháng:     [      0       ] (0-8)      │   │
│  │                                                          │   │
│  │                    [ DỰ ĐOÁN ]                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  KẾT QUẢ DỰ ĐOÁN                                        │   │
│  │                                                          │   │
│  │  ┌─────────────────────────────────────────────────┐    │   │
│  │  │            ⚠️ CÓ NGUY CƠ                        │    │   │
│  │  │         Mô hình: XGBoost                        │    │   │
│  │  └─────────────────────────────────────────────────┘    │   │
│  │                                                          │   │
│  │  KHUYẾN NGHỊ:                                            │   │
│  │  • Nên củng cố kiến thức các môn trước và làm thêm       │   │
│  │    bài tập ứng dụng.                                     │   │
│  │  • Cố gắng duy trì tỷ lệ chuyên cần trên 85%.           │   │
│  │  • Nên đăng ký lớp phụ đạo hoặc nhờ bạn học giỏi        │   │
│  │    hỗ trợ.                                               │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ⚠️ Lưu ý: Đây chỉ là dự đoán tham khảo, không phải kết       │
│     luận chính thức về năng lực học tập của sinh viên.         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### API Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/` | Trang chủ Web UI |
| GET | `/api/health` | Health check |
| GET | `/api/metrics` | Thông tin model và dataset |
| POST | `/api/predict` | Dự đoán nguy cơ |

**Ví dụ API Request/Response:**

```bash
# Request
curl -X POST http://localhost:3000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "features": {
      "hours_studied": 15,
      "attendance": 75,
      "previous_scores": 5.5,
      "sleep_hours": 6,
      "tutoring_sessions": 0
    }
  }'

# Response
{
  "model": "XGBoost",
  "atRisk": true,
  "recommendations": [
    "Nên củng cố kiến thức các môn trước và làm thêm bài tập ứng dụng.",
    "Cố gắng duy trì tỷ lệ chuyên cần trên 85% để không bỏ lỡ kiến thức.",
    "Nên đăng ký lớp phụ đạo hoặc nhờ bạn học giỏi hỗ trợ."
  ]
}
```

### 3.5. Kiểm thử và cải tiến

#### Unit Tests

```
npm test

✓ calculateMetrics returns correct values for perfect predictions (1.5ms)
✓ calculateMetrics handles all false positives (0.5ms)  
✓ calculateMetrics handles all false negatives (0.3ms)
✓ trainModels returns expected structure (2847ms)
✓ trainModels best model is XGBoost (0.1ms)

Tests: 5 passed, 5 total
Time: 3.2s
```

#### Integration Tests (Demo Check)

```
npm run demo:check

╔══════════════════════════════════════════════════════════════╗
║           🎯 ĐỀ TÀI 13 - KIỂM TRA TRƯỚC DEMO                 ║
╚══════════════════════════════════════════════════════════════╝

📁 [1/6] KIỂM TRA FILES QUAN TRỌNG
  ✅ package.json
  ✅ src/models.js
  ✅ Dockerfile
  ... (16 files checked)

📊 [2/6] KIỂM TRA DATASET
  ✅ Load dataset (6607 records)
  ✅ Phân phối labels hợp lý (At Risk: 1452, Safe: 5155)

📈 [3/6] KIỂM TRA EDA
  ✅ Feature statistics
  ✅ Correlation matrix
  ✅ Outliers detection

🤖 [4/6] KIỂM TRA ML MODELS
  ✅ XGBoost (Acc: 88.5%, F1: 71.4%)
  ✅ Decision Tree (Acc: 80.8%, F1: 25.3%)
  ✅ K-Means (Acc: 78.0%, F1: 0.0%)

🌐 [5/6] KIỂM TRA PREDICTION
  ✅ Predict sinh viên nguy cơ: CÓ NGUY CƠ
  ✅ Predict sinh viên an toàn: AN TOÀN

📂 [6/6] KIỂM TRA CẤU TRÚC DỰ ÁN
  ✅ Thư mục src/, data/, docs/, k8s/...

════════════════════════════════════════════════════════════════
📋 KẾT QUẢ: ✅ 42/42 PASSED
════════════════════════════════════════════════════════════════
```

#### DevOps/MLOps Implementation

**1. Docker:**
- Multi-stage build để giảm image size
- Non-root user cho security
- Health check endpoint

**2. Kubernetes:**
- Deployment với 2-10 replicas
- HPA auto-scaling (CPU > 70%)
- ConfigMap và Secrets
- PostgreSQL StatefulSet

**3. CI/CD (GitHub Actions):**
- **CI Pipeline:** Lint → Test → Train → Security Scan → Build
- **CD Pipeline:** Build → Push GHCR → Deploy Staging → Deploy Production

---

## 4. Tác động dự kiến

### 4.1. Thành tựu và Lợi ích

#### Thành tựu kỹ thuật

| Thành tựu | Chi tiết |
|-----------|----------|
| **CLO1 hoàn thành** | 3 mô hình ML với đánh giá đầy đủ |
| **CLO2 hoàn thành** | Docker, Kubernetes, CI/CD, PostgreSQL |
| **Best Model** | XGBoost với F1 = 71.4% |
| **Recall** | Phát hiện 65.5% sinh viên nguy cơ |
| **Documentation** | Báo cáo, hướng dẫn, slides đầy đủ |

#### Lợi ích cho cố vấn học tập

1. **Phát hiện sớm:** Hệ thống cảnh báo sinh viên có nguy cơ trước kỳ thi
2. **Tiết kiệm thời gian:** Tự động hóa việc phân tích dữ liệu học tập
3. **Gợi ý cá nhân hóa:** Đề xuất cụ thể cho từng sinh viên
4. **Dễ sử dụng:** Giao diện web đơn giản, không cần cài đặt

#### Lợi ích cho sinh viên

1. **Tự đánh giá:** Biết được tình trạng học tập của mình
2. **Khuyến nghị cải thiện:** Nhận gợi ý cụ thể để nâng cao kết quả
3. **Can thiệp kịp thời:** Có cơ hội điều chỉnh trước kỳ thi

### 4.2. Cải tiến trong tương lai

#### Ngắn hạn (1-3 tháng)

| Cải tiến | Mô tả |
|----------|-------|
| **SMOTE/Class weighting** | Xử lý tốt hơn dữ liệu imbalanced |
| **Feature engineering** | Thêm đặc trưng mới (tỷ lệ hours/attendance) |
| **Hyperparameter tuning** | Grid search để tìm params tối ưu |
| **Model versioning** | MLflow để quản lý phiên bản model |

#### Trung hạn (3-6 tháng)

| Cải tiến | Mô tả |
|----------|-------|
| **Deep Learning** | Thử Neural Network cho comparison |
| **Real-time monitoring** | Prometheus + Grafana |
| **A/B Testing** | So sánh hiệu quả các model trong production |
| **User feedback loop** | Thu thập feedback để cải thiện model |

#### Dài hạn (6-12 tháng)

| Cải tiến | Mô tả |
|----------|-------|
| **Dữ liệu thực PTIT** | Tích hợp với hệ thống LMS của trường |
| **Multi-task learning** | Dự đoán cả điểm số, không chỉ nguy cơ |
| **Mobile app** | Ứng dụng di động cho sinh viên |
| **LLM Integration** | Chatbot tư vấn học tập với AI |

### 4.3. Giới hạn của dự án

| Giới hạn | Giải thích |
|----------|-----------|
| **Dữ liệu synthetic** | Dataset từ Kaggle, chưa validate trên dữ liệu PTIT thực |
| **Chỉ 5 đặc trưng** | Có thể bỏ sót các yếu tố quan trọng khác |
| **Ngưỡng cố định** | Ngưỡng 6.5 có thể cần điều chỉnh theo từng môn |
| **Không real-time** | Model train offline, không cập nhật liên tục |

---

## 5. Kết luận

### Tóm tắt kết quả

Dự án đã hoàn thành đầy đủ các yêu cầu của Đề tài 13:

**CLO1 - Mô hình xử lý thông minh:**
- ✅ Triển khai và so sánh 3 mô hình: Decision Tree, XGBoost, K-Means
- ✅ XGBoost đạt kết quả tốt nhất với F1 = 71.4%
- ✅ EDA chi tiết với báo cáo đầy đủ

**CLO2 - Kiến trúc & Quy trình phát triển:**
- ✅ Web Portal hoàn chỉnh với Node.js
- ✅ Docker containerization
- ✅ Kubernetes với auto-scaling (HPA)
- ✅ CI/CD với GitHub Actions
- ✅ PostgreSQL database schema

**Sản phẩm bàn giao:**
- ✅ Web Portal cho sinh viên và cố vấn học tập
- ✅ Pipeline MLOps hoàn chỉnh
- ✅ Báo cáo kỹ thuật và documentation đầy đủ

### Bài học kinh nghiệm

1. **Chọn model phù hợp:** K-Means không phù hợp cho classification với dữ liệu imbalanced
2. **Metric quan trọng:** F1 Score quan trọng hơn Accuracy khi dữ liệu mất cân bằng
3. **Recall vs Precision:** Trong bài toán này, Recall (phát hiện nguy cơ) quan trọng hơn
4. **DevOps từ đầu:** Nên setup Docker/CI-CD sớm để tránh vấn đề "works on my machine"

### Lời cảm ơn

Nhóm xin gửi lời cảm ơn đến:
- Thầy/cô giảng dạy môn Phát triển Hệ thống Thông minh
- Các bạn trong lớp đã hỗ trợ và góp ý
- Kaggle community đã cung cấp dataset

---

## 6. Nhận xét của giáo viên

*(Phần này dành cho giáo viên nhận xét)*

| Tiêu chí | Điểm | Nhận xét |
|----------|------|----------|
| CLO1: Mô hình ML | /10 | |
| CLO2: DevOps/MLOps | /10 | |
| Báo cáo & Documentation | /10 | |
| Demo | /10 | |
| **Tổng điểm** | **/40** | |

**Nhận xét chung:**

_______________________________________________________________

_______________________________________________________________

_______________________________________________________________

**Chữ ký giáo viên:**

_______________________________________________________________

**Ngày:** ____/____/________

---

## Phụ lục

### A. Hướng dẫn chạy demo

```bash
# Option 1: Local
cd de13-local
npm install
npm test
npm run train
npm start
# Truy cập: http://localhost:3000

# Option 2: Docker
docker-compose up -d
# App: http://localhost:3000
# pgAdmin: http://localhost:5050

# Option 3: Kubernetes
kubectl apply -f k8s/
kubectl port-forward svc/student-prediction-service 3000:80 -n student-prediction
```

### B. Cấu trúc thư mục

```
de13-local/
├── .github/workflows/     # CI/CD Pipelines
├── data/                  # Dataset
├── db/                    # Database scripts
├── docs/                  # Documentation
├── k8s/                   # Kubernetes manifests
├── models/                # Model metadata
├── public/                # Web UI
├── reports/               # EDA & metrics reports
├── scripts/               # Utility scripts
├── src/                   # Source code
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

### C. Tài liệu tham khảo

1. Kaggle - Student Performance Factors Dataset
2. XGBoost Documentation: https://xgboost.readthedocs.io/
3. Scikit-learn Documentation: Machine Learning Algorithms
4. Kubernetes Documentation: https://kubernetes.io/docs/

---

**HẾT BÁO CÁO**
