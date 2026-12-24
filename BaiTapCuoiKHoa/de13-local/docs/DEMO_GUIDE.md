# 🎤 Hướng Dẫn Demo - Đề Tài 13

## Thông tin chung

| Thông tin | Chi tiết |
|-----------|----------|
| **Đề tài** | Hệ thống Dự đoán Kết quả Học tập |
| **Nhóm** | K25DTCN431, K25DTCN438, K25DTCN455 |
| **Thời lượng demo** | 10-15 phút |
| **Yêu cầu** | CLO1 (ML) + CLO2 (DevOps/MLOps) |

---

## 📋 Checklist Trước Demo

### Chuẩn bị môi trường (trước 30 phút)

- [ ] Mở Terminal tại thư mục `de13-local/`
- [ ] Chạy `npm install` để đảm bảo dependencies
- [ ] Chạy `npm test` để verify tests pass
- [ ] Chạy `npm run train` để có file reports mới
- [ ] Chạy `npm start` để server sẵn sàng
- [ ] Mở browser tại `http://localhost:3000`
- [ ] Mở sẵn các file cần show (VSCode/Kiro)

### Files cần mở sẵn

```
📁 Tabs cần mở trong IDE:
├── src/models.js          # Code 3 mô hình ML
├── src/eda.js             # Code EDA
├── reports/BaoCao_EDA.txt # Kết quả EDA
├── reports/PhanTich_MoHinh.md  # Phân tích mô hình
├── Dockerfile             # Docker config
├── docker-compose.yml     # Compose config
├── k8s/deployment.yml     # Kubernetes
├── k8s/hpa.yml            # Auto-scaling
└── .github/workflows/ci.yml  # CI/CD
```

---

## 🎬 Kịch Bản Demo Chi Tiết

### Phần 1: Giới thiệu (2 phút)

**Nói:**
> "Nhóm em xin trình bày Đề tài 13 - Hệ thống Dự đoán Kết quả Học tập sử dụng Machine Learning."

**Show slide/README:**
- Mục tiêu: Dự đoán sinh viên có nguy cơ điểm thấp
- Dataset: Kaggle - 6,607 sinh viên, thang điểm 10 (phù hợp VN)
- 3 mô hình: Decision Tree, XGBoost, K-Means

---

### Phần 2: Demo CLO1 - Mô hình ML (5 phút)

#### 2.1. Chạy Training Pipeline

```bash
# Terminal
npm run train
```

**Nói:**
> "Đây là pipeline training, bao gồm EDA và train 3 mô hình."

**Kết quả hiển thị:**
```
=== THỐNG KÊ MÔ TẢ ===
Số lượng mẫu: 6607
...

=== HUẤN LUYỆN MÔ HÌNH ===
Decision Tree...
XGBoost...
K-Means...

=== KẾT QUẢ ĐÁNH GIÁ ===
XGBoost: Accuracy=88.5%, F1=71.4% ⭐ Best
```

#### 2.2. Show Code Mô hình

**Mở file `src/models.js`**, scroll đến:

```javascript
// Decision Tree - line ~30
export function trainDecisionTree(features, labels) {
  // Feature discretization
  const { discretizedFeatures, boundaries } = discretizeFeatures(features);
  ...
}

// XGBoost - line ~90
export async function trainXGBoost(features, labels) {
  const params = {
    max_depth: 5,
    eta: 0.1,
    num_round: 50
  };
  ...
}

// K-Means - line ~130
export function trainKMeans(features, labels) {
  const kmeans = kMeans(features, 2); // 2 clusters
  ...
}
```

**Nói:**
> "Em implement 3 mô hình khác nhau:
> - Decision Tree: Cây quyết định với feature discretization
> - XGBoost: Gradient boosting - cho kết quả tốt nhất
> - K-Means: Clustering - không phù hợp cho bài toán classification"

#### 2.3. Demo Web UI Prediction

**Trên browser `http://localhost:3000`:**

1. **Trường hợp Sinh viên NGUY CƠ:**
   ```
   Giờ tự học: 5
   Chuyên cần: 65%
   Điểm trước: 4.5
   Giờ ngủ: 5
   Phụ đạo: 0
   ```
   → Click "Dự đoán" → Kết quả: **CÓ NGUY CƠ** (màu đỏ)

2. **Trường hợp Sinh viên AN TOÀN:**
   ```
   Giờ tự học: 25
   Chuyên cần: 95%
   Điểm trước: 8.0
   Giờ ngủ: 8
   Phụ đạo: 2
   ```
   → Click "Dự đoán" → Kết quả: **AN TOÀN** (màu xanh)

**Nói:**
> "Hệ thống đưa ra dự đoán và gợi ý cá nhân hóa cho sinh viên."

#### 2.4. Show EDA Results

**Mở file `reports/BaoCao_EDA.txt`:**

**Nói:**
> "EDA phân tích dataset:
> - Không có missing values
> - Phát hiện outliers bằng IQR
> - Correlation: previous_scores có tương quan mạnh nhất với Exam_Score"

---

### Phần 3: Demo CLO2 - DevOps/MLOps (5 phút)

#### 3.1. Docker

**Show file `Dockerfile`:**

```dockerfile
# Multi-stage build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine
# Non-root user for security
RUN addgroup -g 1001 appgroup && adduser -u 1001 appuser -G appgroup -D
...
```

**Nói:**
> "Docker sử dụng multi-stage build để giảm image size, chạy với non-root user để bảo mật."

**Show file `docker-compose.yml`:**

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
  postgres:
    image: postgres:15-alpine
  pgadmin:
    image: dpage/pgadmin4
```

**Nói:**
> "Docker Compose orchestrate 3 services: App, PostgreSQL, và pgAdmin."

#### 3.2. Kubernetes

**Show file `k8s/deployment.yml`:**

```yaml
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: student-prediction
          resources:
            limits:
              memory: "256Mi"
              cpu: "500m"
```

**Show file `k8s/hpa.yml`:**

```yaml
spec:
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          averageUtilization: 70
```

**Nói:**
> "Kubernetes deployment với HPA - tự động scale từ 2 đến 10 pods khi CPU > 70%."

#### 3.3. CI/CD Pipeline

**Show file `.github/workflows/ci.yml`:**

```yaml
jobs:
  lint:        # Code quality
  test:        # Unit tests
  train:       # Training pipeline
  security:    # Trivy scan
  build:       # Docker build
```

**Nói:**
> "CI Pipeline chạy khi push code: Lint → Test → Train → Security Scan → Build Docker image."

#### 3.4. Database Schema

**Show file `db/init.sql`:**

```sql
CREATE TABLE students (...)
CREATE TABLE predictions (...)
CREATE TABLE model_metrics (...)
```

**Nói:**
> "PostgreSQL lưu trữ thông tin sinh viên, lịch sử predictions, và metrics của model."

---

### Phần 4: Kết quả & So sánh (2 phút)

**Show file `reports/PhanTich_MoHinh.md`:**

| Mô hình | Accuracy | F1 Score | Nhận xét |
|---------|----------|----------|----------|
| **XGBoost** ⭐ | 88.5% | 71.4% | Tốt nhất, cân bằng |
| Decision Tree | 80.8% | 25.3% | Precision cao, Recall thấp |
| K-Means | 78.0% | 0% | Không phù hợp classification |

**Nói:**
> "XGBoost cho kết quả tốt nhất với F1=71.4%. K-Means không phù hợp vì là unsupervised learning."

---

### Phần 5: Tổng kết (1 phút)

**Nói:**
> "Tổng kết, nhóm đã hoàn thành:
> - **CLO1**: 3 mô hình ML với EDA đầy đủ
> - **CLO2**: Docker, Kubernetes với auto-scaling, CI/CD pipeline
> - **Hướng phát triển**: Thêm mô hình Neural Network, Real-time monitoring
>
> Nhóm em xin kết thúc phần trình bày. Mời thầy/cô đặt câu hỏi."

---

## ❓ Câu Hỏi Thường Gặp & Trả Lời

### Q1: Tại sao chọn XGBoost làm mô hình chính?

**Trả lời:**
> "XGBoost cho F1 Score cao nhất (71.4%), cân bằng giữa Precision và Recall. Decision Tree có Precision cao (86%) nhưng Recall rất thấp (14.8%), nghĩa là bỏ sót nhiều sinh viên nguy cơ. K-Means không phù hợp vì là unsupervised learning."

### Q2: Tại sao K-Means có F1 = 0%?

**Trả lời:**
> "K-Means là thuật toán clustering (unsupervised), không được thiết kế cho classification. Nó nhóm dữ liệu theo similarity mà không biết label thực, nên khi dùng majority voting trong mỗi cluster, kết quả rất kém."

### Q3: Dataset từ đâu và tại sao phù hợp?

**Trả lời:**
> "Dataset từ Kaggle - Student Performance Factors với 6,607 records. Thang điểm 0-10 phù hợp hệ thống chấm điểm Việt Nam. Features như giờ tự học, chuyên cần, điểm trước đó phản ánh thực tế sinh viên Việt Nam."

### Q4: HPA hoạt động như thế nào?

**Trả lời:**
> "HPA (Horizontal Pod Autoscaler) monitor CPU usage. Khi CPU trung bình > 70%, nó tự động tạo thêm pods (tối đa 10). Khi traffic giảm, nó scale down về tối thiểu 2 pods. Giúp tối ưu tài nguyên và xử lý spike traffic."

### Q5: CI/CD pipeline gồm những gì?

**Trả lời:**
> "CI gồm 5 jobs: Lint (kiểm tra code style), Test (unit tests), Train (chạy training pipeline), Security (Trivy scan vulnerabilities), Build (tạo Docker image). CD deploy tự động lên staging khi push, lên production khi release."

### Q6: Làm sao đảm bảo bảo mật trong Docker?

**Trả lời:**
> "Sử dụng multi-stage build để giảm attack surface, chạy với non-root user (appuser), không copy node_modules development dependencies, và Trivy scan image trước khi deploy."

### Q7: Giải thích feature discretization trong Decision Tree?

**Trả lời:**
> "Decision Tree library yêu cầu categorical features. Em chuyển đổi continuous features thành categories, ví dụ: hours_studied < 10 thành 'low', 10-20 thành 'medium', > 20 thành 'high'. Điều này giúp cây quyết định dễ hiểu hơn."

### Q8: Tại sao ngưỡng nguy cơ là 6.5?

**Trả lời:**
> "Theo hệ thống giáo dục Việt Nam, điểm D (5.0-6.4) là mức cảnh báo. Chọn 6.5 để phát hiện sớm sinh viên có nguy cơ rớt xuống mức D hoặc F, giúp can thiệp kịp thời."

---

## 🔧 Troubleshooting

### Server không chạy

```bash
# Check port 3000
netstat -ano | findstr :3000
# Kill process nếu cần
taskkill /PID <pid> /F
# Chạy lại
npm start
```

### Docker build lỗi

```bash
# Clear cache
docker system prune -a
# Build lại
docker-compose build --no-cache
```

### Browser cache cũ

```
Ctrl + Shift + R (Hard reload)
```

---

## 📱 Demo Offline (Backup)

Nếu không có mạng hoặc máy có vấn đề, chuẩn bị sẵn:

1. **Screenshots** của Web UI với 2 kết quả (nguy cơ/an toàn)
2. **Video recording** ~3 phút demo flow
3. **PDF export** của reports/PhanTich_MoHinh.md
4. **Terminal output** của `npm run train` save ra file

---

## ⏱ Timeline Demo

| Thời gian | Nội dung | Người trình bày |
|-----------|----------|-----------------|
| 0:00 - 2:00 | Giới thiệu đề tài | Tài (Trưởng nhóm) |
| 2:00 - 4:00 | Demo Training & EDA | Giang |
| 4:00 - 7:00 | Demo Web UI & Models | Hiệu |
| 7:00 - 10:00 | Demo Docker/K8s/CI-CD | Tài |
| 10:00 - 12:00 | Tổng kết & Kết quả | Tài |
| 12:00 - 15:00 | Q&A | Cả nhóm |

---

## 📞 Liên hệ hỗ trợ

Nếu gặp vấn đề kỹ thuật trước demo, liên hệ:
- **Tài**: [email] - Tích hợp, DevOps
- **Giang**: [email] - Data, EDA  
- **Hiệu**: [email] - Models, Tests

---

**Chúc nhóm demo thành công! 🎉**
