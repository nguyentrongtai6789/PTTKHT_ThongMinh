# Hướng dẫn Triển khai - Hệ thống Dự đoán Kết quả Học tập

## Mục lục
1. [Yêu cầu hệ thống](#1-yêu-cầu-hệ-thống)
2. [Triển khai Local (Development)](#2-triển-khai-local-development)
3. [Triển khai với Docker](#3-triển-khai-với-docker)
4. [Triển khai với Kubernetes](#4-triển-khai-với-kubernetes)
5. [CI/CD Pipeline](#5-cicd-pipeline)
6. [Monitoring & Logging](#6-monitoring--logging)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. Yêu cầu hệ thống

### Development
| Thành phần | Phiên bản | Ghi chú |
|------------|-----------|---------|
| Node.js | 20+ | LTS recommended |
| npm | 10+ | Included with Node.js |
| Git | 2.40+ | Version control |

### Production (Docker)
| Thành phần | Phiên bản | Ghi chú |
|------------|-----------|---------|
| Docker | 24+ | Container runtime |
| Docker Compose | 2.20+ | Multi-container |

### Production (Kubernetes)
| Thành phần | Phiên bản | Ghi chú |
|------------|-----------|---------|
| Kubernetes | 1.28+ | Cluster orchestration |
| kubectl | 1.28+ | CLI tool |
| Helm | 3.12+ | Package manager (optional) |

---

## 2. Triển khai Local (Development)

### Bước 1: Clone repository
```bash
git clone https://github.com/your-repo/student-prediction.git
cd student-prediction/de13-local
```

### Bước 2: Cài đặt dependencies
```bash
npm install
```

### Bước 3: Chạy tests
```bash
npm test
```

### Bước 4: Chạy training pipeline
```bash
npm run train
```
Output sẽ hiển thị:
- EDA chi tiết
- Metrics của 3 mô hình
- Báo cáo lưu tại `reports/`

### Bước 5: Khởi động server
```bash
npm start
```

### Bước 6: Truy cập ứng dụng
- Web UI: http://localhost:3000
- Health check: http://localhost:3000/api/health
- Metrics API: http://localhost:3000/api/metrics

---

## 3. Triển khai với Docker

### 3.1. Quick Start (Docker Compose)

```bash
# Khởi động tất cả services
docker-compose up -d

# Xem logs
docker-compose logs -f

# Dừng services
docker-compose down
```

**Services được tạo:**
| Service | Port | URL |
|---------|------|-----|
| App | 3000 | http://localhost:3000 |
| PostgreSQL | 5432 | localhost:5432 |
| pgAdmin | 5050 | http://localhost:5050 |

**Credentials mặc định:**
- PostgreSQL: `postgres` / `postgres123`
- pgAdmin: `admin@ptit.edu.vn` / `admin123`

### 3.2. Build và chạy riêng lẻ

```bash
# Build image
docker build -t student-prediction:latest .

# Chạy container
docker run -d \
  --name student-prediction-app \
  -p 3000:3000 \
  -e NODE_ENV=production \
  student-prediction:latest

# Kiểm tra logs
docker logs -f student-prediction-app

# Dừng và xóa
docker stop student-prediction-app
docker rm student-prediction-app
```

### 3.3. Sử dụng với PostgreSQL

```bash
# Tạo network
docker network create student-network

# Chạy PostgreSQL
docker run -d \
  --name postgres \
  --network student-network \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres123 \
  -e POSTGRES_DB=student_performance \
  -v postgres_data:/var/lib/postgresql/data \
  -v $(pwd)/db/init.sql:/docker-entrypoint-initdb.d/init.sql \
  postgres:16-alpine

# Chạy App với kết nối DB
docker run -d \
  --name app \
  --network student-network \
  -p 3000:3000 \
  -e DATABASE_URL=postgresql://postgres:postgres123@postgres:5432/student_performance \
  student-prediction:latest
```

---

## 4. Triển khai với Kubernetes

### 4.1. Chuẩn bị

```bash
# Kiểm tra kubectl
kubectl version --client

# Kiểm tra cluster (nếu dùng minikube)
minikube status

# Hoặc kiểm tra cluster cloud
kubectl cluster-info
```

### 4.2. Deploy từng bước

```bash
# Bước 1: Tạo namespace
kubectl apply -f k8s/namespace.yml

# Bước 2: Tạo ConfigMap và Secrets
kubectl apply -f k8s/configmap.yml
kubectl apply -f k8s/secret.yml

# Bước 3: Deploy PostgreSQL
kubectl apply -f k8s/postgres-deployment.yml

# Bước 4: Chờ PostgreSQL ready
kubectl wait --for=condition=ready pod -l app=postgres -n student-prediction --timeout=120s

# Bước 5: Deploy Application
kubectl apply -f k8s/deployment.yml
kubectl apply -f k8s/service.yml

# Bước 6: Setup Auto-scaling
kubectl apply -f k8s/hpa.yml
```

### 4.3. Deploy tất cả cùng lúc

```bash
kubectl apply -f k8s/
```

### 4.4. Kiểm tra deployment

```bash
# Xem tất cả resources
kubectl get all -n student-prediction

# Xem pods
kubectl get pods -n student-prediction -w

# Xem logs
kubectl logs -f deployment/student-prediction-app -n student-prediction

# Xem HPA status
kubectl get hpa -n student-prediction

# Port forward để test local
kubectl port-forward svc/student-prediction-service 3000:80 -n student-prediction
```

### 4.5. Truy cập ứng dụng

**Với LoadBalancer (Cloud):**
```bash
kubectl get svc student-prediction-service -n student-prediction
# Lấy EXTERNAL-IP
```

**Với NodePort (Local/On-prem):**
```bash
# Truy cập: http://<node-ip>:30000
minikube service student-prediction-nodeport -n student-prediction
```

### 4.6. Scaling

```bash
# Manual scaling
kubectl scale deployment student-prediction-app --replicas=5 -n student-prediction

# Xem auto-scaling hoạt động
kubectl get hpa -n student-prediction -w

# Stress test để trigger auto-scaling
kubectl run -it --rm load-generator --image=busybox -- /bin/sh
# Trong container: while true; do wget -q -O- http://student-prediction-service/api/health; done
```

### 4.7. Update/Rollback

```bash
# Update image
kubectl set image deployment/student-prediction-app app=student-prediction:v2 -n student-prediction

# Xem rollout status
kubectl rollout status deployment/student-prediction-app -n student-prediction

# Rollback nếu cần
kubectl rollout undo deployment/student-prediction-app -n student-prediction

# Xem history
kubectl rollout history deployment/student-prediction-app -n student-prediction
```

---

## 5. CI/CD Pipeline

### 5.1. GitHub Actions Workflows

| Workflow | Trigger | Chức năng |
|----------|---------|-----------|
| `ci.yml` | Push, PR | Lint, Test, Build |
| `cd.yml` | Push to main, Tags | Build & Deploy |

### 5.2. CI Pipeline Flow

```
Push/PR → Lint → Test → Train Test → Security Scan → Build Docker
```

### 5.3. CD Pipeline Flow

```
Push to main → Build Image → Push to Registry → Deploy Staging → (Manual) Deploy Production
```

### 5.4. Cấu hình Secrets (GitHub)

Vào Repository Settings → Secrets → Actions, thêm:

| Secret | Mô tả |
|--------|-------|
| `KUBE_CONFIG_STAGING` | Kubeconfig cho staging (base64) |
| `KUBE_CONFIG_PRODUCTION` | Kubeconfig cho production (base64) |

### 5.5. Tạo Release

```bash
# Tạo tag và push
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0
```

---

## 6. Monitoring & Logging

### 6.1. Health Checks

```bash
# Application health
curl http://localhost:3000/api/health

# Kubernetes probes
kubectl describe pod <pod-name> -n student-prediction
```

### 6.2. Logs

```bash
# Docker
docker-compose logs -f app

# Kubernetes
kubectl logs -f deployment/student-prediction-app -n student-prediction

# Specific pod
kubectl logs -f <pod-name> -n student-prediction
```

### 6.3. Metrics (Future Enhancement)

Có thể tích hợp:
- Prometheus + Grafana
- ELK Stack (Elasticsearch, Logstash, Kibana)
- Datadog / New Relic

---

## 7. Troubleshooting

### 7.1. Docker Issues

**Container không khởi động:**
```bash
docker logs student-prediction-app
docker inspect student-prediction-app
```

**Port đã được sử dụng:**
```bash
# Windows
netstat -ano | findstr :3000
# Linux/Mac
lsof -i :3000
```

### 7.2. Kubernetes Issues

**Pod CrashLoopBackOff:**
```bash
kubectl describe pod <pod-name> -n student-prediction
kubectl logs <pod-name> -n student-prediction --previous
```

**ImagePullBackOff:**
```bash
# Kiểm tra image name
kubectl describe pod <pod-name> -n student-prediction | grep Image

# Kiểm tra secrets
kubectl get secrets -n student-prediction
```

**Service không accessible:**
```bash
# Kiểm tra endpoints
kubectl get endpoints -n student-prediction

# Kiểm tra network policies
kubectl get networkpolicies -n student-prediction
```

### 7.3. Database Issues

**Kết nối PostgreSQL thất bại:**
```bash
# Kiểm tra PostgreSQL pod
kubectl logs postgres-0 -n student-prediction

# Test connection
kubectl exec -it postgres-0 -n student-prediction -- psql -U postgres -d student_performance
```

---

## Checklist Triển khai

### Development
- [ ] Node.js 20+ installed
- [ ] npm install completed
- [ ] npm test passed
- [ ] npm run train successful
- [ ] npm start running

### Docker
- [ ] Docker installed
- [ ] docker-compose up successful
- [ ] All containers healthy
- [ ] Can access http://localhost:3000

### Kubernetes
- [ ] kubectl configured
- [ ] Namespace created
- [ ] Secrets configured
- [ ] PostgreSQL running
- [ ] App pods running
- [ ] Service accessible
- [ ] HPA configured
- [ ] Can scale up/down

### CI/CD
- [ ] GitHub repo created
- [ ] Workflows added
- [ ] Secrets configured
- [ ] CI passing
- [ ] CD deploying correctly
