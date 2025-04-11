import React from 'react';
import { Card, Steps, Collapse, Layout, Menu, Dropdown, Space, Avatar } from 'antd';
import { BookOutlined, SolutionOutlined, ToolOutlined, CheckCircleOutlined, DownOutlined, AntDesignOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from "react-router-dom";
import useUserStore from "../../stores/modules/userStore";

const { Panel } = Collapse;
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

const Manual = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useUserStore();
  const userName = userInfo?.username;
  
  // header路由跳转
  const handleTopMenuClick = ({ key }) => {
    navigate(key);
  };
  
  const selectedKey = "/" + location.pathname.split("/")[1];
  const steps = [
    {
      title: '基础信息',
      description: '上传教室、班级、课程等基础信息',
      icon: <BookOutlined />,
    },
    {
      title: '排课设置',
      description: '设置排课规则和约束条件',
      icon: <SolutionOutlined />,
    },
    {
      title: '智能排课',
      description: '系统自动生成课表',
      icon: <ToolOutlined />,
    },
    {
      title: '查看结果',
      description: '导出并查看排课结果',
      icon: <CheckCircleOutlined />,
    },
  ];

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
        
        <div className="p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <Card title="使用流程" className="shadow-md">
              <Steps
                current={-1}
                items={steps}
                className="mb-8"
              />
            </Card>

            <Card title="详细说明" className="shadow-md">
              <Collapse defaultActiveKey={['1']}>
                <Panel header="1. 基础信息管理" key="1">
                  <ul className="list-disc pl-4 space-y-2">
                    <li>进入系统后，首先需要上传基础信息</li>
                    <li>支持Excel文件导入，请按照模板格式填写</li>
                    <li>可以在界面上直接修改和删除信息</li>
                  </ul>
                </Panel>
                <Panel header="2. 排课规则设置" key="2">
                  <ul className="list-disc pl-4 space-y-2">
                    <li>设置教师、班级的可用时间</li>
                    <li>设置课程的特殊要求（如连排）</li>
                    <li>设置教室分配规则</li>
                  </ul>
                </Panel>
                <Panel header="3. 智能排课" key="3">
                  <ul className="list-disc pl-4 space-y-2">
                    <li>系统会根据设置的规则自动排课</li>
                    <li>排课过程中可以实时查看进度</li>
                    <li>支持手动调整排课结果</li>
                  </ul>
                </Panel>
                <Panel header="4. 结果查看与导出" key="4">
                  <ul className="list-disc pl-4 space-y-2">
                    <li>支持多种视图查看课表</li>
                    <li>可导出Excel格式的课表</li>
                    <li>支持打印课表</li>
                  </ul>
                </Panel>
              </Collapse>
            </Card>
          </div>
        </div>
      </Layout>
    </div>
  );
};

export default Manual;