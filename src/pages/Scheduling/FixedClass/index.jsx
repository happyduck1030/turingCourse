import React, { useState } from "react";
import { Input, Button, List, Tooltip } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";
import Uploading from "@/components/Uploading";

const FixedClass = () => {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [mergedClasses, setMergedClasses] = useState([]);

  // 示例数据
  const courseList = [];

  const classList = [];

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

  const handleSplit = () => {
    // 实现拆分逻辑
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
        <Uploading />
      </div>
      <div className="flex gap-4">
        <div className="w-1/4">
          <div className="border rounded">
            <div className="p-3 border-b bg-gray-50">第一步：选择课程</div>
            <List
              size="small"
              dataSource={courseList}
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
        <div className="flex flex-col justify-center gap-2 mt-4">
          <Button type="primary" onClick={handleMerge}>
            合班&gt;
          </Button>
          <Button onClick={handleSplit}>&lt;拆分</Button>
        </div>
        <div className="w-1/4">
          <div className="border rounded">
            <div className="p-3 border-b bg-gray-50">第二步：选择班级</div>
            <List
              size="small"
              dataSource={classList}
              renderItem={(item) => (
                <List.Item
                  className={`cursor-pointer hover:bg-blue-50 ${
                    selectedClasses.includes(item.id) ? "bg-blue-100" : ""
                  }`}
                  onClick={() => {
                    if (selectedClasses.includes(item.id)) {
                      setSelectedClasses(
                        selectedClasses.filter((id) => id !== item.id)
                      );
                    } else {
                      setSelectedClasses([...selectedClasses, item.id]);
                    }
                  }}
                >
                  {item.name}
                </List.Item>
              )}
            />
          </div>
        </div>

        <div className="w-1/4">
          <div className="border rounded">
            <div className="p-3 border-b bg-gray-50">已存在合班课</div>
            <List size="small" dataSource={mergedClasses} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FixedClass;
