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
import { uploadClassroom } from "@/apis/upload";
import { getAllRoom } from "@/apis/info/room";
import { downloadRoomAPI } from "@/apis/download";
import { deleteRoom } from "../../../apis/info/delete";

// 字段名到中文标题的映射
const fieldNameMap = {
  _id: "ID",
  taskId: "任务ID",
  classroomCode: "教室编号",
  classroomName: "教室名称",
  campus: "校区",
  teachingBuilding: "教学楼",
  level: "所在楼层",
  classroomType: "教室类型",
  studentMaxNumber: "容纳最大学生数",
  status: "状态",
  __v: "版本",
};

const RoomInfo = () => {
  const { roomData, setRoomData } = useInfoStore();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();
  //列表操作
  const handleEdit = (record) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields();
      // TODO: 调用编辑API
      console.log("编辑的值：", values);
      setIsModalVisible(false);
      message.success("编辑成功");
      fetchData(); // 刷新数据
    } catch (error) {
      message.error("编辑失败");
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
          // TODO: 调用删除API
          console.log("删除的记录：", record);
          message.success("删除成功");
          fetchData(); // 刷新数据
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
      fixed: "right",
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
        
        // 状态字段特殊处理
        if (key === "status") {
          column.render = (value) => {
            return value === 1 ? "启用" : "不启用";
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
      setRoomData({
        tableData: rows,
        columns: columns,
      });
    }
  };
  //清空数据
  const handleClearData = async () => {
    const taskId = localStorage.getItem("currentTaskId");
    try {
      const res = await deleteRoom(taskId);
      console.log("清空res   ", res);
      if (res.code === 200) {
        setRoomData({
          tableData: [],
          columns: [],
        });
        message.success("数据已清空");
      }
    } catch (error) {
      message.error("删除失败 " + error);
      return;
    }
    setRoomData({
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
      const res = await getAllRoom({
        taskId: taskId,
        page: 1,
        size: 500,
      });
      if (res.code === 200 && res.data.rows?.length > 0) {
        const { rows } = res.data;
        const columns = generateColumns(rows);
        setRoomData({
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
          uploadAPI={uploadClassroom}
          getAPI={getAllRoom}
          downloadAPI={downloadRoomAPI}
          buttonText="上传教室信息"
        />
        <Button
          danger
          onClick={handleClearData}
          style={{ width: "86px", height: "32px" }}
        >
          清空数据
        </Button>
      </div>
      {roomData?.tableData?.length > 0 && (
        <div className="flex-1 overflow-auto">
          <Table
            columns={[...(roomData.columns || []), ...operationColumns]}
            dataSource={roomData.tableData}
            rowKey={(record) => record._id || record.classroomCode || record.id}
            scroll={{ x: "max-content", y: 400 }}
            bordered
            pagination={{
              placement: "bottomCenter",
              pageSize: 10,
            }}
          />

          <Modal
            title="编辑教室信息"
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
                          {key === "status" ? (
                            <Input type="number" placeholder="1=启用, 0=不启用" />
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
export default RoomInfo;
