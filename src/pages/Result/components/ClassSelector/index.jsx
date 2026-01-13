import React, { useState, useRef } from "react";
import { AutoComplete } from "antd";
import { UserOutlined, NumberOutlined } from "@ant-design/icons";
import { getClassByCondition, getClassById } from "@/apis/info/class";

const ClassSelector = ({ onClassSelect, taskId }) => {
  const [classInfo, setClassInfo] = useState({ name: "", code: "" });
  const [classOptions, setClassOptions] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const nameSearchTimerRef = useRef(null);
  const codeSearchTimerRef = useRef(null);

  // 处理班级名称搜索
  const handleClassNameSearch = async (value) => {
    if (!value || value.length < 2) {
      setClassOptions([]);
      return;
    }
    setSearchLoading(true);
    try {
      const params = {
        taskId,
        page: 1,
        size: 10,
        className: value,
      };
      console.log("班级查询参数 ",params)
      const res = await getClassByCondition(params);
      console.log("班级查询结果 ",res)
      if (res.code === 200 && res.data) {
        const options = res.data.rows.map((item) => ({
          value: item.className,
          label: `${item.className} (${item.classNumber})`,
          className: item.className,
          classId: item.id,
          classCode: item.classCode,
        }));
        
        setClassOptions(options);
      }
      console.log("班级信息:", res);
    } catch (error) {
      console.error("查询班级出错:", error);
    } finally {
      setSearchLoading(false);
    }
  };

  // 处理班级编号搜索
  const handleClassCodeSearch = async (value) => {
    if (!value || value.length < 2) {
      setClassOptions([]);
      return;
    }
    setSearchLoading(true);
    try {
      const res = await getClassById(value);
      if (res.code === 200 && res.data) {
        const options = res.data.rows.map((item) => ({
          value: item.id.toString(),
          label: `${item.className} (${item.id})`,
          className: item.className,
        }));
        setClassOptions(options);
      }
    } catch (error) {
      console.error("查询班级出错:", error);
    } finally {
      setSearchLoading(false);
    }
  };

  // 处理班级名称选择
  const handleClassNameSelect = (value, option) => {
    console.log("班级名称选择:", value, option);
    const newClassInfo = {
      name: value,
      code: option.classCode,
    };
    console.log("班级信息1234:", newClassInfo);
    setClassInfo(newClassInfo);
    onClassSelect(newClassInfo);
  };

  // 处理班级编号选择
  const handleClassIdSelect = (value, option) => {
    const newClassInfo = {
      code: option.classId,
      name: value,
    };
    console
    setClassInfo(newClassInfo);
    onClassSelect(newClassInfo);
  };

  // 班级名称输入防抖
  const handleNameInputChange = (value) => {
    setClassInfo({ ...classInfo, name: value });

    if (nameSearchTimerRef.current) {
      clearTimeout(nameSearchTimerRef.current);
    }

    nameSearchTimerRef.current = setTimeout(() => {
      handleClassNameSearch(value);
    }, 500);
  };

  // 班级编号输入防抖
  const handleCodeInputChange = (value) => {
    setClassInfo({ ...classInfo, code: value });

    if (codeSearchTimerRef.current) {
      clearTimeout(codeSearchTimerRef.current);
    }

    codeSearchTimerRef.current = setTimeout(() => {
      handleClassCodeSearch(value);
    }, 500);
  };

  return (
    <div className="mt-4 space-y-2">
      <div className="mb-2 text-sm font-medium text-gray-700">
        <UserOutlined className="mr-1 text-blue-500" />
        调课班级名称
      </div>
      <AutoComplete
        value={classInfo.name}
        options={classOptions}
        onChange={handleNameInputChange}
        onSelect={handleClassNameSelect}
        style={{ width: "100%", marginBottom: "15px" }}
        placeholder="输入班级名称搜索"
        loading={searchLoading}
        notFoundContent={searchLoading ? "搜索中..." : "未找到匹配班级"}
      />
      <div className="mb-2 text-sm font-medium text-gray-700">
        <NumberOutlined className="mr-1 text-blue-500" />
        调课班级编号
      </div>
      <AutoComplete
        value={classInfo.code}
        options={classOptions}
        onSearch={handleCodeInputChange}
        onSelect={handleClassIdSelect}
        style={{ width: "100%", marginBottom: "15px" }}
        placeholder="输入班级编号搜索"
        loading={searchLoading}
        notFoundContent={searchLoading ? "搜索中..." : "未找到匹配班级"}
      />
    </div>
  );
};

export default ClassSelector;
