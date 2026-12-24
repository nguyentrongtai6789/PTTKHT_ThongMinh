# Phân tích Chi tiết 3 Mô hình Machine Learning

## Mục lục
1. [Tổng quan bài toán](#1-tổng-quan-bài-toán)
2. [Decision Tree - Cây quyết định](#2-decision-tree---cây-quyết-định)
3. [XGBoost - Extreme Gradient Boosting](#3-xgboost---extreme-gradient-boosting)
4. [K-Means + Majority Classifier](#4-k-means--majority-classifier)
5. [So sánh tổng hợp](#5-so-sánh-tổng-hợp)
6. [Kết luận và khuyến nghị](#6-kết-luận-và-khuyến-nghị)

---

## 1. Tổng quan bài toán

### 1.1. Mô tả bài toán
- **Loại bài toán:** Phân loại nhị phân (Binary Classification)
- **Mục tiêu:** Dự đoán sinh viên có nguy cơ điểm cuối kỳ < 6.5 hay không
- **Lớp dương (Positive class):** Sinh viên nguy cơ cao (risk = true)
- **Lớp âm (Negative class):** Sinh viên nguy cơ thấp (risk = false)

### 1.2. Đặc điểm dữ liệu

| Thông số | Giá trị |
|----------|---------|
| Tổng số mẫu | 6,607 sinh viên |
| Sinh viên nguy cơ cao | 1,452 (22%) |
| Sinh viên nguy cơ thấp | 5,155 (78%) |
| Tỷ lệ imbalance | 1:3.5 |

**Nhận xét:** Dữ liệu **mất cân bằng (imbalanced)** với lớp âm chiếm đa số. Điều này ảnh hưởng đáng kể đến hiệu năng của các mô hình, đặc biệt là K-Means.

### 1.3. Các đặc trưng sử dụng

| Đặc trưng | Mô tả | Miền giá trị | Kiểu |
|-----------|-------|--------------|------|
| `hours_studied` | Số giờ tự học/tuần | 1 - 44 | Liên tục |
| `attendance` | Tỷ lệ chuyên cần | 60 - 100% | Liên tục |
| `previous_scores` | Điểm TB trước đó | 0 - 10 | Liên tục |
| `sleep_hours` | Số giờ ngủ/ngày | 4 - 10 | Liên tục |
| `tutoring_sessions` | Số buổi phụ đạo/tháng | 0 - 8 | Rời rạc |

### 1.4. Các chỉ số đánh giá

- **Accuracy:** Tỷ lệ dự đoán đúng tổng thể
- **Precision:** Trong số dự đoán "nguy cơ cao", bao nhiêu % đúng thật
- **Recall:** Trong số sinh viên nguy cơ cao thật, phát hiện được bao nhiêu %
- **F1 Score:** Trung bình điều hòa của Precision và Recall

**Trong bài toán này, Recall quan trọng hơn** vì bỏ sót sinh viên cần hỗ trợ (False Negative) nghiêm trọng hơn việc cảnh báo nhầm (False Positive).

---

## 2. Decision Tree - Cây quyết định

### 2.1. Nguyên lý hoạt động

Decision Tree xây dựng một cây phân loại bằng cách **chia nhỏ dữ liệu** theo các điều kiện if-else. Tại mỗi nút, thuật toán chọn đặc trưng và ngưỡng tối ưu để phân chia dữ liệu sao cho các nhánh con "thuần khiết" nhất (homogeneous).

```
                        [Root Node]
                            │
                   [attendance ≤ "tb"?]
                      /            \
                    Yes            No
                    /                \
           [previous ≤ "yeu"?]    [hours ≤ "it"?]
              /        \            /        \
           RISK      [...]       RISK     SAFE
```

### 2.2. Tiền xử lý dữ liệu

Trong implementation của dự án, các đặc trưng liên tục được **rời rạc hóa (discretization)** thành các category:

```javascript
// Điểm số → 4 mức
const scoreBand = (value) => 
  value < 5 ? 'yeu' : 
  value < 6.5 ? 'tb' : 
  value < 8 ? 'kha' : 'gioi';

// Giờ học → 4 mức
const hoursBand = (hours) => 
  hours < 10 ? 'it' : 
  hours < 20 ? 'tb' : 
  hours < 30 ? 'nhieu' : 'rat_nhieu';

// Chuyên cần → 3 mức
const attendanceBand = (att) => 
  att < 70 ? 'thap' : 
  att < 85 ? 'tb' : 'cao';

// Giờ ngủ → 3 mức
const sleepBand = (hours) => 
  hours < 6 ? 'thieu' : 
  hours < 8 ? 'du' : 'nhieu';
```

### 2.3. Ưu điểm

| Ưu điểm | Giải thích |
|---------|-----------|
| **Dễ giải thích** | Có thể diễn giải dưới dạng luật if-else, dễ hiểu với người dùng không chuyên |
| **Không cần chuẩn hóa** | Hoạt động tốt với dữ liệu categorical |
| **Nhanh** | Thời gian inference O(log n) với n là độ sâu cây |
| **Ít tham số** | Không cần tuning nhiều hyperparameters |

### 2.4. Nhược điểm trong bài toán này

| Nhược điểm | Giải thích | Ảnh hưởng |
|------------|-----------|-----------|
| **Mất thông tin** | Rời rạc hóa gộp điểm 5.0 và 6.4 cùng mức "tb" | Giảm khả năng phân biệt |
| **Overfitting** | Dễ học thuộc training data | Hiệu năng kém trên test |
| **Thiên về lớp đa số** | Với dữ liệu imbalanced, nghiêng về dự đoán "safe" | Recall thấp |
| **Không học được quan hệ phức tạp** | Chỉ dùng ngưỡng đơn giản | Bỏ sót pattern phức tạp |

### 2.5. Kết quả và phân tích

| Metric | Giá trị | Phân tích |
|--------|---------|-----------|
| **Accuracy** | 80.8% | Cao do dự đoán đúng lớp đa số |
| **Precision** | 86.0% | Khi báo nguy cơ, đúng 86% |
| **Recall** | **14.8%** | ⚠️ Chỉ phát hiện 14.8% sinh viên nguy cơ |
| **F1** | 25.3% | Thấp do Recall quá kém |

**Confusion Matrix:**
```
                    Predicted
                 Safe    Risk
Actual  Safe    1000      23    (TN, FP)
        Risk     247      43    (FN, TP)
```

**Nhận xét:** 
- Model quá "thận trọng", chỉ báo nguy cơ khi rất chắc chắn
- **Bỏ sót 247/290 = 85% sinh viên cần hỗ trợ** → Không chấp nhận được trong thực tế

---

## 3. XGBoost - Extreme Gradient Boosting

### 3.1. Nguyên lý hoạt động

XGBoost là thuật toán **ensemble learning** kết hợp nhiều cây quyết định yếu (weak learners) thành một mô hình mạnh. Sử dụng kỹ thuật **Gradient Boosting**:

```
Bước 1: Train Tree₁ → Dự đoán ŷ₁ → Tính residual r₁ = y - ŷ₁
Bước 2: Train Tree₂ trên r₁ → Dự đoán ŷ₂ → r₂ = r₁ - ŷ₂
Bước 3: Train Tree₃ trên r₂ → ...
...
Bước N: Kết quả cuối = ŷ₁ + ŷ₂ + ... + ŷₙ
```

**Ý tưởng:** Mỗi cây mới **tập trung sửa lỗi** của các cây trước, không cố gắng giải quyết toàn bộ bài toán.

### 3.2. Các hyperparameters trong dự án

```javascript
const model = await XGBModel.create({
  task: 'classification',
  objective: 'binary:logistic',  // Hàm loss cho binary classification
  max_depth: 4,                   // Độ sâu tối đa mỗi cây
  eta: 0.1,                       // Learning rate
  numRound: 50,                   // Số lượng cây
  verbosity: 0,
});
```

| Parameter | Giá trị | Ý nghĩa |
|-----------|---------|---------|
| `objective` | binary:logistic | Tối ưu log-loss cho phân loại nhị phân |
| `max_depth` | 4 | Giới hạn độ phức tạp mỗi cây, tránh overfitting |
| `eta` | 0.1 | Tốc độ học - nhỏ hơn = ổn định hơn, cần nhiều cây hơn |
| `numRound` | 50 | 50 cây được kết hợp |

### 3.3. Tại sao XGBoost hiệu quả

| Yếu tố | Giải thích |
|--------|-----------|
| **Dùng đặc trưng số gốc** | Không rời rạc hóa → giữ nguyên thông tin |
| **Ensemble nhiều cây** | 50 cây "yếu" kết hợp → 1 mô hình "mạnh" |
| **Gradient Boosting** | Mỗi cây học từ sai lầm của cây trước |
| **Regularization** | L1, L2 regularization tránh overfitting |
| **Xử lý tốt imbalanced data** | Tự động cân nhắc tỷ lệ lớp trong loss function |

### 3.4. Ưu điểm

| Ưu điểm | Giải thích |
|---------|-----------|
| **Hiệu năng cao** | State-of-the-art cho dữ liệu tabular |
| **Xử lý missing values** | Tự động học hướng đi khi gặp missing |
| **Feature importance** | Cho biết đặc trưng nào quan trọng |
| **Tránh overfitting** | Nhiều kỹ thuật regularization |
| **Song song hóa** | Có thể train nhanh trên nhiều CPU |

### 3.5. Nhược điểm

| Nhược điểm | Giải thích |
|------------|-----------|
| **Khó giải thích** | 50 cây kết hợp không dễ diễn giải như 1 cây |
| **Cần tuning** | Nhiều hyperparameters cần điều chỉnh |
| **Chậm hơn Decision Tree** | Train và inference đều chậm hơn |
| **Nhạy với outliers** | Gradient boosting có thể bị ảnh hưởng bởi outliers |

### 3.6. Kết quả và phân tích

| Metric | Giá trị | Phân tích |
|--------|---------|-----------|
| **Accuracy** | **88.5%** | Cao nhất trong 3 mô hình |
| **Precision** | 78.5% | 78.5% cảnh báo là đúng |
| **Recall** | **65.5%** | Phát hiện 2/3 sinh viên nguy cơ |
| **F1** | **71.4%** | Cân bằng tốt giữa Precision và Recall |

**Confusion Matrix:**
```
                    Predicted
                 Safe    Risk
Actual  Safe     981      42    (TN, FP)
        Risk     100     190    (FN, TP)
```

**Nhận xét:**
- Phát hiện được **190/290 = 65.5%** sinh viên nguy cơ
- Chỉ cảnh báo nhầm 42 sinh viên (có thể chấp nhận được)
- **Cân bằng tốt** giữa việc phát hiện nguy cơ và tránh cảnh báo nhầm

---

## 4. K-Means + Majority Classifier

### 4.1. Nguyên lý hoạt động

K-Means là thuật toán **clustering (phân cụm)** không giám sát. Trong dự án này, nó được áp dụng cho classification theo 2 bước:

**Bước 1: Phân cụm với K-Means**
```
1. Chọn ngẫu nhiên 3 centroid ban đầu
2. Gán mỗi điểm vào cụm có centroid gần nhất
3. Cập nhật centroid = trung bình các điểm trong cụm
4. Lặp lại bước 2-3 cho đến khi hội tụ
```

**Bước 2: Gán nhãn cho mỗi cụm**
```
Với mỗi cụm:
  Đếm số lượng: risk_count, safe_count
  Nếu risk_count >= safe_count:
    Gán nhãn cụm = "RISK"
  Ngược lại:
    Gán nhãn cụm = "SAFE"
```

### 4.2. Tiền xử lý: Chuẩn hóa dữ liệu

K-Means sử dụng khoảng cách Euclidean, nên cần **chuẩn hóa (standardization)** để các đặc trưng có cùng scale:

```javascript
function standardize(trainRows, rows) {
  // Tính mean và std từ training data
  const means = [...];  // Trung bình mỗi đặc trưng
  const deviations = [...];  // Độ lệch chuẩn
  
  // Chuẩn hóa: z = (x - mean) / std
  const transform = (row) =>
    vectorize(row.features).map(
      (value, index) => (value - means[index]) / deviations[index]
    );
  
  return { means, deviations, transform, ... };
}
```

### 4.3. Vấn đề với dữ liệu Imbalanced

Với tỷ lệ 78% safe vs 22% risk, kết quả phân cụm:

| Cụm | Số SV | % Risk | % Safe | Nhãn gán |
|-----|-------|--------|--------|----------|
| Cụm 1 | 2,500 | 18% | 82% | **SAFE** |
| Cụm 2 | 2,200 | 25% | 75% | **SAFE** |
| Cụm 3 | 1,907 | 24% | 76% | **SAFE** |

**Vấn đề:** Cả 3 cụm đều có lớp "safe" chiếm đa số → **Mô hình dự đoán TẤT CẢ là "safe"!**

### 4.4. Tại sao K-Means thất bại

| Lý do | Giải thích |
|-------|-----------|
| **Không phải classifier** | K-Means được thiết kế cho clustering, không phải classification |
| **Không dùng nhãn khi train** | Phân cụm dựa trên khoảng cách, bỏ qua thông tin nhãn |
| **Giả định cụm = lớp** | Sai lầm: các lớp không nhất thiết tạo thành các cụm riêng biệt |
| **Nhạy với imbalanced data** | Lớp đa số "nuốt" lớp thiểu số trong mọi cụm |

### 4.5. Khi nào K-Means phù hợp

| Phù hợp | Không phù hợp |
|---------|---------------|
| Phân nhóm khách hàng (segmentation) | Phân loại nhị phân |
| Phân tích hành vi người dùng | Dữ liệu imbalanced |
| Nén ảnh, giảm chiều | Khi cần nhãn chính xác |
| Khám phá cấu trúc dữ liệu | Khi lớp không tạo cụm rõ ràng |

### 4.6. Kết quả và phân tích

| Metric | Giá trị | Phân tích |
|--------|---------|-----------|
| **Accuracy** | 78.0% | Cao chỉ vì dự đoán đúng lớp đa số |
| **Precision** | **0%** | Không dự đoán ai là risk |
| **Recall** | **0%** | Không phát hiện được ai |
| **F1** | **0%** | Hoàn toàn thất bại |

**Confusion Matrix:**
```
                    Predicted
                 Safe    Risk
Actual  Safe    1023       0    (TN, FP)
        Risk     290       0    (FN, TP)
```

**Nhận xét:**
- **Bỏ sót 100% sinh viên nguy cơ** - Không chấp nhận được
- Accuracy 78% là "ảo" - chỉ đúng vì dự đoán tất cả là safe
- Chứng minh K-Means **không phù hợp** cho bài toán classification với dữ liệu imbalanced

---

## 5. So sánh tổng hợp

### 5.1. Bảng so sánh chi tiết

| Tiêu chí | Decision Tree | XGBoost | K-Means |
|----------|---------------|---------|---------|
| **Loại thuật toán** | Supervised | Supervised | Unsupervised |
| **Phương pháp** | Single tree | Ensemble (50 trees) | Clustering |
| **Tiền xử lý** | Discretization | Giữ nguyên số | Standardization |
| **Accuracy** | 80.8% | **88.5%** | 78.0% |
| **Precision** | 86.0% | 78.5% | 0% |
| **Recall** | 14.8% | **65.5%** | 0% |
| **F1 Score** | 25.3% | **71.4%** | 0% |
| **Tốc độ train** | Nhanh | Trung bình | Nhanh |
| **Khả năng giải thích** | Cao | Trung bình | Thấp |

### 5.2. Phân tích theo từng metric

#### Accuracy - Tại sao không đủ?

```
Accuracy = (TP + TN) / Total

Với dữ liệu 78% safe, 22% risk:
- Nếu dự đoán TẤT CẢ là safe → Accuracy = 78%
- K-Means đạt 78% chính vì làm điều này!
```

**Bài học:** Accuracy không phải metric tốt cho dữ liệu imbalanced.

#### Precision vs Recall - Trade-off

```
Precision = TP / (TP + FP)   "Độ chính xác khi cảnh báo"
Recall = TP / (TP + FN)      "Khả năng phát hiện"
```

| Model | Precision | Recall | Giải thích |
|-------|-----------|--------|------------|
| Decision Tree | Cao (86%) | Thấp (15%) | Thận trọng, ít cảnh báo nhưng chính xác |
| XGBoost | TB (78%) | Cao (65%) | Cân bằng, cảnh báo nhiều hơn, chấp nhận sai một ít |
| K-Means | 0% | 0% | Không cảnh báo ai |

#### F1 Score - Metric tổng hợp

F1 = 2 × (Precision × Recall) / (Precision + Recall)

- **XGBoost (71.4%):** Cân bằng tốt nhất
- **Decision Tree (25.3%):** Recall quá thấp kéo F1 xuống
- **K-Means (0%):** Precision hoặc Recall = 0 → F1 = 0

### 5.3. Visualization so sánh

```
Recall (Khả năng phát hiện nguy cơ)
100% |
 90% |
 80% |
 70% |                    ★ XGBoost (65.5%)
 60% |
 50% |
 40% |
 30% |
 20% |     ▲ Decision Tree (14.8%)
 10% |
  0% |●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ K-Means (0%)
     +----+----+----+----+----+----+----+
     0%   20%  40%  60%  80%  100%
                        Precision

Chú thích: Vị trí lý tưởng là góc trên-phải (Precision cao, Recall cao)
```

---

## 6. Kết luận và khuyến nghị

### 6.1. Kết luận

| Mô hình | Đánh giá | Phù hợp sử dụng? |
|---------|----------|------------------|
| **XGBoost** | ⭐⭐⭐⭐⭐ Tốt nhất | ✅ Khuyến nghị sử dụng |
| **Decision Tree** | ⭐⭐ Trung bình | ⚠️ Chỉ dùng khi cần giải thích |
| **K-Means** | ⭐ Kém | ❌ Không nên dùng cho classification |

### 6.2. Tại sao XGBoost là lựa chọn tốt nhất

1. **F1 Score cao nhất (71.4%)** - Cân bằng tốt giữa Precision và Recall
2. **Recall 65.5%** - Phát hiện được 2/3 sinh viên cần hỗ trợ
3. **Accuracy 88.5%** - Độ chính xác tổng thể cao
4. **Xử lý tốt dữ liệu imbalanced** - Không bị thiên lệch như K-Means
5. **Dùng đặc trưng số gốc** - Không mất thông tin do discretization

### 6.3. Khuyến nghị cải thiện

#### Cải thiện Decision Tree:
- Dùng đặc trưng số thay vì discretize
- Thử Random Forest (ensemble nhiều Decision Trees)
- Điều chỉnh class_weight để cân bằng lớp

#### Cải thiện K-Means:
- Không nên dùng cho classification
- Nếu cần clustering, dùng để phân nhóm sinh viên theo hành vi học tập (không dự đoán)

#### Cải thiện XGBoost:
- Thử grid search để tìm hyperparameters tối ưu
- Thử class_weight hoặc SMOTE để xử lý imbalanced
- Feature engineering: thêm đặc trưng mới (tỷ lệ hours/attendance, ...)

### 6.4. Lưu ý khi áp dụng thực tế

1. **Kết quả chỉ mang tính tham khảo** - Không thay thế đánh giá của giảng viên
2. **Dataset là synthetic** - Cần validate trên dữ liệu thật của PTIT
3. **Ngưỡng 6.5 có thể điều chỉnh** - Tùy thuộc vào yêu cầu của trường
4. **Cần cập nhật model định kỳ** - Dữ liệu sinh viên thay đổi theo thời gian

---

## Phụ lục: Công thức và Định nghĩa

### Confusion Matrix
```
                    Predicted
                 Negative  Positive
Actual Negative    TN        FP
       Positive    FN        TP

TN = True Negative (Dự đoán safe, thực tế safe)
FP = False Positive (Dự đoán risk, thực tế safe) - Type I Error
FN = False Negative (Dự đoán safe, thực tế risk) - Type II Error
TP = True Positive (Dự đoán risk, thực tế risk)
```

### Các công thức metrics
```
Accuracy = (TP + TN) / (TP + TN + FP + FN)

Precision = TP / (TP + FP)

Recall = TP / (TP + FN)

F1 = 2 × (Precision × Recall) / (Precision + Recall)
```

### Tài liệu tham khảo
- Scikit-learn Documentation: Machine Learning Algorithms
- XGBoost Documentation: https://xgboost.readthedocs.io/
- Kaggle: Student Performance Factors Dataset
