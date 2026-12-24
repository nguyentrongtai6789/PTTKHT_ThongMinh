# Sơ đồ So sánh 3 Mô hình

## 1. Quy trình xử lý của từng mô hình

### Decision Tree
```mermaid
flowchart LR
    A[Dữ liệu gốc] --> B[Rời rạc hóa]
    B --> C{hours < 10?}
    C -->|Yes| D{attendance < 70?}
    C -->|No| E{previous < 5?}
    D -->|Yes| F[RISK]
    D -->|No| G[SAFE]
    E -->|Yes| H[RISK]
    E -->|No| I[SAFE]
    
    style F fill:#ff6b6b
    style H fill:#ff6b6b
    style G fill:#51cf66
    style I fill:#51cf66
```

**Đặc điểm:**
- Chuyển số → category (mất thông tin)
- Một cây duy nhất với các luật if-else
- Dễ giải thích nhưng thiếu chính xác

---

### XGBoost
```mermaid
flowchart TD
    A[Dữ liệu số gốc] --> B[Tree 1]
    A --> C[Tree 2]
    A --> D[Tree 3]
    A --> E[...]
    A --> F[Tree 50]
    
    B --> G[Residual 1]
    C --> H[Residual 2]
    D --> I[Residual 3]
    
    G --> C
    H --> D
    I --> E
    
    B --> J[Tổng hợp]
    C --> J
    D --> J
    E --> J
    F --> J
    
    J --> K{Score > 0.5?}
    K -->|Yes| L[RISK]
    K -->|No| M[SAFE]
    
    style L fill:#ff6b6b
    style M fill:#51cf66
    style J fill:#ffd43b
```

**Đặc điểm:**
- Giữ nguyên đặc trưng số
- 50 cây học tuần tự, mỗi cây sửa lỗi cây trước
- Kết hợp để có dự đoán cuối cùng

---

### K-Means + Majority
```mermaid
flowchart TD
    A[Dữ liệu chuẩn hóa] --> B[K-Means k=3]
    B --> C[Cụm 1: 82% safe]
    B --> D[Cụm 2: 75% safe]
    B --> E[Cụm 3: 76% safe]
    
    C --> F[Gán: SAFE]
    D --> G[Gán: SAFE]
    E --> H[Gán: SAFE]
    
    F --> I[Mọi điểm → SAFE]
    G --> I
    H --> I
    
    style I fill:#51cf66
    style C fill:#e9ecef
    style D fill:#e9ecef
    style E fill:#e9ecef
```

**Vấn đề:**
- Cả 3 cụm đều có đa số là safe
- Mô hình dự đoán TẤT CẢ là safe
- Recall = 0%, F1 = 0%

---

## 2. So sánh Performance

### Biểu đồ Radar
```
                    Accuracy
                       100%
                        │
                   80%──┼──●─XGBoost (88.5%)
                        │  ╲
                   60%──┼───●─Decision Tree (80.8%)
                        │    ╲
                   40%──┼─────●─K-Means (78%)
                        │
     Recall ────────────┼────────────── Precision
     100%          0%   │   0%           100%
                        │
            XGBoost: ───●─── 65.5%
         Decision Tree: ●── 14.8%
              K-Means:  ● 0%
                        │
                     F1 Score
```

### Confusion Matrix trực quan

**Decision Tree:**
```
              Predicted
           Safe    Risk
      ┌─────────┬─────────┐
 Safe │  1000   │   23    │  → Đúng 97.8% 
Actual├─────────┼─────────┤
 Risk │   247   │   43    │  → Đúng 14.8% ⚠️
      └─────────┴─────────┘
         ↓          ↓
      Đúng 80.2%  Đúng 65.2%
```

**XGBoost:** ⭐
```
              Predicted
           Safe    Risk
      ┌─────────┬─────────┐
 Safe │   981   │   42    │  → Đúng 95.9%
Actual├─────────┼─────────┤
 Risk │   100   │  190    │  → Đúng 65.5% ✓
      └─────────┴─────────┘
         ↓          ↓
      Đúng 90.7%  Đúng 81.9%
```

**K-Means:**
```
              Predicted
           Safe    Risk
      ┌─────────┬─────────┐
 Safe │  1023   │    0    │  → Đúng 100%
Actual├─────────┼─────────┤
 Risk │   290   │    0    │  → Đúng 0% ❌
      └─────────┴─────────┘
         ↓          ↓
      Đúng 77.9%  N/A
```

---

## 3. Trade-off Analysis

### Precision vs Recall Trade-off
```
Recall
100%│
    │
 80%│
    │
 60%│        ★ XGBoost (78.5%, 65.5%)
    │       /
 40%│      /
    │     /
 20%│    /   ▲ Decision Tree (86%, 14.8%)
    │   /
  0%│──●────────────────────────────────
   0%  20%  40%  60%  80%  100%  Precision
   
   ● K-Means (0%, 0%)
   
   Lý tưởng: Góc trên-phải (100%, 100%)
   XGBoost gần lý tưởng nhất
```

### Chi phí của từng loại lỗi

```
                    FALSE NEGATIVE              FALSE POSITIVE
                    (Bỏ sót nguy cơ)           (Cảnh báo nhầm)
                           │                          │
Decision Tree:          247 SV ⚠️                   23 SV
XGBoost:                100 SV ✓                    42 SV
K-Means:                290 SV ❌                     0 SV

Chi phí thực tế:
- False Negative: Sinh viên cần hỗ trợ không được giúp → HẬU QUẢ NGHIÊM TRỌNG
- False Positive: Sinh viên tốt bị theo dõi thêm → Ít ảnh hưởng
```

---

## 4. Kết luận trực quan

```
┌──────────────────────────────────────────────────────────────┐
│                    BẢNG XẾP HẠNG                              │
├──────────────────────────────────────────────────────────────┤
│  🥇 XGBoost                                                   │
│     ├── F1: 71.4% ████████████████████████████░░░░           │
│     ├── Recall: 65.5% ██████████████████████░░░░░░           │
│     └── Phát hiện 190/290 sinh viên nguy cơ                  │
├──────────────────────────────────────────────────────────────┤
│  🥈 Decision Tree                                             │
│     ├── F1: 25.3% ████████░░░░░░░░░░░░░░░░░░░░░░             │
│     ├── Recall: 14.8% █████░░░░░░░░░░░░░░░░░░░░░░            │
│     └── Phát hiện 43/290 sinh viên nguy cơ                   │
├──────────────────────────────────────────────────────────────┤
│  🥉 K-Means                                                   │
│     ├── F1: 0% ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░             │
│     ├── Recall: 0% ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░            │
│     └── Phát hiện 0/290 sinh viên nguy cơ ❌                  │
└──────────────────────────────────────────────────────────────┘
```

### Tóm tắt một dòng

| Mô hình | Verdict |
|---------|---------|
| **XGBoost** | ✅ Dùng được - Phát hiện 65% nguy cơ |
| **Decision Tree** | ⚠️ Yếu - Bỏ sót 85% nguy cơ |
| **K-Means** | ❌ Không dùng - Bỏ sót 100% nguy cơ |
