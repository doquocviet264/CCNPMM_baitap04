import React, { useContext, useState } from 'react';
import { UsergroupAddOutlined, HomeOutlined, SettingOutlined } from '@ant-design/icons';
import { Menu } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/auth.context';

const Header = () => {
    const navigate = useNavigate();
    const { auth, setAuth } = useContext(AuthContext);

    console.log(">>> check auth: ", auth);

    const items = [
        {
            label: <Link to={"/"}>Home Page</Link>,
            key: 'home',
            icon: <HomeOutlined />,
        },
        {
        label: <Link to={"/product"}>Products</Link>, // <-- thêm menu này
        key: 'product',
        icon: <UsergroupAddOutlined />, // bạn có thể đổi icon nếu muốn
        },
        ...(auth.isAuthenticated ? [
            {
                label: <Link to={"/users"}>Users</Link>,
                key: 'user',
                icon: <UsergroupAddOutlined />
            }
        ] : []),
        {
            label: <span>Welcome {auth?.user?.email || ''}</span>,
            key: 'userSubMenu',
            icon: <SettingOutlined />,
            children: [
                ...(auth.isAuthenticated ? [
                    {
                        label: <span
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                localStorage.removeItem("access_token");
                                setAuth({
                                    isAuthenticated: false,
                                    user: {
                                        email: "",
                                        name: ""
                                    }
                                });
                                navigate("/");
                            }}
                        >
                            Logout
                        </span>,
                        key: 'logout',
                    }
                ] : [
                    {
                        label: <Link to={"/login"}>Đăng nhập</Link>,
                        key: 'login',
                    }
                ]),
            ],
        },
    ];

    // Khởi tạo current key đúng với key có trong menu
    const [current, setCurrent] = useState('home');

    const onClick = (e) => {
        console.log('click ', e);
        setCurrent(e.key);
    };

    return <Menu onClick={onClick} selectedKeys={[current]} mode="horizontal" items={items} />;
};

export default Header;
