import React, { useState, useMemo, useEffect } from "react";
import { Select, Checkbox, Button } from "antd";
import { useNavigate } from "react-router-dom";
import useInfoStore from "../../../stores/modules/infoStore";
import FilterList from "../components/FilterList/index";

const TimeConstrant = () => {
  const navigate = useNavigate();
  const { classData, courseData } = useInfoStore();
  const [selectedObject, setSelectedObject] = useState("班级不排课时间");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedMajor, setSelectedMajor] = useState("");
  const [selectedCampus, setSelectedCampus] = useState("");
  const [checkedList, setCheckedList] = useState([]);

  // 筛选条件
  const objectOptions = [
    { value: "班级不排课时间", label: "班级不排课时间" },
    { value: "教师不排课时间", label: "教师不排课时间" },
  ];
  const departmentOptions = useMemo(() => {
    const departments = new Set(
      (classData?.tableData || []).map((item) => item["所属院系"])
    );
    return Array.from(departments).map((dept) => ({
      value: dept,
      label: dept,
    }));
  }, [classData]);

  const majorOptions = useMemo(() => {
    const majors = new Set(
      (classData?.tableData || [])
        .filter((item) => item["所属院系"] === selectedDepartment)
        .map((item) => item["专业"])
    );
    return Array.from(majors).map((major) => ({
      value: major,
      label: major,
    }));
  }, [classData, selectedDepartment]);

  const campusOptions = useMemo(() => {
    const campuses = new Set(
      (classData?.tableData || []).map((item) => item["校区"])
    );
    return Array.from(campuses).map((campus) => ({
      value: campus,
      label: campus,
    }));
  }, [classData]);

  // 当学院选择改变时，重置专业和校区选择
  const handleDepartmentChange = (value) => {
    setSelectedDepartment(value);
    setSelectedMajor("");
    setSelectedCampus("");
  };

  // 当专业选择改变时，重置校区选择
  const handleMajorChange = (value) => {
    setSelectedMajor(value);
    setSelectedCampus("");
  };
  // 添加数据加载后的初始化
  useEffect(() => {
    if (classData?.tableData?.length > 0) {
      const firstItem = classData.tableData[0];
      setSelectedDepartment(firstItem["所属院系"]);
      setSelectedMajor(firstItem["专业"]);
      setSelectedCampus(firstItem["校区"]);
    }
  }, [classData]);
  // 数据源
  const filteredData = useMemo(() => {
    const sourceData =
      selectedObject === "班级不排课时间"
        ? classData?.tableData || []
        : courseData?.tableData || [];
    // 添加打印语句
    console.log("筛选前的数据:", sourceData);
    return sourceData.filter(
      (item) =>
        item["所属院系"] === selectedDepartment &&
        item["专业"] === selectedMajor &&
        item["校区"] === selectedCampus
    );
  }, [
    selectedObject,
    selectedDepartment,
    selectedMajor,
    selectedCampus,
    classData,
    courseData,
  ]);
  // 处理全选
  const handleCheckAll = (e) => {
    setCheckedList(
      e.target.checked ? filteredData.map((item) => item["班级编号"]) : []
    );
  };

  // 处理单个选择
  const handleCheckItem = (id, checked) => {
    setCheckedList((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };
  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <div className="flex gap-4 mb-4">
        {/* 左侧选择区域 */}
        <div className="w-[150px] border rounded-lg">
          <Select
            value={selectedObject}
            onChange={setSelectedObject}
            style={{ width: 150 }}
            options={objectOptions}
          />
          <FilterList
            data={filteredData}
            checkedList={checkedList}
            onCheckAll={handleCheckAll}
            onCheckItem={handleCheckItem}
          />
        </div>

        {/* 右侧表格区域 */}
        <div className="flex-1">
          <Select
            value={selectedDepartment}
            onChange={handleDepartmentChange}
            style={{ width: 150 }}
            options={departmentOptions}
            placeholder="请选择院系"
            allowClear
          />
          <Select
            value={selectedMajor}
            onChange={handleMajorChange}
            style={{ width: 150 }}
            options={majorOptions}
            placeholder="请选择专业"
            disabled={!selectedDepartment}
            allowClear
          />
          <Select
            value={selectedCampus}
            onChange={setSelectedCampus}
            style={{ width: 150 }}
            options={campusOptions}
            placeholder="请选择校区"
            disabled={!selectedMajor}
            allowClear
          />
          <Button type="link" onClick={() => navigate("/rules")}>
            规则列表
          </Button>
          <Button>导入规则</Button>
          <div className="grid grid-cols-8 gap-px bg-gray-200 border">
            <div className="bg-white p-2 text-center font-bold"></div>
            {["一", "二", "三", "四", "五", "六", "七"].map((day) => (
              <div key={day} className="bg-white p-2 text-center font-bold">
                {day}
              </div>
            ))}
            {[...Array(8)].map((_, rowIndex) => (
              <React.Fragment key={rowIndex}>
                <div className="bg-white p-2 text-center">{rowIndex + 1}</div>
                {[...Array(7)].map((_, colIndex) => (
                  <div key={colIndex} className="bg-white p-2 text-center">
                    <Checkbox />
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeConstrant;
