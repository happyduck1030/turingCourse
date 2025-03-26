import React, { useState } from "react";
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
  Modal,
  Form,
} from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import useUserStore from "../../stores/modules/userStore";
import { createTaskAPI } from "../../apis/task";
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
  const { logout, setToken, setUserInfo } = useUserStore();
  const navigate = useNavigate();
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
          await logout();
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const handleCreateTask = () => {
    setIsModalOpen(true);
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      const res = await createTaskAPI(values);
      console.log(res);
      if (res.code === 200) {
        setIsModalOpen(false);
        form.resetFields();
        localStorage.setItem("currentTaskId", res.data);
        navigate("/info/room");
      }
    } catch (error) {
      message.error("创建新排课任务失败" + error);
    }
  };
  return (
    <div className="min-h-screen">
      <Layout className="h-screen">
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
          <div className="flex justify-center">
            <div className="w-[80%]">
              <div className="flex gap-4 mb-4">
                <Button
                  onClick={handleCreateTask}
                  type="primary"
                  icon={<PlusOutlined />}
                >
                  新增排课任务
                </Button>
                <Modal
                  title="新建排课任务"
                  open={isModalOpen}
                  onOk={handleModalOk}
                  onCancel={() => {
                    setIsModalOpen(false);
                    form.resetFields();
                  }}
                >
                  <Form form={form} layout="vertical">
                    <Form.Item
                      name="taskName"
                      label="任务名称"
                      rules={[
                        { required: true, message: "请输入任务名称" },
                        { max: 15, message: "名称不能超过15个字符" },
                      ]}
                    >
                      <Input placeholder="请输入任务名称" />
                    </Form.Item>
                    <Form.Item
                      name="taskDesc"
                      label="任务描述"
                      rules={[{ max: 50, message: "描述不能超过50个字符" }]}
                    >
                      <Input.TextArea
                        placeholder="请输入任务描述（选填）"
                        rows={4}
                      />
                    </Form.Item>
                  </Form>
                </Modal>
                <Input
                  placeholder="输入任务名称"
                  prefix={<SearchOutlined />}
                  style={{ width: 200 }}
                />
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
            </div>
          </div>
        </Content>
        <Footer className="text-center flex-shrink-0">
          云选课 ©{new Date().getFullYear()} Created by Turing
        </Footer>
      </Layout>
    </div>
  );
};

export default CourseTask;
