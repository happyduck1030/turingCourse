import React from "react";
import {
  DownOutlined,
  SettingOutlined,
  AntDesignOutlined,
} from "@ant-design/icons";
import { Layout, Menu, Dropdown, Space, Avatar, message } from "antd";
import { useNavigate } from "react-router-dom";
import useUserStore from "../../stores/modules/userStore";
// 下拉菜单
const items = [
  {
    key: "1",
    label: "My Account",
    disabled: true,
  },
  {
    type: "divider",
  },
  {
    key: "2",
    label: "个人信息",
    extra: "⌘P",
  },
  {
    key: "3",
    label: "安全退出",
    extra: "⌘B",
  },
  {
    key: "4",
    label: "注销账号",
    icon: <SettingOutlined />,
    extra: "⌘S",
  },
];
// Layout布局组件
const { Header, Content, Footer, Sider } = Layout;
const items1 = [
  { key: 1, label: "首页" },
  { key: 2, label: "排课任务" },
  { key: 3, label: "意见反馈" },
  { key: 4, label: "使用手册" },
  { key: 5, label: "帮助中心" },
];
const Home = () => {
  const userName = "13324831122";
  // 下拉菜单
  const { logout } = useUserStore();
  const navigate = useNavigate();
  const handleDropDownClick = ({ key }) => {
    if (key === "3") {
      try {
        logout();
        message.success("退出成功");
        navigate("/login");
      } catch {
        message.error("退出失败");
      }
    }
  };
  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 md:p-8 lg:p-10">
      <Layout className="max-w-7xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden h-[calc(100vh-80px)] flex flex-col">
        <Header className="flex items-center">
          <div className="demo-logo" />
          <Menu
            theme="dark"
            mode="horizontal"
            items={items1}
            className="flex-1 min-w-0"
          />
          <Avatar
            size={{
              xs: 20,
              sm: 24,
              md: 32,
              lg: 36,
              xl: 40,
              xxl: 44,
            }}
            icon={<AntDesignOutlined />}
          />
          <Dropdown menu={{ items, onClick: handleDropDownClick }}>
            <a onClick={(e) => e.preventDefault()}>
              <Space className="text-white">
                {userName}
                <DownOutlined />
              </Space>
            </a>
          </Dropdown>
        </Header>
        <Content
          className="flex-1 relative"
          style={{
            minHeight: 0, // 修改这里
            backgroundImage: `url('/src/assets/homeImg.png')`,
            backgroundSize: "100% 100%",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundColor: "#f0f2f5",
          }}
        ></Content>
        <Footer className="text-center flex-shrink-0">
          云选课 ©{new Date().getFullYear()} Created by Turing
        </Footer>
      </Layout>
    </div>
  );
};

export default Home;
