# Addon GeniNote

Ứng dụng Android quản lý chi tiêu cá nhân, viết bằng React Native và TypeScript. Dữ liệu được mã hóa và lưu trên máy; có thể sao lưu lên Google Drive.

Bài tập lớn học phần Phát triển ứng dụng di động đa nền tảng (RIPT1412).

| Thành viên | Mã sinh viên | GitHub |
| --- | --- | --- |
| Nguyễn Quốc Việt | B23DCCC179 | convitkeusao |
| Lê Hoàng Hải | B23DCCC068 | haiionl |
| Nguyễn Phú Trọng | B23DCCC162 | trongnptr |

## Chức năng

- Ghi, sửa, xóa, tìm và lọc khoản thu, khoản chi
- Tổng quan số dư, lời nhắc nợ đến hạn và ngân sách sắp hết
- Báo cáo theo tháng
- Ngân sách theo danh mục
- Hai tài khoản: Tiền mặt và Tiền điện tử
- Sổ nợ hai chiều, trả từng phần
- Mục tiêu tiết kiệm
- Khóa bằng mã PIN
- Sao lưu và khôi phục qua Google Drive
- Giao diện sáng, tối

## Cần cài trước

- Node.js 20 trở lên
- JDK 17
- Android SDK 36 và một máy ảo hoặc điện thoại Android 7.0 trở lên

## Cách chạy

Trong thư mục dự án:

```
npm install
npm start
```

Mở thêm một cửa sổ lệnh, cũng trong thư mục dự án:

```
npm run android
```

Chạy kiểm thử và kiểm tra mã:

```
npm test
npm run lint
```

Dựng tệp cài đặt trên Windows:

```
cd android
.\gradlew.bat assembleRelease
```

Tệp APK nằm ở `android/app/build/outputs/apk/release/`.

## Cấu trúc thư mục

```
├── android/            Phần Kotlin và cấu hình Android
├── __tests__/          Kiểm thử tự động
├── App.tsx             Gốc của ứng dụng
└── src/
    ├── api/            Gọi Google Drive
    ├── storage/        Đọc, ghi SQLite
    ├── context/        Bảng màu đang dùng
    ├── hooks/          Dữ liệu, điều hướng, sao lưu, mã PIN
    ├── navigation/     Khung trang, thanh dưới, menu
    ├── screens/        Các màn hình, chia theo tính năng
    ├── components/     Thành phần giao diện
    ├── theme/          Màu, chữ, khoảng cách
    ├── utils/          Tính tiền, định dạng, kiểm tra dữ liệu
    └── constants.ts    Các khoảng thời gian chờ
```

## Lưu ý

- Mọi chức năng dùng được khi không có mạng, trừ sao lưu và khôi phục.
- Muốn sao lưu ở bản tự biên dịch, cần khai báo tên gói `com.genote` và mã SHA-1 của khóa ký trong một dự án Google Cloud đã bật Google Drive API.
- Bản cài đặt đang ký bằng khóa thử nghiệm, chỉ dùng để học tập.
