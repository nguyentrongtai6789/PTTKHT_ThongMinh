# 📊 Đề Tài 13 - Slide Trình Bày

> **Hệ thống Dự đoán Kết quả Học tập sử dụng Machine Learning**
> 
> Nhóm: K25DTCN431 | K25DTCN438 | K25DTCN455

---

## Slide 1: Giới thiệu

### 🎯 Mục tiêu

**Xây dựng hệ thống ML dự đoán sinh viên có nguy cơ điểm thấp**

- Hỗ trợ cố vấn học tập can thiệp sớm
- So sánh 3 phương pháp ML khác nhau
- Triển khai hoàn chỉnh với DevOps/MLOps

---

## Slide 2: Dataset

### 📊 Student Performance Factors (Kaggle)

| Thông số | Giá trị |
|----------|---------|
| Nguồn | Kaggle |
| Số lượng | **6,607** sinh viên |
| Thang điểm | **0-10** (phù hợp VN) |
| Ngưỡng nguy cơ | **< 6.5** |

### Features sử dụng:
- `hours_studied` - Giờ tự học/tuần (1-44)
- `attendance` - Tỷ lệ chuyên cần (60-100%)
- `previous_scores` - Điểm TB trước (0-10)
- `sleep_hours` - Giờ ngủ/ngày (4-10)
- `tutoring_sessions` - Buổi phụ đạo/tháng (0-8)

---

## Slide 3: CLO1 - Ba Mô hình ML

### 🌳 1. Decision Tree
```
Supervised Learning
├── Feature Discretization
├── If-then rules
└── Dễ giải thích
```

### 🚀 2. XGBoost (Best)
```
Gradient Boosting
├── Ensemble nhiều cây yếu
├── Học từ sai số
└── Hiệu quả cao
```

### 📍 3. K-Means
```
Unsupervised Learning
├── Clustering (2 nhóm)
├── Majority Voting
└── Không phù hợp classification
```

---

## Slide 4: Kết quả So sánh

### 📈 Metrics trên Test Set

| Mô hình | Accuracy | Precision | Recall | **F1 Score** |
|---------|----------|-----------|--------|--------------|
| **XGBoost** ⭐ | 88.5% | 78.5% | 65.5% | **71.4%** |
| Decision Tree | 80.8% | 86.0% | 14.8% | 25.3% |
| K-Means | 78.0% | 0% | 0% | 0% |

### 🏆 Kết luận: XGBoost là mô hình tốt nhất

- Cân bằng giữa Precision và Recall
- F1 Score cao nhất (71.4%)
- Phù hợp production deployment

---

## Slide 5: CLO2 - Kiến trúc Hệ thống

```
┌─────────────────────────────────────────────────────────┐
│                    GitHub Actions                        │
│         CI: Lint → Test → Train → Scan → Build          │
│         CD: Deploy Staging → Deploy Production          │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                     Kubernetes                           │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌──────────┐   │
│  │  Pod 1  │  │  Pod 2  │  │  ...    │  │  Pod 10  │   │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬─────┘   │
│       │            │            │             │          │
│       └────────────┴─────┬──────┴─────────────┘          │
│                          │                               │
│                    ┌─────▼─────┐                         │
│                    │  Service  │                         │
│                    └─────┬─────┘                         │
│                          │                               │
│         HPA: 2-10 pods, CPU > 70% auto-scale            │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
                    ┌───────────────┐
                    │  PostgreSQL   │
                    │   Database    │
                    └───────────────┘
```

---

## Slide 6: Docker & Container

### 🐳 Dockerfile Features

```dockerfile
# Multi-stage build (giảm image size)
FROM node:20-alpine AS builder
...
FROM node:20-alpine

# Security: Non-root user
RUN adduser -u 1001 appuser
USER appuser

# Health check
HEALTHCHECK CMD wget -qO- http://localhost:3000/api/health
```

### 📦 Docker Compose

| Service | Port | Mô tả |
|---------|------|-------|
| app | 3000 | Node.js API |
| postgres | 5432 | Database |
| pgadmin | 5050 | DB Admin UI |

---

## Slide 7: Kubernetes & Auto-scaling

### ⚙️ Horizontal Pod Autoscaler

```yaml
spec:
  minReplicas: 2      # Tối thiểu
  maxReplicas: 10     # Tối đa
  metrics:
    - resource:
        name: cpu
        averageUtilization: 70  # Trigger
```

### 🔄 Scaling Logic

```
CPU < 70%  →  Giữ nguyên (2 pods)
CPU > 70%  →  Scale up (+1 pod)
CPU > 70%  →  Tiếp tục scale (tối đa 10)
Traffic ↓  →  Scale down (về 2 pods)
```

---

## Slide 8: CI/CD Pipeline

### 🔁 Continuous Integration

```
Push Code
    │
    ▼
┌───────────────────────────────────────┐
│  1. Lint      - ESLint code quality   │
│  2. Test      - Unit tests (5 tests)  │
│  3. Train     - ML pipeline           │
│  4. Security  - Trivy vulnerability   │
│  5. Build     - Docker image          │
└───────────────────────────────────────┘
```

### 🚀 Continuous Deployment

```
Main Branch  → Auto deploy Staging
Release Tag  → Manual approve → Production
```

---

## Slide 9: Demo Web UI

### 🖥️ Giao diện người dùng

**Input Form:**
- Giờ tự học/tuần
- Tỷ lệ chuyên cần (%)
- Điểm trung bình trước
- Giờ ngủ/ngày
- Số buổi phụ đạo

**Output:**
- Kết quả: CÓ NGUY CƠ / AN TOÀN
- Mô hình sử dụng: XGBoost
- Gợi ý cá nhân hóa

---

## Slide 10: Tổng kết

### ✅ Hoàn thành

| Yêu cầu | Status |
|---------|--------|
| **CLO1**: 3 mô hình ML | ✅ |
| **CLO1**: EDA chi tiết | ✅ |
| **CLO1**: Unit tests | ✅ |
| **CLO2**: Docker container | ✅ |
| **CLO2**: Kubernetes + HPA | ✅ |
| **CLO2**: CI/CD Pipeline | ✅ |
| **CLO2**: Database Schema | ✅ |

### 🔮 Hướng phát triển

- Thêm Neural Network / Deep Learning
- Real-time monitoring với Prometheus/Grafana
- Mobile app cho sinh viên

---

## Slide 11: Q&A

### ❓ Câu hỏi thường gặp

1. **Tại sao XGBoost tốt nhất?**
   - F1 Score cao nhất, cân bằng Precision/Recall

2. **K-Means F1 = 0% vì sao?**
   - Unsupervised, không thiết kế cho classification

3. **HPA hoạt động ra sao?**
   - Auto-scale 2→10 pods khi CPU > 70%

4. **Ngưỡng 6.5 từ đâu?**
   - Theo chuẩn điểm VN: D = 5.0-6.4

---

## 📎 Tài liệu tham khảo

| Tài liệu | Link |
|----------|------|
| Dataset | [Kaggle - Student Performance Factors](https://www.kaggle.com/datasets/lainguyn123/student-performance-factors) |
| XGBoost | [XGBoost Documentation](https://xgboost.readthedocs.io/) |
| Kubernetes | [K8s Documentation](https://kubernetes.io/docs/) |

---

## 🙏 Cảm ơn thầy/cô đã lắng nghe!

**Nhóm sẵn sàng trả lời câu hỏi**

---

> 💡 Tip: Có thể sử dụng [Marp](https://marp.app/) hoặc [reveal.js](https://revealjs.com/) để convert Markdown này sang slides PowerPoint/PDF
