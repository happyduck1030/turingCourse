// 表单组件;
import React from "react";
import { SmileOutlined } from "@ant-design/icons";
import { Form, Input, Button, Flex } from "antd";
import { useNavigate } from "react-router-dom";
const formItemLayout = {
  labelCol: {
    xs: {
      span: 24,
    },
    sm: {
      span: 6,
    },
  },
  wrapperCol: {
    xs: {
      span: 24,
    },
    sm: {
      span: 14,
    },
  },
};
const Register = () => {
  const navigate = useNavigate();
  // 登录逻辑
  const onFinish = (values) => {
    console.log(values);
  };
  return (
    <div className="bg-gray-100 min-h-screen px-4 sm:px-6 md:px-8 lg:px-10">
      <div
        className="flex flex-col items-center justify-center max-w-7xl mx-auto rounded-lg shadow-lg overflow-hidden h-screen bg-cover bg-center"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.3)),
            url('/src/assets/bg2.png')
          `,
        }}
      >
        <div className="w-full max-w-4xl h-[500px] max-h-2xl py-12 px-4 sm:px-6 lg:px-8 bg-white rounded-lg shadow-lg overflow-hidden flex gap-4">
          <img
            className="h-full w-[400px]"
            src="/src/assets/bg2.png"
            alt="backgroundImage"
          />
          <Form
            {...formItemLayout}
            className="max-w-[600px]"
            onFinish={onFinish}
          >
            <Form.Item
              label="账号"
              name="username"
              hasFeedback
              rules={[
                {
                  required: true,
                  message: "请输入账号",
                },
                {
                  pattern: /^[0-9]+$/,
                  message: "账号只能包含数字",
                },
                {
                  min: 6,
                  message: "账号长度不能小于6位",
                },
                {
                  max: 20,
                  message: "账号长度不能超过20位",
                },
              ]}
            >
              <Input placeholder="请输入账号" />
            </Form.Item>

            <Form.Item
              label="登录密码"
              name="password"
              rules={[
                {
                  required: true,
                  message: "请输入密码",
                },
                {
                  pattern:
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                  message: "密码必须包含大小写字母、数字和特殊字符",
                },
                {
                  min: 8,
                  message: "密码长度不能小于8位",
                },
                {
                  max: 20,
                  message: "密码长度不能超过20位",
                },
              ]}
            >
              <Input.Password
                placeholder="请输入密码"
                prefix={<SmileOutlined />}
              />
            </Form.Item>

            <Form.Item
              label="确认密码"
              name="confirmPassword"
              dependencies={["password"]}
              rules={[
                {
                  required: true,
                  message: "请确认密码",
                },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("两次输入的密码不一致"));
                  },
                }),
              ]}
            >
              <Input.Password
                placeholder="请再次输入确认密码"
                prefix={<SmileOutlined />}
              />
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
              name="verificationCode"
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
                <Button variant="solid" type="primary">
                  发送验证码
                </Button>
              </Flex>
            </Form.Item>

            <Form.Item
              label="邀请码"
              hasFeedback
              validateStatus="error"
              rules={[
                {
                  required: true,
                  message: "验证码错误",
                },
              ]}
            >
              <Input.OTP />
            </Form.Item>
            <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
              <Button variant="solid" type="primary" htmlType="submit" block>
                注册账号
              </Button>
            </Form.Item>
            <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
              <span
                className="-mt-6 block text-center text-blue-500 cursor-pointer hover:text-blue-700"
                onClick={() => navigate("/login")}
              >
                已经有账号？去登录
              </span>
            </Form.Item>
          </Form>
        </div>
      </div>
    </div>
  );
};
export default Register;
