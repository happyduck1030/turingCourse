import React, { useEffect } from "react";
import { Table, message, Button } from "antd";
import Uploading from "@/components/Uploading/index";
import useInfoStore from "../../../stores/modules/infoStore";
import { uploadCourse } from "@/apis/upload";
import { getAllCourse } from "@/apis/info/course";
import { downloadCourseAPI } from "@/apis/download";
const CourseInfo = () => {
  const { courseData, setCourseData } = useInfoStore();
  // 更新数据
  const handleUploadSuccess = (data) => {
    const { rows } = data;
    if (rows && rows.length > 0) {
      const columns = Object.keys(rows[0]).map((key) => ({
        title: key,
        dataIndex: key,
        key: key,
        width: 80,
        align: "center",
        ellipsis: true,
      }));
      setCourseData({
        tableData: rows,
        columns: columns,
      });
    }
  };
  //清空数据
  const handleClearData = () => {
    setCourseData({
      tableData: [],
      columns: [],
    });
    message.success("数据已清空");
  };
  // 初始化获得数据
  const fetchData = async () => {
    try {
      const taskId = localStorage.getItem("currentTaskId");
      console.log("taskId   ", taskId);
      const res = await getAllCourse({
        taskId: taskId,
        page: 1,
        size: 1000,
      });
      if (res.code === 200 && res.data.rows?.length > 0) {
        const { rows } = res.data;
        const columns = Object.keys(rows[0]).map((key) => ({
          title: key,
          dataIndex: key,
          key: key,
          width: 80,
          align: "center",
          ellipsis: true,
        }));
        setCourseData({
          tableData: rows,
          columns: columns,
        });
      }
      console.log("Initres   ", res);
    } catch (error) {
      message.error("获取数据失败", error);
    }
  };

  // 组件加载时获取数据
  useEffect(() => {
    fetchData();
  }, []);
  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <div className="flex gap-2 mb-4">
        <Uploading
          onUploadSuccess={handleUploadSuccess}
          uploadAPI={uploadCourse}
          getAPI={getAllCourse}
          downloadAPI={downloadCourseAPI}
          buttonText="上传任课信息"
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
