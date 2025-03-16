import React from "react";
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
  Select,
  Table,
  Tag,
  Button,
} from "antd";
import { useNavigate } from "react-router-dom";
import useUserStore from "@/stores/modules/userStore";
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
// 主要内容
const columns = [
  {
    title: "规则",
    dataIndex: "rule",
    key: "rule",
    width: 200,
  },
  {
    title: "细则",
    dataIndex: "detail",
    key: "detail",
    width: 500,
  },
  {
    title: "重要性",
    dataIndex: "importance",
    key: "importance",
    width: 100,
    render: (text) => (
      <Tag
        color={
          text === "必须保证"
            ? "red"
            : text === "特别重要"
            ? "orange"
            : text === "相对重要"
            ? "blue"
            : "default"
        }
      >
        {text}
      </Tag>
    ),
  },
  {
    title: "操作",
    key: "action",
    render: (_, record) => (
      <Button type="link" danger>
        删除
      </Button>
    ),
  },
];

const data = [
  {
    key: "1",
    rule: "班级不排课",
    detail:
      "高一1班：周一第10节，周二第10节，周三第10节，周四第10节，周五第10节",
    importance: "必须保证",
  },
  {
    key: "2",
    rule: "班级不排课",
    detail:
      "高一2班：周一第9节，周二第10节，周三第10节，周四第10节，周五第10节",
    importance: "必须保证",
  },
  // ... 更多数据
];
const Rules = () => {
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

        <Content className="p-6">
          <div className="mb-4 flex flex-row items-center justify-items-center gap-4">
            <Select
              defaultValue="所有规则"
              style={{ width: 200 }}
              options={[
                { value: "all", label: "所有规则" },
                { value: "must", label: "必须保证" },
                { value: "important", label: "特别重要" },
                { value: "relative", label: "相对重要" },
                { value: "normal", label: "一般" },
              ]}
            />
            <div className="text-gray-500">
              总计356条规则，其中 "必须保证" 148条； "特别重要" 208条；
              "相对重要" 0条； "一般" 0条
            </div>
          </div>

          <Table
            columns={columns}
            dataSource={data}
            pagination={{
              total: 356,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条`,
            }}
          />
        </Content>
        <Footer className="text-center flex-shrink-0">
          云选课 ©{new Date().getFullYear()} Created by Turing
        </Footer>
      </Layout>
    </div>
  );
};

export default Rules;
