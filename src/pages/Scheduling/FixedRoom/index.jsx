import React, { useEffect } from "react";
import { Table, Button, message } from "antd";
import useScheduleStore from "../../../stores/modules/scheduleStore";
import Uploading from "@/components/Uploading/index";

const FixedRoom = () => {
  const { taskData, setTaskData } = useScheduleStore();

  useEffect(() => {
    console.log("当前taskData:", taskData);
    console.log("tableData:", taskData?.tableData);
    console.log("columns:", taskData?.columns);
  }, [taskData]);
  // 更新数据
  const handleUploadSuccess = (data, cols) => {
    const formattedCols = cols.map((col) => ({
      ...col,
      width: 80, // 设置固定列宽
      align: "center", // 居中对齐
      ellipsis: true, // 文本溢出显示省略号
    }));
    setTaskData({
      tableData: data,
      columns: formattedCols,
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
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <div className="flex gap-2 mb-4">
        {/* <Uploading onUploadSuccess={handleUploadSuccess} />
        <Button
          danger
          onClick={handleClearData}
          style={{ width: "86px", height: "32px" }}
        >
          清空数据
        </Button> */}
      </div>
      {taskData?.tableData?.length > 0 && (
        <div className="flex-1 overflow-auto">
          <Table
            columns={taskData.columns}
            dataSource={taskData.tableData}
            scroll={{ x: "max-content", y: 400 }}
            bordered
            rowKey={(record) =>
              record.id || Math.random().toString(36).substr(2)
            } // 添加 rowKey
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

export default FixedRoom;
