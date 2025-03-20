import React from "react";
import {
  DownOutlined,
  SettingOutlined,
  AntDesignOutlined,
  PlusOutlined,
  SearchOutlined,
  MoreOutlined,
  PlayCircleOutlined,
  CopyOutlined,
  SendOutlined,
} from "@ant-design/icons";
import {
  Layout,
  Menu,
  Dropdown,
  Space,
  Avatar,
  message,
  Button,
  Input,
  Table,
  Tag,
} from "antd";
import { useNavigate, useLocation } from "react-router-dom";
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
const { Header, Content, Footer } = Layout;
const items1 = [
  { key: "/home", label: "首页" },
  { key: "/courseTask", label: "排课任务" },
];

const CourseTask = () => {
  const userName = "13324831122";
  // 下拉菜单
  const { logout } = useUserStore();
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
    if (key === "2") {
      navigate("/personalInfo");
    }
  };
  // 表格列配置
  const columns = [
    {
      title: "名称",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "未完成" ? "red" : "green"}>{status}</Tag>
      ),
    },
    {
      title: "创建时间",
      dataIndex: "createTime",
      key: "createTime",
    },
    {
      title: "最后更新时间",
      dataIndex: "updateTime",
      key: "updateTime",
    },
    {
      title: "用户",
      dataIndex: "user",
      key: "user",
    },
    {
      title: "操作",
      key: "action",
      render: () => (
        <Space size="middle">
          <Button type="link" icon={<PlayCircleOutlined />}>
            排课
          </Button>
          <Button type="link" icon={<SendOutlined />}>
            发布
          </Button>
          <Button type="link" icon={<CopyOutlined />}>
            复用
          </Button>
          <Dropdown
            menu={{
              items: [
                { key: "1", label: "修改" },
                { key: "2", label: "删除" },
                { key: "3", label: "其他" },
              ],
            }}
          >
            <Button type="link">
              <MoreOutlined />
            </Button>
          </Dropdown>
        </Space>
      ),
    },
  ];

  // 示例数据
  const data = [
    {
      key: "1",
      name: "数计院排课任务",
      status: "未完成",
      createTime: "2025-02-16 20:04",
      updateTime: "2025-02-16 20:04",
      user: "张某",
    },
    {
      key: "2",
      name: "点院排课任务",
      status: "已完成",
      createTime: "2025-02-16 20:04",
      updateTime: "2025-02-16 20:04",
      user: "张某",
    },
  ];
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
                {userName}
                <DownOutlined />
              </Space>
            </a>
          </Dropdown>
        </Header>
        <Content className="p-6">
          <div className="flex justify-between mb-4">
            <div className="flex gap-4">
              <Button type="primary" icon={<PlusOutlined />}>
                新增排课任务
              </Button>
              <Input
                placeholder="输入任务名称"
                prefix={<SearchOutlined />}
                style={{ width: 200 }}
              />
            </div>
          </div>
          <Table
            columns={columns}
            dataSource={data}
            bordered
            pagination={{
              position: ["bottomCenter"],
              pageSize: 10,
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

export default CourseTask;
