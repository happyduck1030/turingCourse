import React, { useState, useRef } from "react";
import {
  DownOutlined,
  SettingOutlined,
  AntDesignOutlined,
} from "@ant-design/icons";
import {
  Layout,
  Menu,
  Dropdown,
  Space,
  Avatar,
  message,
  Modal,
  Tour,
} from "antd";
import { useNavigate, useLocation } from "react-router-dom";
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
const { Header, Content, Footer } = Layout;
const items1 = [
  { key: "/home", label: "首页" },
  { key: "/courseTask", label: "排课任务" },
  { key: "/feedback", label: "意见反馈" },
  { key: "/manual", label: "使用手册" },
  { key: "/help", label: "帮助中心" },
];

const Home = () => {
  // 下拉菜单
  const { logout, setToken, setUserInfo, userInfo, role } = useUserStore();
  const navigate = useNavigate();
  const userName = userInfo?.username;

  // header路由跳转
  const handleTopMenuClick = ({ key }) => {
    navigate(key);
  };
  const location = useLocation();
  const selectedKey = "/" + location.pathname.split("/")[1];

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
  //漫游导航
  const [open, setOpen] = useState(true);
  // 修改 ref 的设置方式
  const menuRef = useRef(null);
  const courseTaskRef = useRef(null);

  const steps = [
    {
      title: "开始使用",
      description: "点击排课任务去创建新任务吧！",
      target: () => courseTaskRef.current,
      placement: "right",
      mask: {
        style: {
          boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.75)",
        },
      },
      nextButtonProps: {
        children: "我知道了",
      },
    },
  ];

  // 在 return 中修改 Menu 部分
  return (
    <div className="min-h-screen">
      <Layout className="h-screen">
        <Header className="flex items-center">
          <div className="demo-logo" />
          <div ref={menuRef} className="flex-1 min-w-0">
            <Menu
              theme="dark"
              mode="horizontal"
              items={items1}
              onClick={handleTopMenuClick}
              selectedKeys={selectedKey}
            />
            <div
              ref={courseTaskRef}
              style={{
                position: "absolute",
                top: "0",
                left: "0",
                padding: "10px 35px",
                transform: "translateX(120px)",
                height: "50px",
                display: "flex",
                alignItems: "center",
                pointerEvents: "none",
              }}
            />
          </div>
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
        <Content className="flex-1 flex flex-col" style={{ minHeight: 0 }}>
          <div
            className="flex-1"
            style={{
              backgroundImage: `url('/src/assets/home.gif')`,
              backgroundSize: "100% 100%",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          ></div>
          <div className="text-center flex-shrink-0">
            云选课 ©{new Date().getFullYear()} Created by Turing
          </div>
        </Content>
      </Layout>
      <Tour
        open={open}
        onClose={() => setOpen(false)}
        steps={steps}
        type="primary"
        mask={true}
      />
    </div>
  );
};

export default Home;
