import React, { useState, useMemo, useEffect } from "react";
import { Select, Checkbox, Button, Card, message, Modal } from "antd";
import useInfoStore from "../../../stores/modules/infoStore";

const ScheduleViewer = () => {
  const { classData, courseData } = useInfoStore();
  const [selectedObject, setSelectedObject] = useState("班级课表");
  const [selectedCampus, setSelectedCampus] = useState("");

  // 筛选条件
  const objectOptions = [
    { value: "班级课表", label: "班级课表" },
    { value: "教师课表", label: "教师课表" },
  ];

  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <div className="flex gap-4">
        {/* 左侧筛选区域 */}
        <Card className="w-[200px]" title="查看具体课表">
          <Select
            value={selectedObject}
            onChange={setSelectedObject}
            style={{ width: "100%" }}
            options={objectOptions}
          />
          <div className="mt-4"></div>
        </Card>

        {/* 右侧课表区域 */}
        <div className="flex-1">
          <Card
            title="课程时间表"
            extra={<Button type="primary">下载所有课表</Button>}
          >
            <div className="grid grid-cols-8 gap-px bg-gray-200 border">
              <div className="bg-white p-2 text-center font-bold">节次</div>
              {["一", "二", "三", "四", "五", "六", "日"].map((day) => (
                <div key={day} className="bg-white p-2 text-center font-bold">
                  周{day}
                </div>
              ))}
              {[...Array(8)].map((_, rowIndex) => (
                <React.Fragment key={rowIndex}>
                  <div className="bg-white p-2 text-center">{rowIndex + 1}</div>
                  {[...Array(7)].map((_, colIndex) => {
                    return (
                      <div
                        key={colIndex}
                        className={`bg-white p-2 text-center cursor-pointer hover:bg-gray-100`}
                      >
                        <Checkbox />
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ScheduleViewer;
