// 表单组件;
import React from "react";
import { SmileOutlined } from "@ant-design/icons";
import { Form, Input, Button } from "antd";
import { useNavigate } from "react-router-dom";
import useUserStore from "../../stores/modules/userStore";
import { loginAPI } from "../../apis/user.js";
import { message } from "antd";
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
const Login = () => {
  const navigate = useNavigate();
  const { setToken, setUserInfo } = useUserStore();
  const onFinish = async (values) => {
    try {
      // const res = await loginAPI(values);
      // if (res.code === 200) {
      //   setToken(res.data.token);
      //   setUserInfo(res.data.userInfo);
      //   message.success("登陆成功");
      //   navigate("/");
      // } else {
      //   message.error(res.message || "登录失败");
      // }
      navigate("/info/classInfo");
    } catch (error) {
      message.error("登录失败" + error + "请重试");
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
            className="max-w-[600px] flex flex-col justify-center flex-1"
            onFinish={onFinish}
          >
            <div>
              <Form.Item
                name="username"
                label="账号"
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
                <Input placeholder="请输入账号" id="error" />
              </Form.Item>

              <Form.Item
                label="登录密码"
                hasFeedback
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
                    min: 6,
                    message: "密码长度不能小于6位",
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

              <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
                <Button variant="solid" type="primary" htmlType="submit" block>
                  登录
                </Button>
              </Form.Item>
              <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
                <span
                  className="-mt-6 block text-center text-blue-500 cursor-pointer hover:text-blue-700"
                  onClick={() => navigate("/register")}
                >
                  还没有账号？立即注册
                </span>
              </Form.Item>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};
export default Login;
