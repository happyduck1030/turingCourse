import React, { useEffect, useState } from "react";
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
  Card,
  Descriptions,
  Button,
  Modal,
  Form,
  Input,
  Flex,
} from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import useUserStore from "../../stores/modules/userStore";
import {
  getUserInfoAPI,
  getVerifyCodeAPI,
  updateUserInfoAPI,
} from "../../apis/user";
import { throttle } from "lodash";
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
const { Header, Content, Footer } = Layout;
const items1 = [
  { key: "/home", label: "首页" },
  { key: "/courseTask", label: "排课任务" },
];

const PersonalInfo = () => {
  // 下拉菜单
  const { logout, userInfo, setUserInfo } = useUserStore();
  const navigate = useNavigate();
  // header路由跳转
  const handleTopMenuClick = ({ key }) => {
    navigate(key);
  };
  const location = useLocation();
  const selectedKey = "/" + location.pathname.split("/")[1];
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

  // ！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！！
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleModifyInfo = () => {
    setIsModalOpen(true);
  };

  const handleModalOk = async () => {
    try {
      const values = await updateUserInfoAPI();
      console.log("修改的信息：", values);
      message.success("申请修改成功");
      setIsModalOpen(false);
    } catch (error) {
      message.error("请检查表单信息" + error);
    }
  };
  // ！！！！！！！！！！！！！！！！！！！！！！！！！
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const res = await getUserInfoAPI();
        if (res.code === 200) {
          setUserInfo(res.data);
          console.log(res);
        } else {
          message.error(res.message || "获取用户信息失败");
        }
      } catch (error) {
        message.error("获取用户信息错误" + error);
      }
    };
    fetchUserInfo();
  }, [setUserInfo]);

  // 节流获取验证码
  // const [countdown, setCountdown] = useState(0);
  // const throttleGetCode = throttle(async () => {
  //   try {
  //     const email = form.getFieldValue("email");
  //     if (!email) {
  //       return message.error("请先输入邮箱地址");
  //     }
  //     if (countdown > 0) {
  //       return;
  //     }
  //     const res = await getVerifyCodeAPI({ email: email });
  //     message.success("验证码已发送," + res.message + res.data);

  //     setCountdown(60);
  //     const timer = setInterval(() => {
  //       setCountdown((prev) => {
  //         if (prev <= 1) {
  //           clearInterval(timer);
  //           return 0;
  //         }
  //         return prev - 1;
  //       });
  //     }, 1000);
  //   } catch (error) {
  //     message.error("验证码发送失败" + error);
  //   }
  // });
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
            onClick={handleTopMenuClick}
            selectedKeys={selectedKey}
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
                123
                <DownOutlined />
              </Space>
            </a>
          </Dropdown>
        </Header>
        <Content
          className="flex-1 relative p-6 overflow-auto"
          style={{
            minHeight: 0,
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <Card
            title="个人信息"
            extra={
              <Space>
                <Button type="primary" onClick={handleModifyInfo}>
                  申请修改信息
                </Button>
                <Avatar
                  size={64}
                  src="https://api.dicebear.com/7.x/miniavs/svg?seed=1"
                  style={{ backgroundColor: "#87d068" }}
                  icon={<AntDesignOutlined />}
                />
              </Space>
            }
            className="shadow-md"
          >
            {userInfo ? (
              <Descriptions bordered column={2}>
                <Descriptions.Item label="用户名" span={2}>
                  {userInfo.username}
                </Descriptions.Item>
                <Descriptions.Item label="邮箱" span={2}>
                  {userInfo.email}
                </Descriptions.Item>
                <Descriptions.Item label="id">{userInfo.id}</Descriptions.Item>
                <Descriptions.Item label="学校名称">
                  {userInfo.schoolName}
                </Descriptions.Item>
                <Descriptions.Item label="学校代码">
                  {userInfo.schoolCode}
                </Descriptions.Item>
                <Descriptions.Item label="学校地址" span={2}>
                  {userInfo.schoolAddress}
                </Descriptions.Item>
              </Descriptions>
            ) : (
              <div>加载中.........</div>
            )}
          </Card>

          <Modal
            title="申请修改信息"
            open={isModalOpen}
            onOk={handleModalOk}
            onCancel={() => setIsModalOpen(false)}
          >
            {/* <Form
              form={form}
              layout="vertical"
              initialValues={{
                username: userInfo.username,
                email: userInfo.email,
              }}
            >
              <Form.Item
                name="username"
                label="用户名"
                rules={[{ required: true, message: "请输入用户名" }]}
              >
                <Input placeholder="请输入用户名" />
              </Form.Item>
              <Form.Item
                label="邮箱"
                name="email"
                hasFeedback
                rules={[
                  {
                    required: true,
                    message: "请输入邮箱地址",
                  },
                  {
                    type: "email",
                    message: "请输入有效的邮箱地址",
                  },
                ]}
              >
                <Input placeholder="请输入邮箱地址" />
              </Form.Item>

              <Form.Item
                label="验证码"
                name="verifyCode"
                hasFeedback
                rules={[
                  {
                    required: true,
                    message: "验证码错误",
                  },
                ]}
              >
                <Flex align="center" gap="small">
                  <Input placeholder="请输入验证码" maxLength={6} />
                  <Button
                    variant="solid"
                    type="primary"
                    onClick={throttleGetCode}
                    disabled={countdown > 0}
                  >
                    {countdown > 0 ? `${countdown}秒后重试` : "发送验证码"}
                  </Button>
                </Flex>
              </Form.Item>
            </Form> */}
          </Modal>
        </Content>
        <Footer className="text-center flex-shrink-0">
          云选课 ©{new Date().getFullYear()} Created by Turing
        </Footer>
      </Layout>
    </div>
  );
};

export default PersonalInfo;
