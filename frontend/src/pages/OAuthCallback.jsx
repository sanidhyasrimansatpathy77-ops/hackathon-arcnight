import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { auth as authApi } from "../services/api";

export default function OAuthCallback() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  useEffect(() => {
    const token = params.get("token");
    if (token) {
      localStorage.setItem("token", token);
      authApi.me().then(() => navigate("/")).catch(() => navigate("/login"));
    } else {
      navigate("/login");
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-gray-500">Signing you in...</div>
    </div>
  );
}
