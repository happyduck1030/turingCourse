// 表单组件;
import React, { useState, useEffect } from "react";
import { SmileOutlined } from "@ant-design/icons";
import { Form, Input, Button, Checkbox, message, Select } from "antd";
import { useNavigate } from "react-router-dom";
import useUserStore from "../../stores/modules/userStore";
import { getUserInfoAPI, loginAPI } from "../../apis/user.js";
import { getSchoolList } from "../../apis/info/school.js";
import {
  stuLoginAPI,
  teaLoginAPI,
  getStuInfoAPI,
  getTeaInfoAPI,
} from "../../apis/role.js";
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
  const { setToken, setUserInfo, setRole } = useUserStore();
  const [schoolList, setSchoolList] = useState([]);
  const [form] = Form.useForm();
  useEffect(() => {
    // 记住账号密码
    const rememberedUser = localStorage.getItem("rememberedUser");
    if (rememberedUser) {
      const { account, password, schoolCode } = JSON.parse(rememberedUser);
      form.setFieldsValue({ account, password, schoolCode, remember: true });
    }
    // 获取学校列表
    const fetchSchoolList = async () => {
      try {
        const res = await getSchoolList();
        if (res.code === 200 && res.data) {
          setSchoolList(res.data);
          console.log("学校列表获取成功:", res.data);
        } else {
          console.error("获取学校列表失败:", res.message);
        }
      } catch (error) {
        console.error("获取学校列表出错:", error);
      }
    };
    fetchSchoolList();
  }, [form]);
  // 处理学校选择
  const handleSchoolSelect = (value) => {
    form.setFieldsValue({ schoolCode: value });
  };
  // 角色区分
  const [currentRole, setCurrentRole] = useState("student");
  // 角色配置
  const roleConfig = {
    student: {
      backgroundImage: "/src/assets/stu.png",
      api: stuLoginAPI,
      getInfoAPI: getStuInfoAPI,
    },
    teacher: {
      backgroundImage: "/src/assets/teacher.png",
      api: teaLoginAPI,
      getInfoAPI: getTeaInfoAPI,
    },
    admin: {
      backgroundImage: "/src/assets/manager.png",
      api: loginAPI,
      getInfoAPI: getUserInfoAPI,
    },
  };
  // 登录
  const handleLogin = debounce(async (values) => {
    try {
      const loginFn = roleConfig[currentRole].api;
      message.loading({ content: "登录中...", key: "login" });
      
      const res = await loginFn({ ...values, schoolCode: values.schoolCode || 'TEST001' });
      console.log("登录响应:", res);
      
      if (res.code === 200) {
        setToken(res.data);
        setRole(currentRole);
        message.success({ content: "登录成功", key: "login" });
        
        try {
          const getInfoAPI = roleConfig[currentRole].getInfoAPI;
          const userRes = await getInfoAPI();
          console.log("用户信息:", userRes);
          if (userRes.code === 200) {
            setUserInfo(userRes.data);
          }
        } catch (error) {
          console.log("获取用户信息失败:", error);
        }
        
        // 记住密码
        if (values.remember) {
          localStorage.setItem(
            "rememberedUser",
            JSON.stringify({
              account: values.account,
              password: values.password,
              schoolCode: values.schoolCode || 'TEST001',
            })
          );
        } else {
          localStorage.removeItem("rememberedUser");
        }
        
        navigate("/home");
      } else {
        message.error({ content: res.message || "登录失败", key: "login" });
      }
    } catch (error) {
      console.error("登录错误:", error);
      message.error({ content: "登录失败：" + (error.message || error), key: "login" });
    }
  }, 1000);

  const handleRoleChange = (role) => {
    setCurrentRole(role);
  };
  return (
    <div className="bg-gray-100 min-h-screen">
      <div
        className="w-screen h-screen flex flex-col items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `
            
            url('/src/assets/bg.png')
          `,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="w-full max-w-2xl h-[500px] max-h-2xl py-12 px-4 sm:px-6 lg:px-8 bg-white/5 backdrop-blur-sm rounded-lg shadow-lg overflow-hidden flex gap-4">
          <Form
            {...formItemLayout}
            className="max-w-[1000px] flex-1 flex flex-col justify-center "
            onFinish={handleLogin}
            form={form}
          >
            <div className="flex justify-center mb-6">
              <Button
                type={currentRole === "admin" ? "primary" : "default"}
                className="mr-16"
                onClick={() => handleRoleChange("admin")}
              >
                我是管理员
              </Button>
              <Button
                type={currentRole === "student" ? "primary" : "default"}
                className="mr-4"
                onClick={() => handleRoleChange("student")}
              >
                我是学生
              </Button>
              <Button
                type={currentRole === "teacher" ? "primary" : "default"}
                onClick={() => handleRoleChange("teacher")}
              >
                我是老师
              </Button>
            </div>
            <div
              className="flex flex-col items-center justify-center flex-1 pl-24"
              style={{
                backgroundImage: `url('${roleConfig[currentRole].backgroundImage}')`,
                backgroundSize: "500px",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                opacity: 0.8,
              }}
            >
              <div className="w-[300px] mt-16 ">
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

                {/* {currentRole != "admin" && (
                  <Form.Item label="选择学校" name="schoolCode">
                    <Select
                      placeholder="请选择学校"
                      onChange={handleSchoolSelect}
                      showSearch
                      optionFilterProp="children"
                      filterOption={(input, option) =>
                        (option?.label ?? "")
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                      options={schoolList.map((school) => ({
                        value: school.schoolCode,
                        label: `${school.schoolName} (${school.schoolCode})`,
                      }))}
                    />
                  </Form.Item>
                )} */}

                <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
                  <Form.Item name="remember" valuePropName="checked" noStyle>
                    <Checkbox>记住密码</Checkbox>
                  </Form.Item>
                </Form.Item>

                <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
                  <Button
                    variant="solid"
                    type="primary"
                    htmlType="submit"
                    block
                  >
                    登录
                  </Button>
                </Form.Item>

                <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
                  {currentRole === "admin" && (
                    <span
                      className="-mt-6 block text-center text-blue-500 cursor-pointer hover:text-blue-700"
                      onClick={() => navigate("/register")}
                    >
                      还没有账号？立即注册
                    </span>
                  )}
                </Form.Item>
              </div>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};
export default Login;
