import React, { useState, useEffect } from "react";
import { Select, Button, Space } from "antd";
import * as XLSX from "xlsx";
import styled from "styled-components";

const ScheduleGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 1px;
  background-color: #f0f0f0;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  overflow: hidden;
`;
const Cell = styled.div`
  background: white;
  padding: 4px;
  min-height: ${(props) => (props.isHeader ? "auto" : "80px")};
  text-align: center;
  font-weight: ${(props) => (props.isHeader ? "bold" : "normal")};
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
`;

const CourseInfo = styled.div`
  background: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 4px;
  padding: 6px;
  margin: 2px 0;
  font-size: 13px;
`;

const ScheduleViewer = () => {
  const [viewType, setViewType] = useState("class");
  const [currentWeek, setCurrentWeek] = useState(1);
  const [scheduleData, setScheduleData] = useState([]);
  const [taskId, setTaskId] = useState(1); // 假设taskId为1

  // useEffect(() => {
  //   fetchScheduleData();
  // }, [currentWeek]);

  // const fetchScheduleData = async () => {
  //   try {
  //     const response = await fetch("https://turingteam.xyz:18080/course-table/class", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         taskId,
  //         className: "测试班级",
  //         classCode: "TEST001",
  //         week: currentWeek
  //       })
  //     });
  //     const result = await response.json();
  //     if (result.code === 200) {
  //       setScheduleData(result.data);
  //     }
  //   } catch (error) {
  //     console.error("获取课表失败", error);
  //   }
  // };

  const columns = [
    { title: "节次/星期", dataIndex: "period", key: "period" },
    { title: "周一", dataIndex: "monday", key: "monday" },
    { title: "周二", dataIndex: "tuesday", key: "tuesday" },
    { title: "周三", dataIndex: "wednesday", key: "wednesday" },
    { title: "周四", dataIndex: "thursday", key: "thursday" },
    { title: "周五", dataIndex: "friday", key: "friday" },
  ];

  const transformDataToTable = () => {
    const periods = Array.from({ length: 5 }, (_, i) => i + 1);
    return periods.map((period) => {
      const row = { period: `第${period}节` };
      ["monday", "tuesday", "wednesday", "thursday", "friday"].forEach(
        (day, index) => {
          const course = scheduleData.find((c) => c.classPeriod === period);
          row[day] = course
            ? `${course.courseName}\n${course.teacherName}`
            : "";
        }
      );
      return row;
    });
  };

  const exportSchedule = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(transformDataToTable());
    XLSX.utils.book_append_sheet(wb, ws, "课表");
    XLSX.writeFile(wb, `第${currentWeek}周课表.xlsx`);
  };

  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4">
      <Space className="mb-4">
        <Select
          value={viewType}
          onChange={setViewType}
          options={[
            { value: "class", label: "班级课表" },
            { value: "teacher", label: "教师课表" },
            { value: "room", label: "教室课表" },
          ]}
        />
        <Select
          value={currentWeek}
          onChange={setCurrentWeek}
          options={Array.from({ length: 20 }, (_, i) => ({
            value: i + 1,
            label: `第${i + 1}周`,
          }))}
        />
        <Button type="primary" onClick={exportSchedule}>
          导出课表
        </Button>
      </Space>

      <ScheduleGrid>
        <Cell isHeader></Cell>
        {["周一", "周二", "周三", "周四", "周五"].map((day) => (
          <Cell key={day} isHeader>
            {day}
          </Cell>
        ))}

        {Array.from({ length: 5 }, (_, i) => i + 1).map((period) => (
          <React.Fragment key={period}>
            <Cell>{`第${period}节`}</Cell>
            {["monday", "tuesday", "wednesday", "thursday", "friday"].map(
              (day) => (
                <Cell key={day}>
                  {scheduleData
                    .filter((course) => course.classPeriod === period)
                    .map((course) => (
                      <CourseInfo key={course.id}>
                        <div>{course.courseName}</div>
                        <div style={{ fontSize: "12px", color: "#666" }}>
                          {course.teacherName}
                        </div>
                      </CourseInfo>
                    ))}
                </Cell>
              )
            )}
          </React.Fragment>
        ))}
      </ScheduleGrid>
    </div>
  );
};

export default ScheduleViewer;
