import React from "react";
import { Table, message, Button } from "antd";
import Uploading from "@/components/Uploading/index";
import useInfoStore from "../../../stores/modules/infoStore";
import { uploadCourse } from "@/apis/upload";
const CourseInfo = () => {
  const { courseData, setCourseData } = useInfoStore();
  // 更新数据
  const handleUploadSuccess = (data, cols) => {
    const formattedCols = cols.map((col) => ({
      ...col,
      width: 80, // 设置固定列宽
      align: "center", // 居中对齐
      ellipsis: true, // 文本溢出显示省略号
    }));
    setCourseData({
      tableData: data,
      columns: formattedCols,
    });
  };
  //清空数据
  const handleClearData = () => {
    setCourseData({
      tableData: [],
      columns: [],
    });
    message.success("数据已清空");
  };

  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <div className="flex gap-2 mb-4">
        <Uploading
          onUploadSuccess={handleUploadSuccess}
          uploadAPI={uploadCourse}
        />
        <Button
          danger
          onClick={handleClearData}
          style={{ width: "86px", height: "32px" }}
        >
          清空数据
        </Button>
      </div>
      {courseData?.tableData?.length > 0 && (
        <div className="flex-1 overflow-auto">
          <Table
            columns={courseData.columns}
            dataSource={courseData.tableData}
            scroll={{ x: "max-content", y: 400 }}
            bordered
            pagination={{
              position: ["bottomCenter"],
              pageSize: 10,
            }}
          />
        </div>
      )}
    </div>
  );
};
export default CourseInfo;
