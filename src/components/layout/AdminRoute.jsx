import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { observeAuth } from "../../services/authService";

const ADMIN_EMAIL = "awrmanstore@gmail.com";

function AdminRoute({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = observeAuth((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#F5F0E7]"
      >
        <p className="text-sm font-bold text-[#10251C]">
          جارٍ التحقق من صلاحيات المسؤول...
        </p>
      </div>
    );
  }

  if (!user || user.email !== ADMIN_EMAIL || !user.emailVerified) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default AdminRoute;
