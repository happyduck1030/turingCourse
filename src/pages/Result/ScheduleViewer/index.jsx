import React, { useState } from "react";
import { Table, Select, Button, Space } from "antd";
import * as XLSX from "xlsx";

const ScheduleViewer = () => {
  const [viewType, setViewType] = useState("class"); // 查看维度：班级/教师/教室
  const [scheduleData, setScheduleData] = useState([]); // 课表数据

  // 导出课表
  const exportSchedule = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(scheduleData);
    XLSX.utils.book_append_sheet(wb, ws, "课表");
    XLSX.writeFile(wb, "课表.xlsx");
  };

  return (
    <div className="p-4">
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
        <Button type="primary" onClick={exportSchedule}>
          导出课表
        </Button>
      </Space>

      <Table
        // TODO: 配置课表展示列
        bordered
        pagination={false}
      />
    </div>
  );
};

export default ScheduleViewer;
