# Đề tài 13 — Hệ thống Dự đoán Kết quả Học tập

[![CI Pipeline](https://github.com/your-repo/student-prediction/actions/workflows/ci.yml/badge.svg)](https://github.com/your-repo/student-prediction/actions/workflows/ci.yml)
[![CD Pipeline](https://github.com/your-repo/student-prediction/actions/workflows/cd.yml/badge.svg)](https://github.com/your-repo/student-prediction/actions/workflows/cd.yml)

## 📋 Mục lục

- [Giới thiệu](#-giới-thiệu)
- [Tính năng](#-tính-năng)
- [Kiến trúc hệ thống](#-kiến-trúc-hệ-thống)
- [Cài đặt & Chạy](#-cài-đặt--chạy)
- [API Documentation](#-api-documentation)
- [Kết quả ML Models](#-kết-quả-ml-models)
- [Triển khai Production](#-triển-khai-production)
- [Tài liệu](#-tài-liệu)
- [Thành viên nhóm](#-thành-viên-nhóm)

---

## 🎯 Giới thiệu

Hệ thống hỗ trợ cố vấn học tập sử dụng Machine Learning để:
- **Dự đoán nguy cơ** điểm cuối kỳ thấp của sinh viên
- **Đề xuất gợi ý** hỗ trợ cá nhân hóa
- **So sánh 3 mô hình ML**: Decision Tree, XGBoost, K-Means

> ⚠️ **Lưu ý**: Đây là nguyên mẫu học thuật, kết quả chỉ mang tính tham khảo.

---

## ✨ Tính năng

### CLO1: Mô hình xử lý thông minh ✅
- [x] Decision Tree với feature discretization
- [x] XGBoost (Gradient Boosting) - **Mô hình tốt nhất**
- [x] K-Means + Majority Classifier
- [x] EDA chi tiết (Missing values, Outliers, Correlation)
- [x] Unit tests (5 tests)

### CLO2: Kiến trúc & DevOps ✅
- [x] Web Portal (Node.js + HTML/JS)
- [x] PostgreSQL Database Schema
- [x] Docker & Docker Compose
- [x] Kubernetes manifests với Auto-scaling (HPA)
- [x] CI/CD Pipeline (GitHub Actions)
- [x] MLOps Pipeline

---

## 🏗 Kiến trúc hệ thống

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Browser   │────▶│  Node.js    │────▶│ PostgreSQL  │
│   (UI)      │     │  API Server │     │  Database   │
└─────────────┘     └──────┬──────┘     └─────────────┘
                           │
                    ┌──────▼──────┐
                    │  ML Models  │
                    │ - XGBoost   │
                    │ - DecTree   │
                    │ - K-Means   │
                    └─────────────┘
```

**Chi tiết**: Xem [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

## 🚀 Cài đặt & Chạy

### Cách 1: Local Development

```bash
# Clone repo
git clone https://github.com/your-repo/student-prediction.git
cd student-prediction/de13-local

# Cài đặt
npm install

# Chạy tests
npm test

# Training + EDA
npm run train

# Khởi động server
npm start
```

Truy cập: **http://localhost:3000**

### Cách 2: Docker Compose

```bash
# Khởi động tất cả services
docker-compose up -d

# Xem logs
docker-compose logs -f
```

| Service | Port | URL |
|---------|------|-----|
| App | 3000 | http://localhost:3000 |
| PostgreSQL | 5432 | localhost:5432 |
| pgAdmin | 5050 | http://localhost:5050 |

### Cách 3: Kubernetes

```bash
# Deploy tất cả
kubectl apply -f k8s/

# Kiểm tra
kubectl get all -n student-prediction

# Port forward
kubectl port-forward svc/student-prediction-service 3000:80 -n student-prediction
```

**Chi tiết**: Xem [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

---

## 📡 API Documentation

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/` | Web UI |
| GET | `/api/health` | Health check |
| GET | `/api/metrics` | Model metrics & dataset info |
| POST | `/api/predict` | Dự đoán nguy cơ |

### Ví dụ Predict API

```bash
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
```

**Response:**
```json
{
  "model": "XGBoost",
  "atRisk": true,
  "recommendations": [
    "Nên củng cố kiến thức các môn trước và làm thêm bài tập ứng dụng.",
    "Cố gắng duy trì tỷ lệ chuyên cần trên 85% để không bỏ lỡ kiến thức."
  ]
}
```

---

## 📊 Kết quả ML Models

### Dataset
- **Nguồn**: Student Performance Factors (Kaggle)
- **Số lượng**: 6,607 sinh viên
- **Thang điểm**: 10 (phù hợp Việt Nam)
- **Ngưỡng nguy cơ**: Điểm < 6.5

### Đặc trưng sử dụng

| Đặc trưng | Mô tả | Miền |
|-----------|-------|------|
| hours_studied | Giờ tự học/tuần | 1-44 |
| attendance | Tỷ lệ chuyên cần | 60-100% |
| previous_scores | Điểm TB trước đó | 0-10 |
| sleep_hours | Giờ ngủ/ngày | 4-10 |
| tutoring_sessions | Buổi phụ đạo/tháng | 0-8 |

### Kết quả trên Test Set

| Mô hình | Accuracy | Precision | Recall | F1 |
|---------|----------|-----------|--------|-----|
| **XGBoost** ⭐ | 88.5% | 78.5% | 65.5% | **71.4%** |
| Decision Tree | 80.8% | 86.0% | 14.8% | 25.3% |
| K-Means | 78.0% | 0% | 0% | 0% |

**Chi tiết phân tích**: Xem [reports/PhanTich_MoHinh.md](reports/PhanTich_MoHinh.md)

---

## 🚢 Triển khai Production

### Docker Build

```bash
docker build -t student-prediction:latest .
docker run -p 3000:3000 student-prediction:latest
```

### Kubernetes với Auto-scaling

```yaml
# HPA Configuration (k8s/hpa.yml)
spec:
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

### CI/CD Pipeline

```
Push → Lint → Test → Train → Security → Build → Deploy Staging → Deploy Production
```

---

## 📂 Cấu trúc Project

```
de13-local/
├── .github/workflows/     # CI/CD Pipelines
│   ├── ci.yml            # Continuous Integration
│   └── cd.yml            # Continuous Deployment
├── data/                  # Dataset
├── db/                    # Database scripts
│   ├── init.sql          # Schema
│   └── seed.sql          # Sample data
├── docs/                  # Documentation
│   ├── ARCHITECTURE.md   # System architecture
│   ├── DEPLOYMENT.md     # Deployment guide
│   └── CHECKLIST_DETAI.md
├── k8s/                   # Kubernetes manifests
│   ├── namespace.yml
│   ├── deployment.yml
│   ├── service.yml
│   ├── hpa.yml           # Auto-scaling
│   ├── configmap.yml
│   └── secret.yml
├── models/                # Trained model metadata
├── public/                # Frontend
├── reports/               # EDA & metrics reports
├── src/                   # Source code
│   ├── data.js           # Data loading
│   ├── eda.js            # EDA module
│   ├── models.js         # ML models
│   ├── model-storage.js  # Model persistence
│   ├── server.js         # API server
│   └── train.js          # Training pipeline
├── Dockerfile
├── docker-compose.yml
└── package.json
```

---

## 📚 Tài liệu

| Tài liệu | Mô tả |
|----------|-------|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Kiến trúc hệ thống |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | Hướng dẫn triển khai |
| [CHECKLIST_DETAI.md](docs/CHECKLIST_DETAI.md) | Checklist yêu cầu đề tài |
| [PhanTich_MoHinh.md](reports/PhanTich_MoHinh.md) | Phân tích 3 mô hình ML |
| [BaoCao_EDA.txt](reports/BaoCao_EDA.txt) | Báo cáo EDA |

---

## 👥 Thành viên nhóm

| MSSV | Họ tên | Vai trò |
|------|--------|---------|
| K25DTCN431 | Phan Thành Giang | Dữ liệu, EDA |
| K25DTCN438 | Nguyễn Đức Hiệu | Mô hình, Kiểm thử |
| K25DTCN455 | Nguyễn Trọng Tài | Trưởng nhóm, Tích hợp |

---

## 📄 License

MIT License - Chỉ sử dụng cho mục đích học tập.

---

## 🙏 Acknowledgments

- Dataset: [Kaggle - Student Performance Factors](https://www.kaggle.com/datasets/lainguyn123/student-performance-factors)
- Libraries: decision-tree, @wlearn/xgboost, ml-kmeans
