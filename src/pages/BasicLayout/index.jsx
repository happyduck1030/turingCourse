import React from "react";
import {
  LaptopOutlined,
  NotificationOutlined,
  UserOutlined,
  DownOutlined,
  SettingOutlined,
  AntDesignOutlined,
} from "@ant-design/icons";
import {
  Breadcrumb,
  Layout,
  Menu,
  Dropdown,
  Space,
  Avatar,
  message,
  Modal,
} from "antd";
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
  // { key: "/feedback", label: "意见反馈" },
  // { key: "/manual", label: "使用手册" },
  // { key: "/help", label: "帮助中心" },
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
  const userName = "13324831122";

  // 下拉菜单
  const { logout, setToken, setUserInfo, role } = useUserStore();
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
      <Layout className="min-h-screen">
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
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="max-w-7xl mx-auto w-full px-6">
            <Breadcrumb
              className="px-12 py-2"
              items={[{ title: "排课任务" }, { title: "智能调课" }]}
            />
            <Layout className="flex-1">
              <Sider
                className="bg-white flex flex-col overflow-hidden"
                width={200}
              >
                <div className="flex justify-center p-4">
                  <img
                    className="w-[127px] h-[127px]"
                    src="/src/assets/icon.png"
                    alt=""
                  />
                </div>
                <Menu
                  mode="inline"
                  defaultSelectedKeys={["info"]}
                  theme="light"
                  className="flex-1 overflow-y-auto"
                  style={{
                    gap: "8px",
                  }}
                  items={items2}
                  onClick={handleMenuClick}
                  selectedKeys={selectedKey}
                />
              </Sider>
              <Content className="bg-white p-6 mx-6  rounded-lg overflow-auto">
                <Outlet />
              </Content>
            </Layout>
          </div>
        </div>
        <Footer className="text-center">
          云选课 ©{new Date().getFullYear()} Created by Turing
        </Footer>
      </Layout>
    </div>
  );
};
export default BasicLayout;
