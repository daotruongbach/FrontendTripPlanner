export default function PrivacyPolicy(){
  return (
    <div className="container" style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2rem', color: '#1e293b' }}>Chính sách bảo mật</h1>
      
      <div style={{ lineHeight: '1.6', fontSize: '16px', color: '#475569' }}>
        <p style={{ marginBottom: '1.5rem' }}>
          <strong>Cập nhật lần cuối:</strong> 12 tháng 9, 2025
        </p>

        <section style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#334155' }}>1. Thông tin chúng tôi thu thập</h2>
          <p style={{ marginBottom: '1rem' }}>
            TripPlanner thu thập các thông tin sau để cung cấp dịch vụ tốt nhất cho bạn:
          </p>
          <ul style={{ paddingLeft: '2rem', marginBottom: '1rem' }}>
            <li>Thông tin cá nhân: họ tên, email, ngày sinh, trạng thái sinh viên</li>
            <li>Thông tin lịch trình: địa điểm, thời gian, ghi chú cá nhân</li>
            <li>Nội dung bài viết: hình ảnh, văn bản, đánh giá về địa điểm</li>
            <li>Dữ liệu sử dụng: lịch sử tìm kiếm, tương tác với ứng dụng</li>
          </ul>
        </section>

        <section style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#334155' }}>2. Cách chúng tôi sử dụng thông tin</h2>
          <ul style={{ paddingLeft: '2rem', marginBottom: '1rem' }}>
            <li>Cung cấp và cải thiện dịch vụ lập kế hoạch du lịch</li>
            <li>Gợi ý địa điểm và lịch trình phù hợp với sở thích</li>
            <li>Kết nối bạn với cộng đồng du lịch</li>
            <li>Gửi thông báo về cập nhật và tính năng mới</li>
            <li>Đảm bảo an toàn và bảo mật tài khoản</li>
          </ul>
        </section>

        <section style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#334155' }}>3. Chia sẻ thông tin</h2>
          <p style={{ marginBottom: '1rem' }}>
            Chúng tôi không bán, cho thuê hoặc chia sẻ thông tin cá nhân của bạn với bên thứ ba, 
            trừ khi có sự đồng ý của bạn hoặc theo yêu cầu pháp lý.
          </p>
          <p style={{ marginBottom: '1rem' }}>
            Thông tin có thể được chia sẻ trong các trường hợp:
          </p>
          <ul style={{ paddingLeft: '2rem', marginBottom: '1rem' }}>
            <li>Với nhà cung cấp dịch vụ đáng tin cậy để vận hành ứng dụng</li>
            <li>Khi có yêu cầu từ cơ quan pháp luật có thẩm quyền</li>
            <li>Để bảo vệ quyền lợi và an toàn của người dùng khác</li>
          </ul>
        </section>

        <section style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#334155' }}>4. Bảo mật dữ liệu</h2>
          <p style={{ marginBottom: '1rem' }}>
            Chúng tôi áp dụng các biện pháp bảo mật hàng đầu:
          </p>
          <ul style={{ paddingLeft: '2rem', marginBottom: '1rem' }}>
            <li>Mã hóa dữ liệu SSL/TLS cho tất cả giao tiếp</li>
            <li>Hệ thống xác thực đa lớp bảo vệ tài khoản</li>
            <li>Kiểm tra bảo mật định kỳ và cập nhật hệ thống</li>
            <li>Lưu trữ dữ liệu tại các trung tâm dữ liệu an toàn</li>
          </ul>
        </section>

        <section style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#334155' }}>5. Quyền của bạn</h2>
          <p style={{ marginBottom: '1rem' }}>Bạn có quyền:</p>
          <ul style={{ paddingLeft: '2rem', marginBottom: '1rem' }}>
            <li>Truy cập và chỉnh sửa thông tin cá nhân</li>
            <li>Yêu cầu xóa tài khoản và dữ liệu</li>
            <li>Từ chối nhận email marketing</li>
            <li>Yêu cầu xuất dữ liệu cá nhân</li>
            <li>Khiếu nại về việc xử lý dữ liệu</li>
          </ul>
        </section>

        <section style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#334155' }}>6. Liên hệ</h2>
          <p style={{ marginBottom: '1rem' }}>
            Nếu bạn có câu hỏi về chính sách bảo mật này, vui lòng liên hệ:
          </p>
          <p style={{ marginBottom: '0.5rem' }}>
            <strong>Email:</strong> privacy@tripplanner.vn
          </p>
          <p style={{ marginBottom: '0.5rem' }}>
            <strong>Địa chỉ:</strong> 123 Nguyễn Huệ, Quận 1, TP.HCM
          </p>
          <p>
            <strong>Điện thoại:</strong> (028) 1234-5678
          </p>
        </section>
      </div>
    </div>
  );
}