import React from "react";
import {
  LaptopOutlined,
  NotificationOutlined,
  UserOutlined,
  DownOutlined,
  SettingOutlined,
  AntDesignOutlined,
} from "@ant-design/icons";
import { Layout, Menu, Dropdown, Space, Avatar, message, Modal } from "antd";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import useUserStore from "../../stores/modules/userStore";
import { deleteAccountAPI } from "../../apis/user";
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
    label: "个人中心",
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
  { key: "/home", label: "首页" },
  { key: "/courseTask", label: "排课任务" },
  { key: "/feedback", label: "意见反馈" },
  { key: "/manual", label: "使用手册" },
  { key: "/help", label: "帮助中心" },
];
const items2 = [
  {
    key: "/info",
    icon: <UserOutlined />,
    label: "基础信息",
  },
  {
    key: "/scheduling",
    icon: <LaptopOutlined />,
    label: "智能排课",
  },
  {
    key: "/switching",
    icon: <NotificationOutlined />,
    label: "智能调课",
  },
  {
    key: "/result",
    icon: <NotificationOutlined />,
    label: "排课结果",
  },
];

// 在 BasicLayout 组件中添加状态
const BasicLayout = () => {
  const navigate = useNavigate();

  // sider路由跳转
  const handleMenuClick = ({ key }) => {
    const defaultSubRoutes = {
      "/info": "/info/class",
      "/scheduling": "/scheduling/time",
      "/switching": "/switching",
      "/result": "/result/",
    };
    navigate(defaultSubRoutes[key]);
  };
  // header路由跳转
  const handleTopMenuClick = ({ key }) => {
    navigate(key);
  };

  // 反向高亮
  const location = useLocation();
  const selectedKey = "/" + location.pathname.split("/")[1];

  // 下拉菜单
  const { logout, setToken, setUserInfo, role, userInfo } = useUserStore();
  const userName = userInfo?.username;

  const handleDropDownClick = async ({ key }) => {
    switch (key) {
      case "4":
        Modal.confirm({
          title: "确认注销账号",
          content: "注销后账号将被永久删除，所有数据将无法恢复，是否继续？",
          okText: "确认注销",
          cancelText: "取消",
          okButtonProps: {
            danger: true,
          },
          async onOk() {
            try {
              const delRes = await deleteAccountAPI();
              console.log(delRes);
              if (delRes.code === 200) {
                localStorage.removeItem("rememberedUser");
                setToken(null);
                setUserInfo(null);
                message.error("注销账号成功");
                navigate("/login");
              }
            } catch {
              message.error("注销账号失败");
            }
          },
        });
        break;
      case "3":
        try {
          await logout(role);
          message.success("退出成功");
          navigate("/login");
        } catch {
          message.error("退出失败");
        }
        break;
      case "2":
        navigate("/personalInfo");
        break;
      default:
        break;
    }
  };
  return (
    <div className="min-h-screen bg-gray-100">
      <Layout className="min-h-screen flex flex-col">
        <Header className="flex items-center px-6">
          <div className="demo-logo" />
          <Menu
            theme="dark"
            mode="horizontal"
            items={items1}
            className="flex-1 min-w-0"
            onClick={handleTopMenuClick}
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
        <div className="flex-1 flex flex-col h-[calc(100vh-128px)]">
          <div className="mx-auto w-full h-full">
            <Layout className="h-full">
              <Sider
                className="bg-white flex flex-col rounded-lg overflow-hidden p-4 h-[calc(100vh-20px)] shadow-lg"
                width={300}
              >
                <div className="flex-1" />
                <div className="flex flex-col items-center p-4 space-y-4">
                  <div className="relative">
                    <img
                      className="w-[127px] h-[127px] rounded-full shadow-md hover:shadow-xl transition-all duration-300 border-4 border-blue-100"
                      src={
                        userInfo?.avatar
                          ? userInfo.avatar
                          : "/src/assets/icon.png"
                      }
                      alt=""
                    />
                    <div className="absolute top-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-md"></div>
                    <div className="max-w-[150px] whitespace-nowrap overflow-ellipsis absolute -bottom-2 left-1/2 -translate-x-1/2 bg-blue-500 text-white px-4 py-1 rounded-full text-sm">
                      {userName || "用户名"}
                    </div>
                  </div>
                  <div className="text-gray-500 text-sm">
                    欢迎使用云选课系统
                  </div>
                </div>
                <Menu
                  mode="inline"
                  defaultSelectedKeys={["info"]}
                  theme="light"
                  className="flex-[2] overflow-y-auto mt-4"
                  style={{
                    background: "transparent",
                    borderRight: "none",
                  }}
                  items={items2}
                  onClick={handleMenuClick}
                  selectedKeys={selectedKey}
                />
                <div className="flex-1 flex items-end justify-center pb-4">
                  <div className="text-xs text-gray-400">
                    © {new Date().getFullYear()} Turing Team
                  </div>
                </div>
              </Sider>
              <Content className="shadow-lg bg-white p-4 mx-4 rounded-lg overflow-hidden h-[calc(100vh-20px)]">
                <Outlet />
              </Content>
            </Layout>
          </div>
        </div>
        <Footer className="text-center mt-4">
          云选课 ©{new Date().getFullYear()} Created by Turing
        </Footer>
      </Layout>
    </div>
  );
};
export default BasicLayout;
