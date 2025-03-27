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

  // 添加状态控制编辑模式
  const [editMode, setEditMode] = useState({
    username: false,
    email: false,
  });
  const [editForm] = Form.useForm();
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
  const [countdown, setCountdown] = useState(0);

  const throttleGetCode = throttle(async (email) => {
    try {
      if (countdown > 0) {
        return;
      }
      const res = await getVerifyCodeAPI({ email: email });
      console.log(email);
      console.log(res);
      if (res.code === 200) {
        message.success("验证码已发送," + res.message + res.data);

        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        message.error("验证码发送失败");
      }
    } catch (error) {
      message.error("验证码发送失败" + error);
    }
  });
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
                {/* <Button type="primary" onClick={handleModifyInfo}>
                  申请修改信息
                </Button> */}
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
                  {editMode.username ? (
                    <Space>
                      <Form
                        form={editForm}
                        initialValues={{ username: userInfo.username }}
                      >
                        <Form.Item name="username" style={{ marginBottom: 0 }}>
                          <Input style={{ width: 200 }} />
                        </Form.Item>
                      </Form>
                      <Button
                        size="small"
                        type="primary"
                        onClick={async () => {
                          try {
                            const values = await editForm.validateFields();
                            const updateRes = await updateUserInfoAPI({
                              username: values.username,
                              email: userInfo.email,
                              id: 0,
                            });
                            console.log(updateRes);
                            if (updateRes.code === 200) {
                              message.success("用户名修改成功");
                              setEditMode({ ...editMode, username: false });
                              // 重新获取用户信息
                              const res = await getUserInfoAPI();
                              if (res.code === 200) {
                                setUserInfo(res.data);
                              }
                            }
                          } catch {
                            message.error("修改失败");
                          }
                        }}
                      >
                        确定
                      </Button>
                      <Button
                        size="small"
                        onClick={() =>
                          setEditMode({ ...editMode, username: false })
                        }
                      >
                        取消
                      </Button>
                    </Space>
                  ) : (
                    <Space>
                      {userInfo.username}
                      <Button
                        type="link"
                        size="small"
                        onClick={() =>
                          setEditMode({ ...editMode, username: true })
                        }
                      >
                        修改
                      </Button>
                    </Space>
                  )}
                </Descriptions.Item>
                <Descriptions.Item label="邮箱" span={2}>
                  {editMode.email ? (
                    <Space>
                      <Form
                        form={editForm}
                        initialValues={{ email: userInfo.email }}
                      >
                        <Form.Item
                          name="email"
                          style={{ marginBottom: 0 }}
                          rules={[
                            { type: "email", message: "请输入有效的邮箱地址" },
                          ]}
                        >
                          <Input style={{ width: 200 }} />
                        </Form.Item>
                        <Space>
                          <Form.Item
                            name="verifyCode"
                            style={{ marginBottom: 0 }}
                            rules={[
                              { required: true, message: "请输入验证码" },
                            ]}
                          >
                            <Input
                              style={{ width: 100 }}
                              placeholder="验证码"
                            />
                          </Form.Item>
                          <Button
                            size="small"
                            onClick={async () => {
                              const email = await editForm.getFieldValue(
                                "email"
                              );
                              throttleGetCode(email);
                            }}
                            disabled={countdown > 0}
                          >
                            {countdown > 0
                              ? `${countdown}秒后重试`
                              : "获取验证码"}
                          </Button>
                        </Space>
                      </Form>
                      <Button
                        size="small"
                        type="primary"
                        onClick={async () => {
                          try {
                            const values = await editForm.validateFields();
                            console.log(values);
                            const Updateres = await updateUserInfoAPI({
                              username: userInfo.username,
                              email: values.email,
                              verifyCode: values.verifyCode,
                              id: 0,
                            });
                            console.log(Updateres);
                            if (Updateres.code === 200) {
                              message.success("邮箱修改成功");
                              setEditMode({ ...editMode, email: false });
                              // 重新获取用户信息
                              const res = await getUserInfoAPI();
                              if (res.code === 200) {
                                setUserInfo(res.data);
                              }
                            } else {
                              message.error(
                                "邮箱修改失败,未修改邮箱，不需要验证码"
                              );
                            }
                          } catch {
                            message.error("修改失败");
                          }
                        }}
                      >
                        确定
                      </Button>
                      <Button
                        size="small"
                        onClick={() =>
                          setEditMode({ ...editMode, email: false })
                        }
                      >
                        取消
                      </Button>
                    </Space>
                  ) : (
                    <Space>
                      {userInfo.email}
                      <Button
                        type="link"
                        size="small"
                        onClick={() =>
                          setEditMode({ ...editMode, email: true })
                        }
                      >
                        修改
                      </Button>
                    </Space>
                  )}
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
        </Content>
        <Footer className="text-center flex-shrink-0">
          云选课 ©{new Date().getFullYear()} Created by Turing
        </Footer>
      </Layout>
    </div>
  );
};

export default PersonalInfo;
