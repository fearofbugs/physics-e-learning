### Bài 12: Đoạn mạch nối tiếp, song song

#### 1. Tình huống mở đầu

* Đèn nháy trang trí cây thông Noel thường gồm hàng chục bóng đèn nhỏ mắc nối tiếp nhau (chỉ cần cháy một bóng là cả dãy tắt), trong khi hệ thống đèn chiếu sáng trong lớp học lại mắc song song. Sự khác biệt về dòng điện, hiệu điện thế và điện trở tương đương giữa hai cách mắc này là gì?

#### 2. Kiến thức trọng tâm & Công thức

* **Đoạn mạch gồm các điện trở mắc nối tiếp ($R_1 \text{ nt } R_2 \text{ nt } \dots \text{ nt } R_n$):**
  $$I = I_1 = I_2 = \dots = I_n$$
  $$U = U_1 + U_2 + \dots + U_n$$
  $$R_{tđ} = R_1 + R_2 + \dots + R_n$$
  $$\frac{U_1}{U_2} = \frac{R_1}{R_2}$$
  * **Giải thích ký hiệu & đơn vị:**
    * $I$: Cường độ dòng điện mạch chính, đơn vị là Ampe ($\text{A}$).
    * $I_1, I_2, \dots, I_n$: Cường độ dòng điện chạy qua từng điện trở thành phần thứ $1, 2, \dots, n$, đơn vị là Ampe ($\text{A}$).
    * $U$: Hiệu điện thế đặt vào hai đầu toàn bộ đoạn mạch, đơn vị là Vôn ($\text{V}$).
    * $U_1, U_2, \dots, U_n$: Hiệu điện thế giữa hai đầu từng điện trở thành phần thứ $1, 2, \dots, n$, đơn vị là Vôn ($\text{V}$).
    * $R_{tđ}$: Điện trở tương đương của cả đoạn mạch nối tiếp, đơn vị là Ôm ($\Omega$).
    * $R_1, R_2, \dots, R_n$: Điện trở của từng vật dẫn thành phần thứ $1, 2, \dots, n$, đơn vị là Ôm ($\Omega$).

* **Đoạn mạch gồm các điện trở mắc song song ($R_1 \parallel R_2 \parallel \dots \parallel R_n$):**
  $$I = I_1 + I_2 + \dots + I_n$$
  $$U = U_1 = U_2 = \dots = U_n$$
  $$\frac{1}{R_{tđ}} = \frac{1}{R_1} + \frac{1}{R_2} + \dots + \frac{1}{R_n} \quad \left(\text{Với 2 điện trở: } R_{tđ} = \frac{R_1 R_2}{R_1 + R_2}\right)$$
  $$\frac{I_1}{I_2} = \frac{R_2}{R_1}$$
  * **Giải thích ký hiệu & đơn vị:**
    * $I$: Cường độ dòng điện trong mạch chính, đơn vị là Ampe ($\text{A}$).
    * $I_1, I_2, \dots, I_n$: Cường độ dòng điện chạy qua từng mạch rẽ thứ $1, 2, \dots, n$, đơn vị là Ampe ($\text{A}$).
    * $U$: Hiệu điện thế hai đầu đoạn mạch song song, đơn vị là Vôn ($\text{V}$).
    * $U_1, U_2, \dots, U_n$: Hiệu điện thế hai đầu từng nhánh rẽ thứ $1, 2, \dots, n$, đơn vị là Vôn ($\text{V}$).
    * $R_{tđ}$: Điện trở tương đương của cả đoạn mạch song song, đơn vị là Ôm ($\Omega$).
    * $R_1, R_2, \dots, R_n$: Điện trở của từng nhánh rẽ thứ $1, 2, \dots, n$, đơn vị là Ôm ($\Omega$).

#### 3. Ví dụ minh họa

* **Ví dụ:** Cho mạch điện gồm $R_1 = 6\,\Omega$ mắc nối tiếp với cụm hai điện trở $R_2 = 12\,\Omega$ và $R_3 = 4\,\Omega$ mắc song song. Đặt vào hai đầu đoạn mạch hiệu điện thế không đổi $U = 18\,\text{V}$. Tính điện trở tương đương toàn mạch và cường độ dòng điện qua mỗi điện trở.
* **Hướng dẫn giải:**
  * Điện trở tương đương cụm song song ($R_2 \parallel R_3$):
    $$R_{23} = \frac{R_2 R_3}{R_2 + R_3} = \frac{12 \cdot 4}{12 + 4} = 3\,\Omega$$
  * Điện trở tương đương toàn mạch ($R_1 \text{ nt } R_{23}$):
    $$R_{tđ} = R_1 + R_{23} = 6 + 3 = 9\,\Omega$$
  * Cường độ dòng điện mạch chính (cũng là dòng qua $R_1$):
    $$I = I_1 = I_{23} = \frac{U}{R_{tđ}} = \frac{18}{9} = 2\,\text{A}$$
  * Hiệu điện thế hai đầu cụm song song: $U_{23} = I_{23} \cdot R_{23} = 2 \cdot 3 = 6\,\text{V} = U_2 = U_3$.
  * Cường độ dòng điện qua $R_2$ và $R_3$:
    $$I_2 = \frac{U_2}{R_2} = \frac{6}{12} = 0,5\,\text{A} \quad ; \quad I_3 = \frac{U_3}{R_3} = \frac{6}{4} = 1,5\,\text{A}$$

#### 4. Ghi nhớ

* Mắc nối tiếp làm tăng điện trở tương đương ($R_{tđ} > R_{\text{thành phần}}$); mắc song song làm giảm điện trở tương đương ($R_{tđ} < R_{\text{thành phần}}$).

---

