import React, { useState, useMemo, useEffect } from "react";
import { Input, Button, List, Tooltip, message, Select } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";
import Uploading from "@/components/Uploading";
import useScheduleStore from "@/stores/modules/scheduleStore";
const FixedClass = () => {
  const schduleStore = useScheduleStore();
  const { taskData, setTaskData } = schduleStore;
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [mergedClasses, setMergedClasses] = useState([]);

  //数据
  // const courseList = taskData?.tableData.map((item) => item["课程名称"]);

  // const classList = taskData?.tableData.map((item) => item["教学班组成"]);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedCampus, setSelectedCampus] = useState("");

  const departmentOptions = useMemo(() => {
    const departments = new Set(
      (taskData?.tableData || []).map((item) => item["开课院系"])
    );
    return Array.from(departments).map((dept) => ({
      value: dept,
      label: dept,
    }));
  }, [taskData]);

  const campusOptions = useMemo(() => {
    const campuses = new Set(
      (taskData?.tableData || []).map((item) => item["开课校区"])
    );
    return Array.from(campuses).map((campus) => ({
      value: campus,
      label: campus,
    }));
  }, [taskData]);

  // 当学院选择改变时，重置校区选择
  const handleDepartmentChange = (value) => {
    setSelectedDepartment(value);
    setSelectedCampus("");
  };

  // 添加数据加载后的初始化
  useEffect(() => {
    if (taskData?.tableData?.length > 0) {
      const firstItem = taskData.tableData[0];
      setSelectedDepartment(firstItem["开课院系"]);
      setSelectedCampus(firstItem["开课校区"]);
    }
  }, [taskData]);
  // 数据源
  const courseList = useMemo(() => {
    if (!taskData?.tableData) return [];
    const filteredData = taskData.tableData.filter(
      (item) =>
        item["开课院系"] === selectedDepartment &&
        item["开课校区"] === selectedCampus
    );

    const uniqueCourses = new Set(filteredData.map((item) => item["课程名称"]));

    return Array.from(uniqueCourses);
  }, [selectedDepartment, selectedCampus, taskData]);

  // 修改 classList 的获取方式，根据选中的课程筛选对应的班级
  const classList = useMemo(() => {
    if (!selectedCourse || !taskData?.tableData) return [];
    return taskData.tableData
      .filter(
        (item) =>
          item["课程名称"] === selectedCourse &&
          item["开课院系"] === selectedDepartment &&
          item["开课校区"] === selectedCampus
      )
      .map((item) => item["教学班组成"]);
  }, [selectedCourse, selectedDepartment, selectedCampus, taskData]);

  // 渲染合并后的课程信息
  const renderMergedItem = (item) => (
    <List.Item>
      <div>
        <div className="font-bold">{item.course}</div>
        <div className="text-sm text-gray-500">
          合并班级：{item.classes.join("、")}
        </div>
      </div>
    </List.Item>
  );
  // 修改第二步选择班级的List组件
  <div className="w-1/4">
    <div className="border rounded h-[350px] flex flex-col">
      <div className="p-3 border-b bg-gray-50">第二步：选择班级</div>
      <List
        size="large"
        dataSource={classList}
        className="flex-1 overflow-y-auto"
        renderItem={(item) => (
          <List.Item
            className={`cursor-pointer hover:bg-blue-50 ${
              selectedClasses.includes(item) ? "bg-blue-100" : ""
            }`}
            onClick={() => {
              if (selectedClasses.includes(item)) {
                setSelectedClasses(selectedClasses.filter((i) => i !== item));
              } else {
                setSelectedClasses([...selectedClasses, item]);
              }
            }}
          >
            {item}
          </List.Item>
        )}
      />
    </div>
  </div>;

  {
    /* 修改已存在合班课的List组件 */
  }
  <div className="w-1/4">
    <div className="border rounded h-[350px] flex flex-col">
      <div className="p-3 border-b bg-gray-50">已存在合班课</div>
      <List
        size="small"
        dataSource={mergedClasses}
        className="flex-1 overflow-y-auto"
        renderItem={renderMergedItem}
      />
    </div>
  </div>;
  // 合班逻辑
  const handleMerge = () => {
    if (selectedCourse && selectedClasses.length > 0) {
      setMergedClasses([
        ...mergedClasses,
        {
          course: selectedCourse,
          classes: selectedClasses,
        },
      ]);
      setSelectedClasses([]);
    }
  };
  // 拆分逻辑
  const handleSplit = () => {};
  // 上传信息表格
  const handleUploadSuccess = (data, cols) => {
    const fomattedCols = cols.map((col) => ({
      ...col,
      width: 80,
      align: "center",
      ellipsis: true,
    }));
    setTaskData({
      tableData: data,
      columns: fomattedCols,
    });
  };
  //清空数据
  const handleClearData = () => {
    setTaskData({
      tableData: [],
      columns: [],
    });
    message.success("数据已清空");
  };
  return (
    <div className="bg-white p-6 rounded-lg">
      <div className="flex items-center mb-4">
        <h2 className="text-lg mb-0 mr-2">设置合班课程</h2>
        <Tooltip title="同一课程，不同班级，同时上课">
          <QuestionCircleOutlined />
        </Tooltip>
        <div className="w-1/4 flex items-center gap-4 ">
          <Input.Search placeholder="请输入课程名称" className="mx-4" />
        </div>
        <Uploading onUploadSuccess={handleUploadSuccess} />
        <Button
          danger
          onClick={handleClearData}
          style={{ width: "86px", height: "32px", marginLeft: "20px" }}
        >
          清空数据
        </Button>
      </div>
      <div className="flex gap-4">
        <div className="flex-1">
          <Select
            value={selectedDepartment}
            onChange={handleDepartmentChange}
            style={{ width: 150 }}
            options={departmentOptions}
            placeholder="院系筛选"
            allowClear
          />
          <Select
            value={selectedCampus}
            onChange={setSelectedCampus}
            style={{ width: 150 }}
            options={campusOptions}
            placeholder="校区筛选"
            disabled={!selectedDepartment}
            allowClear
          />
        </div>
        <div className="w-1/4">
          <div className="border rounded h-[350px] flex flex-col">
            <div className="p-3 border-b bg-gray-50">第一步：选择课程</div>
            <List
              size="small"
              dataSource={courseList}
              className="flex-1 overflow-y-auto"
              renderItem={(item) => (
                <List.Item
                  className={`cursor-pointer hover:bg-blue-50 ${
                    selectedCourse === item ? "bg-blue-100" : ""
                  }`}
                  onClick={() => setSelectedCourse(item)}
                >
                  {item}
                </List.Item>
              )}
            />
          </div>
        </div>

        <div className="w-1/4">
          <div className="border rounded h-[350px] flex flex-col">
            <div className="p-3 border-b bg-gray-50">第二步：选择班级</div>
            <List
              size="large"
              dataSource={classList}
              className="flex-1 overflow-y-auto"
              renderItem={(item) => <List.Item>{item}</List.Item>}
            />
          </div>
        </div>
        <div className="flex flex-col justify-center gap-2 mt-4">
          <Button type="primary" onClick={handleMerge}>
            合班&gt;
          </Button>
          <Button onClick={handleSplit}>&lt;拆分</Button>
        </div>
        <div className="w-1/4">
          <div className="border rounded h-[350px] flex flex-col">
            <div className="p-3 border-b bg-gray-50">已存在合班课</div>
            <List
              size="small"
              dataSource={mergedClasses}
              className="flex-1 overflow-y-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FixedClass;
