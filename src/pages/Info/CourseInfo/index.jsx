import React, { useState } from "react";
import { Table } from "antd";
import Uploading from "../components/Uploading/index";
const CourseInfo = () => {
  const [tableData, setTableData] = useState([]);
  const [columns, setColumns] = useState([]);
  const handleUploadSuccess = (data, cols) => {
    const formattedCols = cols.map((col) => ({
      ...col,
      width: 80, // 设置固定列宽
      align: "center", // 居中对齐
      ellipsis: true, // 文本溢出显示省略号
    }));
    setTableData(data);
    setColumns(formattedCols);
  };
  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <Uploading onUploadSuccess={handleUploadSuccess} />
      {tableData.length > 0 && (
        <div className="flex-1 overflow-auto">
          <Table
            columns={columns}
            dataSource={tableData}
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
