import React, { useState, useEffect } from "react";
import {
  DownOutlined,
  SettingOutlined,
  AntDesignOutlined,
  PlusOutlined,
  SearchOutlined,
  PlayCircleOutlined,
  CopyOutlined,
  SendOutlined,
  FolderOpenTwoTone,
} from "@ant-design/icons";
import {
  Layout,
  Result,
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
  Badge,
} from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import dayjs from "dayjs";

import useUserStore from "../../stores/modules/userStore";
import { createTaskAPI } from "../../apis/task";
import { deleteAccountAPI } from "../../apis/user";
import {
  publishTaskAPI,
  copyTaskAPI,
  deleteTaskAPI,
  searchTaskAPI,
  searchTaskByConditonAPI,
} from "../../apis/task";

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

const CourseTask = () => {
  //发布标记
  const [lastPublishedId, setLastPublishedId] = useState(null);
  //任务搜索
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchResults, setSearchResults] = useState([]);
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
  // 表格列配置
  const columns = [
    {
      title: "名称",
      dataIndex: "taskName",
      key: "taskName",
      align: "center",
      width: 150,
      render: (text, record) => (
        <Space>
          {text}
          {record.id === lastPublishedId && (
            <Badge
              count="已发布"
              style={{
                backgroundColor: "#52c41a",
                fontSize: "12px",
                padding: "0 6px",
              }}
            />
          )}
        </Space>
      ),
    },
    {
      title: "任务描述",
      dataIndex: "taskDesc",
      key: "taskDesc",
      align: "center",
      width: 200,
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      align: "center",
      width: 100,
      render: (status) => (
        <Tag color={status === "0" ? "red" : "green"}>
          {status === "0" ? "未完成" : "已完成"}
        </Tag>
      ),
    },
    {
      title: "创建时间",
      dataIndex: "createTime",
      key: "createTime",
      align: "center",
      width: 180,
      render: (timeStamp) => {
        return dayjs(timeStamp).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "最后更新时间",
      dataIndex: "lastTime",
      key: "lastTime",
      align: "center",
      width: 180,
      render: (timeStamp) => {
        return dayjs(timeStamp).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "用户",
      dataIndex: "username",
      key: "username",
      align: "center",
      width: 120,
    },
    {
      title: "操作",
      key: "action",
      align: "center",
      width: 400,
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<FolderOpenTwoTone />}
            onClick={() => {
              localStorage.setItem("currentTaskId", record.id);
              console.log(localStorage.getItem("currentTaskId", record.id));
              navigate("/info/room");
            }}
          >
            排课
          </Button>
          <Button
            type="link"
            icon={<SendOutlined />}
            onClick={async () => {
              try {
                const res = await publishTaskAPI({
                  task_id: record.id,
                  schoolCode: userInfo.schoolCode,
                  type: 0,
                });
                if (res.code === 200) {
                  message.success("发布任务成功");
                  setLastPublishedId(record.id);
                  console.log("发布res  ", res, "发布id ", record.id);
                } else {
                  message.error("发布任务失败  " + res.message);
                }
              } catch (error) {
                message.error("发布任务失败  " + error);
              }
            }}
          >
            发布
          </Button>
          <Button
            type="link"
            icon={<CopyOutlined />}
            onClick={async () => {
              try {
                console.log(record.id);
                const res = await copyTaskAPI(record.id);
                if (res.code === 200) {
                  message.success("复用任务成功");
                } else {
                  message.error("复用任务失败");
                }
              } catch {
                message.error("复用任务失败");
              }
            }}
          >
            复用
          </Button>
          <Button
            danger
            type="link"
            icon={<PlayCircleOutlined />}
            onClick={async () => {
              Modal.confirm({
                title: "确认删除",
                content: "确认删除该项排课任务吗？",
                okText: "确认删除",
                cancelText: "取消",
                okButtonProps: {
                  danger: true,
                },
                onOk: async () => {
                  try {
                    const res = await deleteTaskAPI(record.id);
                    console.log(res);
                    if (res.code === 200) {
                      message.success("删除任务成功");
                      fetchData();
                    }
                  } catch {
                    message.error("删除任务失败");
                  }
                },
              });
            }}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];
  // 创建排课任务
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
  // 数据
  const [data, setData] = useState([]);
  const fetchData = async () => {
    try {
      const res = await searchTaskAPI({
        page: 1,
        size: 30,
      });
      if (res.code === 200) {
        setData(res.data.rows);
      }
      console.log(res.data);
    } catch {
      message.error("获取任务列表失败");
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  console.log("role  ", role);
  // if (role !== "admin") {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center">
  //       <Result
  //         status="403"
  //         title="无权限访问"
  //         subTitle="抱歉，您没有管理员权限，无法访问此页面"
  //         extra={
  //           <Button type="primary" onClick={() => navigate("/personalInfo")}>
  //             去个人中心查看我的课表
  //           </Button>
  //         }
  //       />
  //     </div>
  //   );
  // }

  const handleSearch = async (value) => {
    try {
      const res = await searchTaskByConditonAPI({
        page: 1,
        size: 10,
        taskName: value || "",
      });
      console.log("searchRes   ", res);
      if (res.code === 200) {
        setSearchResults(res.data.rows);
        message.success(`找到${res.data.rows.length}条结果`);
      }
    } catch {
      message.error("搜索失败");
    }
  };
  return (
    <div className="min-h-screen flex flex-col">
      <Layout className="h-screen  bg-white">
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
        <Content className="p-6 flex-1 overflow-auto">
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
                <Input.Search
                  placeholder="输入任务名称"
                  prefix={<SearchOutlined />}
                  style={{ width: 200 }}
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onSearch={handleSearch}
                  enterButton
                />
              </div>
              {searchResults.length > 0 && searchKeyword && (
                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-2">
                    搜索结果：共 {searchResults.length} 条
                  </div>
                  <Table
                    columns={columns}
                    dataSource={searchResults}
                    bordered
                    pagination={{
                      position: ["bottomCenter"],
                      pageSize: 8,
                    }}
                    size="small"
                  />
                </div>
              )}
              <Table
                columns={columns}
                dataSource={data}
                bordered
                pagination={{
                  position: ["bottomCenter"],
                  pageSize: 7,
                }}
                rowClassName={(record) =>
                  record.id === lastPublishedId ? "bg-green-50" : ""
                }
              />
            </div>
          </div>
        </Content>
        <Footer className="text-center mt-auto bg-white">
          云选课 ©{new Date().getFullYear()} Created by Turing
        </Footer>
      </Layout>
    </div>
  );
};

export default CourseTask;
