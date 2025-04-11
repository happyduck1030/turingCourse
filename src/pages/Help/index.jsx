import React, { useState } from 'react';
import { Input, Card, List, Typography, Tag, Layout, Menu, Dropdown, Space, Avatar } from 'antd';
import { SearchOutlined, QuestionCircleOutlined, DownOutlined, AntDesignOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from "react-router-dom";
import useUserStore from "../../stores/modules/userStore";

const { Search } = Input;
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

const Help = () => {
  const [searchText, setSearchText] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useUserStore();
  const userName = userInfo?.username;
  
  // header路由跳转
  const handleTopMenuClick = ({ key }) => {
    navigate(key);
  };
  
  const selectedKey = "/" + location.pathname.split("/")[1];

  const faqList = [
    {
      question: '如何开始使用排课系统？',
      answer: '首先需要上传基础数据（包括教室、班级、教师等信息），然后设置排课规则，最后启动智能排课即可。',
      tags: ['入门指南', '基础操作']
    },
    {
      question: '如何导入课程信息？',
      answer: '在"基础信息"页面，点击"导入"按钮，选择符合模板格式的Excel文件即可导入。',
      tags: ['数据导入', '课程管理']
    },
    {
      question: '如何设置课程的特殊要求？',
      answer: '在"排课规则"页面，可以设置课程的连排、固定教室等特殊要求。',
      tags: ['排课规则', '高级设置']
    },
    {
      question: '如何调整已生成的课表？',
      answer: '在"排课结果"页面，可以手动拖拽调整课程位置，系统会自动检查是否符合规则。',
      tags: ['课表调整', '操作指南']
    },
    {
      question: '忘记密码怎么办？',
      answer: '点击登录页面的"忘记密码"，通过邮箱验证后可以重置密码。',
      tags: ['账号安全', '密码重置']
    }
  ];

  const filteredFAQ = faqList.filter(item => 
    item.question.toLowerCase().includes(searchText.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchText.toLowerCase()) ||
    item.tags.some(tag => tag.toLowerCase().includes(searchText.toLowerCase()))
  );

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
        
        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="shadow-md">
            <div className="text-center mb-8">
              <QuestionCircleOutlined className="text-4xl text-blue-500" />
              <Typography.Title level={2} className="mt-4">帮助中心</Typography.Title>
              <Typography.Paragraph className="text-gray-500">
                找到您需要的帮助和解答
              </Typography.Paragraph>
            </div>
            
            <Search
              placeholder="搜索问题..."
              allowClear
              enterButton
              size="large"
              onChange={(e) => setSearchText(e.target.value)}
              className="mb-8"
            />
  
            <List
              itemLayout="vertical"
              dataSource={filteredFAQ}
              renderItem={item => (
                <List.Item
                  extra={
                    <div className="space-x-2">
                      {item.tags.map(tag => (
                        <Tag key={tag} color="blue">{tag}</Tag>
                      ))}
                    </div>
                  }
                >
                  <List.Item.Meta
                    title={<Typography.Text strong>{item.question}</Typography.Text>}
                    description={item.answer}
                  />
                </List.Item>
              )}
            />
          </Card>
        </div>
      </Layout>
    </div>
  );
};

export default Help;