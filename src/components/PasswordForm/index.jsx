import React, { useState } from "react";
import { SmileOutlined } from "@ant-design/icons";
import { Form, Input, Button, message, Flex } from "antd";
import { getVerifyCodeAPI } from "../../apis/user.js";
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

const PasswordForm = ({ onFinish, loading = false, form }) => {
  const [countdown, setCountdown] = useState(0);

  const throttleGetCode = throttle(async () => {
    try {
      const email = form.getFieldValue("email");
      if (!email) {
        return message.error("请先输入邮箱地址");
      }
      if (countdown > 0) {
        return;
      }
      const res = await getVerifyCodeAPI({ email });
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
    <Form {...formItemLayout} onFinish={onFinish} form={form}>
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
        rules={[{ required: true, message: "请输入验证码" }]}
      >
        <Flex align="center" gap="small">
          <Input placeholder="请输入验证码" maxLength={6} />
          <Button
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
        <Input.Password placeholder="请输入新密码" prefix={<SmileOutlined />} />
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
        <Input.Password placeholder="请确认密码" prefix={<SmileOutlined />} />
      </Form.Item>

      <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
        <Button loading={loading} type="primary" htmlType="submit" block>
          确认修改
        </Button>
      </Form.Item>
    </Form>
  );
};

export default PasswordForm;
