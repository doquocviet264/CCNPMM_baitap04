import { Outlet } from "react-router-dom";
import Header from "./components/layout/header";
import axios from "./util/axios.customize";
import { useContext, useEffect } from "react";
import { AuthContext } from "./components/context/auth.context";
import { Spin } from "antd";

function App() {
  const { setAuth, appLoading, setAppLoading } = useContext(AuthContext);

  useEffect(() => {
    const fetchAccount = async () => {
      setAppLoading(true);
      const token = localStorage.getItem("access_token");

      if (!token) {
        // Chưa có token => chưa đăng nhập
        setAuth({
          isAuthenticated: false,
          user: {},
        });
        setAppLoading(false);
        return; 
      }

      try {
        const res = await axios.get("/v1/api/user");
        if (res && res.email) {
          setAuth({
            isAuthenticated: true,
            user: {
              email: res.email,
              name: res.name,
            },
          });
        } else {
          // Trường hợp response không có email nghĩa là token không hợp lệ
          setAuth({
            isAuthenticated: false,
            user: {},
          });
          localStorage.removeItem("access_token");
        }
      } catch (error) {
        // Xử lý lỗi, ví dụ 401 Unauthorized
        setAuth({
          isAuthenticated: false,
          user: {},
        });
        localStorage.removeItem("access_token");
      } finally {
        setAppLoading(false);
      }
    };

    fetchAccount();
  }, []);

  return (
    <div>
      {appLoading ? (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <Spin />
        </div>
      ) : (
        <>
          <Header />
          <Outlet />
        </>
      )}
    </div>
  );
}

export default App;
