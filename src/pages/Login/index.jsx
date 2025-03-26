// 表单组件;
import React from "react";
import { SmileOutlined } from "@ant-design/icons";
import { Form, Input, Button, Checkbox, message, Flex } from "antd";
import { useNavigate } from "react-router-dom";
import useUserStore from "../../stores/modules/userStore";
import { getUserInfoAPI, loginAPI } from "../../apis/user.js";
import { debounce } from "lodash";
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

  // 提交表单登录
  const debounceLogin = debounce(async (values) => {
    try {
      const res = await loginAPI(values);
      console.log(res);
      if (res.code === 200) {
        setToken(res.data);
        try {
          const userRes = await getUserInfoAPI();
          setUserInfo(userRes.data);
          console.log(userRes);
          message.success("登陆成功");
          navigate("/home");
        } catch {
          message.error("获取用户信息失败");
        }
      } else {
        message.error(res.message || "登录失败");
      }

      if (values.remember) {
        localStorage.setItem(
          "rememberedUser",
          JSON.stringify({
            account: values.account,
            password: values.password,
          })
        );
      } else {
        localStorage.removeItem("rememberedUser");
      }
    } catch (error) {
      message.error("登录失败" + error + "请重试");
    }
  }, 1000);

  // 记住账号密码
  const [form] = Form.useForm();
  React.useEffect(() => {
    const rememberedUser = localStorage.getItem("rememberedUser");
    if (rememberedUser) {
      const { account, password } = JSON.parse(rememberedUser);
      form.setFieldsValue({ account, password, remember: true });
    }
  }, [form]);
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
            className="max-w-[600px] flex-1 flex flex-col justify-center mt-20"
            onFinish={debounceLogin}
            form={form}
          >
            <div className="flex flex-col justify-center flex-1 pt-10">
              <Form.Item
                name="account"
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
                    min: 2,
                    message: "账号长度不能小于2位",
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
                <Flex justify="space-between" align="center">
                  <Form.Item name="remember" valuePropName="checked" noStyle>
                    <Checkbox>记住密码</Checkbox>
                  </Form.Item>
                  <span
                    className="text-blue-500 cursor-pointer hover:text-blue-700"
                    onClick={() => navigate("/forgetPassword")}
                  >
                    忘记密码？
                  </span>
                </Flex>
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
