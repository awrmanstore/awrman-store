import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaLock, FaEnvelope, FaArrowLeft, FaStore } from "react-icons/fa";
import { loginAdmin } from "../../services/authService";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await loginAdmin(email.trim(), password);
      navigate("/admin", { replace: true });
    } catch (error) {
      console.error("Admin login error:", error);

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/user-not-found"
      ) {
        setError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
      } else if (error.code === "auth/too-many-requests") {
        setError("محاولات كثيرة. يرجى الانتظار قليلًا ثم المحاولة.");
      } else {
        setError("تعذر تسجيل الدخول. تحقق من الاتصال وحاول مجددًا.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-[#F5F0E7] px-4 py-10"
    >
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#10251C] text-2xl text-[#C5A45E] shadow-lg">
            <FaStore />
          </div>

          <h1 className="font-serif text-3xl font-bold text-[#10251C]">
            AWRMAN
          </h1>

          <p className="mt-2 text-xs tracking-[4px] text-[#A98A49]">
            ADMIN PANEL
          </p>
        </div>

        <div className="rounded-3xl border border-[#E8E0D3] bg-white p-7 shadow-xl sm:p-9">
          <div className="mb-7 text-center">
            <h2 className="text-xl font-bold text-[#10251C]">
              تسجيل دخول المسؤول
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              أدخل بيانات حساب الإدارة للمتابعة.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#263329]">
                البريد الإلكتروني
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#E8E0D3] px-4 transition focus-within:border-[#A98A49]">
                <FaEnvelope className="text-[#A98A49]" />

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@example.com"
                  autoComplete="username"
                  required
                  className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-[#10251C] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#263329]">
                كلمة المرور
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#E8E0D3] px-4 transition focus-within:border-[#A98A49]">
                <FaLock className="text-[#A98A49]" />

                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="أدخل كلمة المرور"
                  autoComplete="current-password"
                  required
                  className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-[#10251C] outline-none"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#10251C] py-4 font-bold text-white transition hover:bg-[#1B382A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}

              {!loading && <FaArrowLeft className="text-[#C5A45E]" />}
            </button>
          </form>

          <p className="mt-7 text-center text-xs text-gray-400">
            AWRMAN STORE © 2026
          </p>
        </div>
      </div>
    </main>
  );
}

export default AdminLogin;
