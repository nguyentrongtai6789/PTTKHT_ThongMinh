# Kiến trúc Hệ thống - Đề tài 13

## 1. Tổng quan Kiến trúc

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            SYSTEM ARCHITECTURE                               │
│                   Hệ thống Dự đoán Kết quả Học tập                          │
└─────────────────────────────────────────────────────────────────────────────┘

                              ┌──────────────┐
                              │   Users      │
                              │  (Browser)   │
                              └──────┬───────┘
                                     │ HTTPS
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           KUBERNETES CLUSTER                                 │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         INGRESS / LOAD BALANCER                      │   │
│  └─────────────────────────────┬───────────────────────────────────────┘   │
│                                │                                            │
│  ┌─────────────────────────────▼───────────────────────────────────────┐   │
│  │                    APPLICATION LAYER (HPA: 2-10 pods)               │   │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐   │   │
│  │  │  Pod 1  │  │  Pod 2  │  │  Pod 3  │  │  Pod N  │  │   ...   │   │   │
│  │  │ Node.js │  │ Node.js │  │ Node.js │  │ Node.js │  │         │   │   │
│  │  │   App   │  │   App   │  │   App   │  │   App   │  │         │   │   │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘  └─────────┘   │   │
│  └─────────────────────────────┬───────────────────────────────────────┘   │
│                                │                                            │
│  ┌─────────────────────────────▼───────────────────────────────────────┐   │
│  │                         DATA LAYER                                   │   │
│  │  ┌─────────────────────┐       ┌─────────────────────┐              │   │
│  │  │     PostgreSQL      │       │    Model Storage    │              │   │
│  │  │  (Persistent Vol)   │       │   (EmptyDir/PVC)    │              │   │
│  │  └─────────────────────┘       └─────────────────────┘              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘

                              ┌──────────────┐
                              │   CI/CD      │
                              │   GitHub     │
                              │   Actions    │
                              └──────────────┘
```

---

## 2. Component Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           APPLICATION COMPONENTS                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   PUBLIC/UI     │     │   SRC/API       │     │   SRC/ML        │
│                 │     │                 │     │                 │
│  index.html     │────▶│  server.js      │────▶│  models.js      │
│  (Frontend)     │     │  (REST API)     │     │  (ML Models)    │
│                 │     │                 │     │                 │
│  - Form input   │     │  Endpoints:     │     │  - Decision Tree│
│  - Results      │     │  - GET /        │     │  - XGBoost      │
│  - Charts       │     │  - GET /health  │     │  - K-Means      │
│                 │     │  - GET /metrics │     │                 │
│                 │     │  - POST /predict│     │                 │
└─────────────────┘     └────────┬────────┘     └────────┬────────┘
                                 │                       │
                                 ▼                       ▼
                        ┌─────────────────┐     ┌─────────────────┐
                        │   SRC/DATA      │     │   SRC/EDA       │
                        │                 │     │                 │
                        │  data.js        │     │  eda.js         │
                        │  (Data Loading) │     │  (Analysis)     │
                        │                 │     │                 │
                        │  - Load CSV     │     │  - Statistics   │
                        │  - Transform    │     │  - Correlation  │
                        │  - Split        │     │  - Outliers     │
                        └────────┬────────┘     └─────────────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │   DATA/CSV      │
                        │                 │
                        │  Student        │
                        │  Performance    │
                        │  Factors.csv    │
                        │  (6,607 rows)   │
                        └─────────────────┘
```

---

## 3. Data Flow Diagram

### 3.1. Training Flow

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  CSV     │───▶│  Load &  │───▶│  Split   │───▶│  Train   │───▶│  Save    │
│  Data    │    │  Clean   │    │  Data    │    │  Models  │    │  Metrics │
└──────────┘    └──────────┘    └──────────┘    └──────────┘    └──────────┘
     │               │               │               │               │
     ▼               ▼               ▼               ▼               ▼
  6,607 rows    Transform to    Train: 60%     3 Models:        metrics.json
  20 columns    scale 10        Val: 20%       - Decision Tree  eda-full.json
                5 features      Test: 20%      - XGBoost        BaoCao_EDA.txt
                                               - K-Means
```

### 3.2. Prediction Flow

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  User    │───▶│  Input   │───▶│  Select  │───▶│  Predict │───▶│  Return  │
│  Input   │    │  Validate│    │  Model   │    │  Risk    │    │  Result  │
└──────────┘    └──────────┘    └──────────┘    └──────────┘    └──────────┘
     │               │               │               │               │
     ▼               ▼               ▼               ▼               ▼
  5 features    Check ranges    XGBoost        at_risk:        JSON Response
  from form     and types       (default)      true/false      + Recommendations
```

---

## 4. Database Schema (ERD)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATABASE SCHEMA                                    │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────┐          ┌─────────────────┐          ┌─────────────────┐
│    students     │          │ academic_records│          │   predictions   │
├─────────────────┤          ├─────────────────┤          ├─────────────────┤
│ id (PK)         │──┐       │ id (PK)         │──┐       │ id (PK)         │
│ student_code    │  │       │ student_id (FK) │◀─┤       │ student_id (FK) │
│ full_name       │  │       │ semester        │  │       │ academic_rec_id │
│ email           │  │       │ hours_studied   │  │       │ model_name      │
│ class_name      │  └──────▶│ attendance      │  └──────▶│ at_risk         │
│ major           │          │ previous_scores │          │ confidence      │
│ enrollment_year │          │ sleep_hours     │          │ recommendations │
│ created_at      │          │ tutoring_sess   │          │ predicted_at    │
└─────────────────┘          └─────────────────┘          └─────────────────┘
         │
         │                   ┌─────────────────┐          ┌─────────────────┐
         │                   │    advisors     │          │  model_metrics  │
         │                   ├─────────────────┤          ├─────────────────┤
         │                   │ id (PK)         │          │ id (PK)         │
         │                   │ employee_code   │          │ model_name      │
         │                   │ full_name       │          │ version         │
         │                   │ email           │          │ accuracy        │
         │                   │ department      │          │ precision       │
         │                   │ password_hash   │          │ recall          │
         │                   └────────┬────────┘          │ f1_score        │
         │                            │                   │ is_best         │
         ▼                            ▼                   │ trained_at      │
┌─────────────────────────────────────────────┐          └─────────────────┘
│           advisor_students (M:N)            │
├─────────────────────────────────────────────┤
│ advisor_id (FK)                             │
│ student_id (FK)                             │
│ assigned_at                                 │
└─────────────────────────────────────────────┘
```

---

## 5. MLOps Pipeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           MLOPS PIPELINE                                     │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐
│  Code   │──▶│  Test   │──▶│  Train  │──▶│ Evaluate│──▶│ Deploy  │
│  Push   │   │  (CI)   │   │  Model  │   │ Metrics │   │  (CD)   │
└─────────┘   └─────────┘   └─────────┘   └─────────┘   └─────────┘
     │             │             │             │             │
     ▼             ▼             ▼             ▼             ▼
  GitHub       Unit Tests     npm run       Compare       Kubernetes
  Actions      Lint           train         F1 Score      Auto-deploy
               Security                     Threshold

                    │                             │
                    ▼                             ▼
            ┌─────────────┐               ┌─────────────┐
            │   Artifact  │               │   Model     │
            │   Storage   │               │   Registry  │
            │   (reports/)│               │   (models/) │
            └─────────────┘               └─────────────┘
```

---

## 6. Auto-Scaling Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        HORIZONTAL POD AUTOSCALER                             │
└─────────────────────────────────────────────────────────────────────────────┘

                         ┌───────────────────┐
                         │  Metrics Server   │
                         │  (CPU/Memory)     │
                         └─────────┬─────────┘
                                   │
                                   ▼
                         ┌───────────────────┐
                         │       HPA         │
                         │  Min: 2 pods      │
                         │  Max: 10 pods     │
                         │  Target CPU: 70%  │
                         └─────────┬─────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              │                    │                    │
              ▼                    ▼                    ▼
       ┌───────────┐        ┌───────────┐        ┌───────────┐
       │   Pod 1   │        │   Pod 2   │        │   Pod N   │
       │  CPU: 65% │        │  CPU: 72% │        │  CPU: 68% │
       └───────────┘        └───────────┘        └───────────┘

Scaling Rules:
─────────────
Scale Up:   When avg CPU > 70% for 60s  → Add up to 4 pods
Scale Down: When avg CPU < 50% for 300s → Remove up to 2 pods
```

---

## 7. CI/CD Pipeline Detail

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CI/CD PIPELINE                                     │
└─────────────────────────────────────────────────────────────────────────────┘

CONTINUOUS INTEGRATION (ci.yml)
═══════════════════════════════
     Push/PR
        │
        ▼
   ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
   │  Lint   │───▶│  Test   │───▶│  Train  │───▶│Security │───▶│  Build  │
   │         │    │  (5)    │    │  Test   │    │  Scan   │    │  Docker │
   └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘


CONTINUOUS DEPLOYMENT (cd.yml)
══════════════════════════════
   Push to main
        │
        ▼
   ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
   │  Build  │───▶│  Push   │───▶│ Deploy  │───▶│ Deploy  │
   │  Image  │    │  GHCR   │    │ Staging │    │  Prod   │
   └─────────┘    └─────────┘    └─────────┘    └─────────┘
                                      │              │
                                      ▼              ▼
                                   Auto           Manual
                                                 Approval
```

---

## 8. Security Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SECURITY LAYERS                                    │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  LAYER 1: NETWORK                                                           │
│  ├── HTTPS/TLS termination at Ingress                                       │
│  ├── Network Policies between pods                                          │
│  └── ClusterIP services (internal only)                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│  LAYER 2: CONTAINER                                                         │
│  ├── Non-root user (nodejs:1001)                                           │
│  ├── Read-only filesystem (where possible)                                  │
│  └── Resource limits (CPU/Memory)                                           │
├─────────────────────────────────────────────────────────────────────────────┤
│  LAYER 3: APPLICATION                                                       │
│  ├── Input validation                                                       │
│  ├── Rate limiting (future)                                                 │
│  └── CORS configuration                                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│  LAYER 4: DATA                                                              │
│  ├── Kubernetes Secrets for credentials                                     │
│  ├── Encrypted connections to PostgreSQL                                    │
│  └── Password hashing (bcrypt/pgcrypto)                                     │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 9. Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| **Frontend** | HTML/CSS/JavaScript | ES2022 | Web UI |
| **Backend** | Node.js | 20 LTS | API Server |
| **ML Libraries** | decision-tree, @wlearn/xgboost, ml-kmeans | Latest | ML Models |
| **Database** | PostgreSQL | 16 | Data Storage |
| **Container** | Docker | 24+ | Containerization |
| **Orchestration** | Kubernetes | 1.28+ | Container Orchestration |
| **CI/CD** | GitHub Actions | v4 | Automation |
| **Registry** | GitHub Container Registry | - | Image Storage |

---

## 10. Deployment Environments

| Environment | Purpose | Auto-Deploy | Approval |
|-------------|---------|-------------|----------|
| **Development** | Local testing | No | No |
| **Staging** | Pre-production testing | Yes (on push to main) | No |
| **Production** | Live system | Yes (on tag) | Yes |
