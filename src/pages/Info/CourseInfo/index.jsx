import React, { useEffect, useState } from "react";
import {
  Table,
  message,
  Button,
  Modal,
  Space,
  Form,
  Input,
  Row,
  Col,
} from "antd";
import Uploading from "@/components/Uploading/index";
import useInfoStore from "../../../stores/modules/infoStore";
import { uploadCourse } from "@/apis/upload";
import { getAllCourse } from "@/apis/info/course";
import { downloadCourseAPI } from "@/apis/download";
import { deleteCourse } from "../../../apis/info/delete";

// 字段名到中文标题的映射
const fieldNameMap = {
  _id: "ID",
  taskId: "任务ID",
  courseCode: "课程编号",
  courseName: "课程名称",
  teacherCode: "教师工号",
  teacherName: "教师名称",
  courseStyle: "课程类型",
  courseType: "课程性质",
  courseCampus: "开课校区",
  courseFaculty: "开课院系",
  totalStudyHour: "总学时",
  studyWeek: "开课周次",
  studyWeekHour: "周学时",
  continueTimes: "连排节次",
  classroomType: "指定教室类型",
  classroomCode: "指定教室",
  classComposition: "教学班组成",
  __v: "版本",
};

const CourseInfo = () => {
  const { courseData, setCourseData } = useInfoStore();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();
  // 生成列配置
  const generateColumns = (rows) => {
    if (!rows || rows.length === 0) return [];
    
    return Object.keys(rows[0])
      .filter((key) => key !== "__v") // 过滤掉不需要显示的字段
      .map((key) => {
        const column = {
          title: fieldNameMap[key] || key,
          dataIndex: key,
          key: key,
          width: 120,
          align: "center",
          ellipsis: true,
        };
        
        // 课程类型字段特殊处理
        if (key === "courseStyle") {
          column.render = (value) => {
            const styleMap = { 0: "理论", 1: "实验", 2: "上机" };
            return styleMap[value] || value;
          };
        }
        
        // 教学班组成字段特殊处理（数组转字符串）
        if (key === "classComposition" && Array.isArray(rows[0]?.[key])) {
          column.render = (value) => {
            return Array.isArray(value) ? value.join(", ") : value;
          };
        }
        
        return column;
      });
  };

  // 更新数据
  const handleUploadSuccess = (data) => {
    const { rows } = data;
    if (rows && rows.length > 0) {
      const columns = generateColumns(rows);
      setCourseData({
        tableData: rows,
        columns: columns,
      });
    }
  };
  //清空数据
  const handleClearData = async () => {
    const taskId = localStorage.getItem("currentTaskId");
    try {
      const res = await deleteCourse(taskId);
      console.log("清空res   ", res);
      if (res.code === 200) {
        setCourseData({
          tableData: [],
          columns: [],
        });
        message.success("数据已清空");
      }
    } catch (error) {
      message.error("删除失败", error);
    }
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
        const columns = generateColumns(rows);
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
  //列表操作
  const handleEdit = (record) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields();
      console.log("编辑的值：", values);
      setIsModalVisible(false);
      message.success("编辑成功");
      fetchData();
    } catch (error) {
      message.error("编辑失败  " + error);
    }
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: "确认删除",
      content: "确定要删除这条记录吗？",
      okText: "确认",
      cancelText: "取消",
      onOk: async () => {
        try {
          console.log("删除的记录：", record);
          message.success("删除成功");
          fetchData();
        } catch {
          message.error("删除失败");
        }
      },
    });
  };

  const operationColumns = [
    {
      title: "操作",
      key: "operation",
      width: 200,
      align: "center",
      render: (_, record) => (
        <Space size="middle">
          <Button type="link" onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button type="link" danger onClick={() => handleDelete(record)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];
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
            columns={[...(courseData.columns || []), ...operationColumns]}
            dataSource={courseData.tableData}
            rowKey={(record) => record._id || record.courseCode || record.id}
            scroll={{ x: "max-content", y: 400 }}
            bordered
            pagination={{
              placement: "bottomCenter",
              pageSize: 10,
            }}
          />

          <Modal
            title="编辑课程信息"
            open={isModalVisible}
            width={800}
            onOk={handleEditSubmit}
            onCancel={() => {
              setIsModalVisible(false);
              form.resetFields();
            }}
          >
            <Form form={form} layout="vertical">
              <Row gutter={16}>
                {editingRecord &&
                  Object.keys(editingRecord)
                    .filter((key) => key !== "__v" && key !== "_id")
                    .map((key) => (
                      <Col span={12} key={key}>
                        <Form.Item
                          name={key}
                          label={fieldNameMap[key] || key}
                          rules={[{ required: true, message: `请输入${fieldNameMap[key] || key}` }]}
                        >
                          {key === "courseStyle" ? (
                            <Input type="number" placeholder="0=理论, 1=实验, 2=上机" />
                          ) : key === "classComposition" && Array.isArray(editingRecord[key]) ? (
                            <Input placeholder="用逗号分隔班级编号" />
                          ) : (
                            <Input />
                          )}
                        </Form.Item>
                      </Col>
                    ))}
              </Row>
            </Form>
          </Modal>
        </div>
      )}
    </div>
  );
};
export default CourseInfo;
