import React, { useState, useEffect } from "react";
import { AutoComplete } from "antd";
import { UserOutlined, NumberOutlined } from "@ant-design/icons";
import { getAllCourse } from "@/apis/info/course";

const TeacherSelector = ({ onTeacherSelect, taskId }) => {
  const [teacherInfo, setTeacherInfo] = useState({ name: "", code: "" });
  const [teacherOptions, setTeacherOptions] = useState([]);

  useEffect(() => {
    // 获取教师数据
    const fetchAllTeachers = async (page = 1, allData = []) => {
      try {
        const res = await getAllCourse({
          page,
          size: 100,
          taskId,
        });

        if (res.code === 200 && res.data?.rows?.length) {
          const combinedData = [...allData, ...res.data.rows];

          if (res.data.rows.length === 100) {
            return fetchAllTeachers(page + 1, combinedData);
          }

          const uniqueTeachers = Array.from(
            new Map(
              combinedData.map((item) => [
                item.teacherCode,
                {
                  teacherCode: item.teacherCode,
                  teacherName: item.teacherName,
                },
              ])
            ).values()
          );
          setTeacherOptions(uniqueTeachers);
        }
      } catch (error) {
        console.error("获取教师数据失败:", error);
      }
    };

    if (taskId) {
      fetchAllTeachers();
    }
  }, [taskId]);

  // 教师搜索处理函数
  const handleTeacherSearch = (value) => {
    const filtered = teacherOptions.filter(
      (teacher) =>
        teacher.teacherName.includes(value) ||
        teacher.teacherCode.includes(value)
    );
    return filtered.map((item) => ({
      value: item.teacherCode,
      label: `${item.teacherName} (${item.teacherCode})`,
      ...item,
    }));
  };

  // 处理教师选择
  const handleTeacherSelect = (value, option) => {
    const newTeacherInfo = {
      name: option.teacherName,
      code: value,
    };
    setTeacherInfo(newTeacherInfo);
    onTeacherSelect(newTeacherInfo);
  };

  return (
    <div className="mt-4 space-y-2">
      <div className="mb-2 text-sm font-medium text-gray-700">
        <UserOutlined className="mr-1 text-blue-500" />
        调课教师姓名
      </div>
      <AutoComplete
        value={teacherInfo.name}
        options={handleTeacherSearch(teacherInfo.name)}
        onSearch={(value) => {
          setTeacherInfo((prev) => ({ ...prev, name: value }));
        }}
        onSelect={handleTeacherSelect}
        style={{ width: "100%", marginBottom: "15px" }}
        placeholder="输入教师姓名搜索"
        notFoundContent="未找到匹配教师"
      />

      <div className="mb-2 text-sm font-medium text-gray-700">
        <NumberOutlined className="mr-1 text-blue-500" />
        调课教师工号
      </div>
      <AutoComplete
        value={teacherInfo.code}
        options={handleTeacherSearch(teacherInfo.code)}
        onSearch={(value) => {
          setTeacherInfo((prev) => ({ ...prev, code: value }));
        }}
        onSelect={handleTeacherSelect}
        style={{ width: "100%", marginBottom: "15px" }}
        placeholder="输入教师工号搜索"
        notFoundContent="未找到匹配教师"
      />
    </div>
  );
};

export default TeacherSelector;