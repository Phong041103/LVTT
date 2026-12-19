import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useLocation, useNavigate } from 'react-router-dom';
import './AuthPage.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function saveSession(data) {
  localStorage.setItem('lvtt_token', data.token);
  localStorage.setItem(
    'lvtt_user',
    JSON.stringify({
      id: data.userId,
      email: data.email,
      role: data.role,
    }),
  );
}

function getErrorMessage(data, fallback) {
  return data?.message || data?.detail || data?.error || fallback;
}

export default function AuthPage({ initialTab = 'login' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ email: '', password: '' });
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setActiveTab(initialTab);
    setError('');
    setSuccess('');
  }, [initialTab, location.pathname]);

  function changeTab(tab) {
    setActiveTab(tab);
    setError('');
    setSuccess('');

    navigate(
      tab === 'register' ? '/register' : '/login',
      {
        state: location.state
      }
    );
  }


  function redirectByRole(role) {
    const destinations = {
      ADMIN: '/admin',
      DOCTOR: '/doctor',
      PATIENT: '/patient',
    };

    // Lấy đường dẫn người dùng muốn truy cập trước khi đăng nhập
    const returnTo = location.state?.from;

    // Nếu là bệnh nhân và có đường dẫn đặt lịch đã lưu
    if (
      role === 'PATIENT' &&
      returnTo &&
      returnTo.startsWith('/booking')
    ) {
      navigate(returnTo, { replace: true });
      return;
    }

    // Các trường hợp khác chuyển về trang mặc định theo quyền
    navigate(destinations[role] || '/login', {
      replace: true
    });
  }

  async function submitEmailAuth(event, type) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const form = type === 'register' ? registerForm : loginForm;
    const endpoint = type === 'register' ? '/api/auth/register' : '/api/auth/login';

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            type === 'register' ? 'Đăng ký không thành công.' : 'Email hoặc mật khẩu không đúng.',
          ),
        );
      }

      saveSession(data);
      setSuccess(type === 'register' ? 'Tạo tài khoản thành công.' : 'Đăng nhập thành công.');
      redirectByRole(data.role);
    } catch (requestError) {
      setError(requestError.message || 'Không thể kết nối máy chủ. Hãy kiểm tra Backend Spring Boot.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSuccess(credentialResponse) {
    setError('');
    setSuccess('');
    if (!credentialResponse?.credential) {
      setError('Google không trả về ID Token. Vui lòng thử lại.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: credentialResponse.credential }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(getErrorMessage(data, 'Đăng nhập Google không thành công.'));
      }

      saveSession(data);
      redirectByRole(data.role);
    } catch (requestError) {
      setError(requestError.message || 'Không thể kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  }

  function togglePassword(field) {
    if (field === 'login') setShowLoginPassword((value) => !value);
    else setShowRegisterPassword((value) => !value);
  }

  const isRegister = activeTab === 'register';

  return (
    <div className="dt-auth-shell">
      <div className="dt-topbar">
        <div className="dt-topbar-inner">
          <span className="dt-emergency"><span aria-hidden="true">✚</span> Hỗ trợ đặt lịch khám</span>
          <span className="dt-topbar-note">Đồng hành cùng sức khỏe gia đình bạn</span>
        </div>
      </div>

      <header className="dt-header">
        <a className="dt-brand" href="/" aria-label="LVTT Clinic trang chủ">
          <span className="dt-brand-mark">+</span>
          <span>
            <strong>Clinic</strong>
            <small>Chăm sóc sức khỏe của bạn</small>
          </span>
        </a>
        <div className="dt-header-note">Nền tảng đặt lịch khám trực tuyến</div>
      </header>

      <main className="dt-auth-main">
        <div className="dt-breadcrumb"><span>Trang chủ</span><span>/</span><strong>Cổng tài khoản</strong></div>

        <div className="dt-auth-grid">
          <section className="dt-intro-panel">
            <div>
              <span className="dt-eyebrow"> CLINIC · CHĂM SÓC SỨC KHỎE</span>
              <h1>Chủ động chăm sóc sức khỏe, bắt đầu từ một lịch hẹn.</h1>
              <p className="dt-intro-copy">
                Tạo tài khoản để tìm bác sĩ, lựa chọn khung giờ phù hợp và theo dõi lịch khám trên cùng một nền tảng.
              </p>

              <div className="dt-feature-list">
                <div className="dt-feature">
                  <span className="dt-feature-icon">▦</span>
                  <span><strong>Đặt lịch trực tuyến</strong><small>Chọn bác sĩ và khung giờ khám phù hợp với bạn.</small></span>
                </div>
                <div className="dt-feature">
                  <span className="dt-feature-icon">♡</span>
                  <span><strong>Quản lý hồ sơ khám</strong><small>Lưu thông tin cá nhân và theo dõi lịch sử khám bệnh.</small></span>
                </div>
                <div className="dt-feature">
                  <span className="dt-feature-icon">✓</span>
                  <span><strong>Thông tin tập trung</strong><small>Tra cứu lịch hẹn và trạng thái đặt khám thuận tiện.</small></span>
                </div>
              </div>
            </div>

            <div className="dt-intro-bottom">
              <div className="dt-pulse-dot" />
              <div><strong>Bắt đầu hành trình chăm sóc sức khỏe</strong><small>Đăng ký tài khoản chỉ với email và mật khẩu.</small></div>
            </div>
          </section>

          <section className="dt-form-panel" aria-label="Đăng nhập hoặc đăng ký">
            <div className="dt-tabs" role="tablist" aria-label="Chọn hình thức xác thực">
              <button
                type="button"
                role="tab"
                aria-selected={!isRegister}
                className={!isRegister ? 'dt-tab active' : 'dt-tab'}
                onClick={() => changeTab('login')}
              >Đăng nhập</button>
              <button
                type="button"
                role="tab"
                aria-selected={isRegister}
                className={isRegister ? 'dt-tab active' : 'dt-tab'}
                onClick={() => changeTab('register')}
              >Tạo tài khoản mới</button>
            </div>

            <div className="dt-form-heading">
              <span className="dt-form-kicker">TÀI KHOẢN</span>
              <h2>{isRegister ? 'Tạo tài khoản bệnh nhân' : 'Chào mừng bạn quay trở lại'}</h2>
              <p>{isRegister
                ? 'Nhập email và mật khẩu để tạo tài khoản bệnh nhân.'
                : 'Đăng nhập để tiếp tục quản lý lịch khám của bạn.'}</p>
            </div>

            {error && <div className="dt-alert error" role="alert">{error}</div>}
            {success && <div className="dt-alert success" role="status">{success}</div>}

            {isRegister ? (
              <form className="dt-auth-form" onSubmit={(event) => submitEmailAuth(event, 'register')}>
                <label htmlFor="register-email">Địa chỉ email</label>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  required
                  maxLength={255}
                  value={registerForm.email}
                  onChange={(event) => setRegisterForm({ ...registerForm, email: event.target.value })}
                />

                <div className="dt-label-row"><label htmlFor="register-password">Mật khẩu</label><span>Tối thiểu 8 ký tự</span></div>
                <div className="dt-password-wrap">
                  <input
                    id="register-password"
                    type={showRegisterPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Tạo mật khẩu"
                    required
                    minLength={8}
                    maxLength={72}
                    value={registerForm.password}
                    onChange={(event) => setRegisterForm({ ...registerForm, password: event.target.value })}
                  />
                  <button type="button" className="dt-eye-button" onClick={() => togglePassword('register')} aria-label={showRegisterPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                    {showRegisterPassword ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>

                <button className="dt-submit" type="submit" disabled={loading}>
                  {loading ? 'Đang xử lý...' : 'Tạo tài khoản'} <span aria-hidden="true">→</span>
                </button>
              </form>
            ) : (
              <form className="dt-auth-form" onSubmit={(event) => submitEmailAuth(event, 'login')}>
                <label htmlFor="login-email">Địa chỉ email</label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  required
                  maxLength={255}
                  value={loginForm.email}
                  onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
                />

                <div className="dt-label-row"><label htmlFor="login-password">Mật khẩu</label><button type="button" className="dt-text-button" onClick={() => setError('Chức năng quên mật khẩu sẽ được bổ sung sau.')}>Quên mật khẩu?</button></div>
                <div className="dt-password-wrap">
                  <input
                    id="login-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Nhập mật khẩu"
                    required
                    value={loginForm.password}
                    onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
                  />
                  <button type="button" className="dt-eye-button" onClick={() => togglePassword('login')} aria-label={showLoginPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                    {showLoginPassword ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>

                <button className="dt-submit" type="submit" disabled={loading}>
                  {loading ? 'Đang xử lý...' : 'Đăng nhập'} <span aria-hidden="true">→</span>
                </button>
              </form>
            )}

            <div className="dt-divider"><span /> <small>HOẶC TIẾP TỤC VỚI</small> <span /></div>

            <div className="dt-google-area">
              {GOOGLE_CLIENT_ID ? (
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Đăng nhập Google không thành công. Vui lòng thử lại.')}
                  text={isRegister ? 'signup_with' : 'signin_with'}
                  shape="rectangular"
                  theme="outline"
                  size="large"
                  width="320"
                />
              ) : (
                <div className="dt-google-placeholder">
                  Google Login chưa được cấu hình. Hãy thêm VITE_GOOGLE_CLIENT_ID vào file .env.
                </div>
              )}
            </div>

            <p className="dt-switch-copy">
              {isRegister ? 'Đã có tài khoản?' : 'Bạn chưa có tài khoản?'}{' '}
              <button type="button" className="dt-text-button strong" onClick={() => changeTab(isRegister ? 'login' : 'register')}>
                {isRegister ? 'Đăng nhập ngay' : 'Đăng ký ngay'}
              </button>
            </p>
            <p className="dt-privacy-note">Bằng việc tiếp tục, bạn đồng ý sử dụng tài khoản theo các điều khoản và chính sách bảo mật của DT01 Clinic.</p>
          </section>
        </div>
      </main>

      <footer className="dt-footer">
        <div><strong>DT01 Clinic</strong><span> · Nền tảng đặt lịch khám trực tuyến</span></div>
        <span>© {new Date().getFullYear()} DT01 Clinic</span>
      </footer>
    </div>
  );
}
