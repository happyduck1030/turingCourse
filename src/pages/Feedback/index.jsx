import React from "react";
import {
  Form,
  Input,
  Button,
  Rate,
  message,
  Card,
  Layout,
  Menu,
  Dropdown,
  Space,
  Avatar,
} from "antd";
import {
  SmileOutlined,
  DownOutlined,
  AntDesignOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import useUserStore from "../../stores/modules/userStore";

const { TextArea } = Input;
const { Header } = Layout;

// 下拉菜单配置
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

// 导航菜单配置
const items1 = [
  { key: "/home", label: "首页" },
  { key: "/courseTask", label: "排课任务" },
  { key: "/feedback", label: "意见反馈" },
  { key: "/manual", label: "使用手册" },
  { key: "/help", label: "帮助中心" },
];

const Feedback = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useUserStore();
  const userName = userInfo?.username;

  // header路由跳转
  const handleTopMenuClick = ({ key }) => {
    navigate(key);
  };

  const selectedKey = "/" + location.pathname.split("/")[1];

  const handleSubmit = (values) => {
    message.success("感谢您的反馈！");
    form.resetFields();
  };

  return (
    <div className="min-h-screen">
      <Layout className="min-h-screen bg-white">
        <Header className="flex items-center">
          <div className="demo-logo" />
          <Menu
            theme="dark"
            mode="horizontal"
            items={items1}
            className="flex-1 min-w-0"
            onClick={handleTopMenuClick}
            selectedKeys={[selectedKey]}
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
          <Dropdown menu={{ items }}>
            <a onClick={(e) => e.preventDefault()}>
              <Space className="text-white">
                {userName}
                <DownOutlined />
              </Space>
            </a>
          </Dropdown>
        </Header>

        <Card className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <SmileOutlined className="text-4xl text-blue-500" />
            <h2 className="text-2xl font-bold mt-4">意见反馈</h2>
            <p className="text-gray-500">您的建议是我们进步的动力</p>
          </div>

          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            <Form.Item
              name="satisfaction"
              label="您的满意度"
              rules={[{ required: true, message: "请选择满意度" }]}
            >
              <Rate />
            </Form.Item>

            <Form.Item
              name="type"
              label="反馈类型"
              rules={[{ required: true, message: "请选择反馈类型" }]}
            >
              <Input.Group>
                <Button.Group className="w-full flex">
                  {["功能建议", "界面设计", "性能问题", "其他"].map((type) => (
                    <Button
                      key={type}
                      className="flex-1"
                      onClick={() => form.setFieldsValue({ type })}
                    >
                      {type}
                    </Button>
                  ))}
                </Button.Group>
              </Input.Group>
            </Form.Item>

            <Form.Item
              name="content"
              label="反馈内容"
              rules={[{ required: true, message: "请输入反馈内容" }]}
            >
              <TextArea
                rows={4}
                placeholder="请详细描述您的建议或遇到的问题..."
              />
            </Form.Item>

            <Form.Item name="contact" label="联系方式（选填）">
              <Input placeholder="邮箱/手机号，方便我们回复您" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                提交反馈
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Layout>
    </div>
  );
};

export default Feedback;
