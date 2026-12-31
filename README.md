# Addon GeniNote

Ứng dụng Android quản lý chi tiêu cá nhân, viết bằng React Native và TypeScript. Dữ liệu được mã hóa và lưu trên máy; có thể sao lưu lên Google Drive.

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
powershell -ExecutionPolicy Bypass -File android\build-release.ps1
```

Lần đầu, lệnh này tạo khóa ký riêng ở `%USERPROFILE%\geninote-keys` và hỏi mật khẩu. Hãy sao lưu tệp khóa và mật khẩu: mất một trong hai thì không cập nhật đè lên bản đã cài được. Chạy thẳng `gradlew assembleRelease` chỉ ra tệp chưa ký, không cài được.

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
- Khóa thử nghiệm `debug.keystore` là công khai, chỉ dùng cho `npm run android`. Đừng dùng nó cho bản cài lên máy để giữ dữ liệu thật.
