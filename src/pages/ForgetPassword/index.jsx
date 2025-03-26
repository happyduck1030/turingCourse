import React, { useState } from "react";
import { SmileOutlined } from "@ant-design/icons";
import { Form, Input, Button, message, Flex } from "antd";
import { useNavigate } from "react-router-dom";
import { getVerifyCodeAPI, updatePasswordAPI } from "../../apis/user.js";
import { throttle } from "lodash";

const formItemLayout = {
  labelCol: {
    xs: { span: 24 },
    sm: { span: 6 },
  },
  wrapperCol: {
    xs: { span: 24 },
    sm: { span: 14 },
  },
};

const ForgetPassword = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [form] = Form.useForm();
  // 节流获取验证码
  const throttleGetCode = throttle(async () => {
    try {
      const email = form.getFieldValue("email");
      if (!email) {
        return message.error("请先输入邮箱地址");
      }
      if (countdown > 0) {
        return;
      }
      const res = await getVerifyCodeAPI({ email: email });
      console.log(res);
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
    } catch (error) {
      message.error("验证码发送失败" + error);
    }
  });

  // 提交表单
  const onFinish = async (values) => {
    try {
      const res = await updatePasswordAPI({
        email: values.email,
        verifyCode: values.verifyCode,
        newPassword: values.password,
      });
      console.log(res);
      if (res.code === 200) {
        message.success("密码修改成功");
        navigate("/login");
      }
    } catch (error) {
      message.error("密码修改失败" + error);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen px-4 sm:px-6 md:px-8 lg:px-10">
      <div
        className="flex flex-col items-center justify-center max-w-7xl mx-auto rounded-lg shadow-lg overflow-hidden h-screen bg-cover bg-center"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.3)),
            url('/src/assets/bg1.png')
          `,
        }}
      >
        <div className="w-full max-w-4xl h-[500px] max-h-2xl py-12 px-4 sm:px-6 lg:px-8 bg-white rounded-lg shadow-lg overflow-hidden flex gap-4">
          <img
            className="h-full w-[400px]"
            src="/src/assets/bg1.png"
            alt="backgroundImage"
          />
          <Form
            {...formItemLayout}
            className="max-w-[600px] flex-1 flex flex-col justify-center pt-20"
            onFinish={onFinish}
            form={form}
          >
            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { required: true, message: "请输入邮箱" },
                { type: "email", message: "请输入有效的邮箱地址" },
              ]}
            >
              <Input placeholder="请输入邮箱" />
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

            <Form.Item
              name="password"
              label="新密码"
              rules={[
                { required: true, message: "请输入新密码" },
                { min: 6, message: "密码长度不能小于6位" },
                { max: 20, message: "密码长度不能超过20位" },
              ]}
            >
              <Input.Password
                placeholder="请输入新密码"
                prefix={<SmileOutlined />}
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label="确认密码"
              dependencies={["password"]}
              rules={[
                { required: true, message: "请确认密码" },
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
                placeholder="请确认密码"
                prefix={<SmileOutlined />}
              />
            </Form.Item>

            <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
              <Button loading={loading} type="primary" htmlType="submit" block>
                重置密码
              </Button>
            </Form.Item>

            <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
              <span
                className="block text-center text-blue-500 cursor-pointer hover:text-blue-700"
                onClick={() => navigate("/login")}
              >
                返回登录
              </span>
            </Form.Item>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default ForgetPassword;
