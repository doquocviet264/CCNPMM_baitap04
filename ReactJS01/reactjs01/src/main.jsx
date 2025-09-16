import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import 'antd/dist/reset.css';
import { AuthWrapper } from "./components/context/auth.context";
import RegisterPage from "./pages/register";
import LoginPage from "./pages/login";
import UserPage from "./pages/user";
import HomePage from "./pages/home"; 
import ProductListPage from "./pages/ProductPage"
import './index.css';

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthWrapper>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />}>
            <Route index element={<HomePage />} />
            <Route path="users" element={<UserPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="product" element={<ProductListPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthWrapper>
  </React.StrictMode>
);
