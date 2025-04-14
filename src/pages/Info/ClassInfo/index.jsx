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
import { uploadClass } from "@/apis/upload";
import { getAllClass } from "@/apis/info/class";
import { downloadClassAPI } from "@/apis/download";
import { deleteClass } from "../../../apis/info/delete";
const ClassInfo = () => {
  const { classData, setClassData } = useInfoStore();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();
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
      setClassData({
        tableData: rows,
        columns: columns,
      });
    }
  };
  //清空数据
  const handleClearData = async () => {
    const taskId = localStorage.getItem("currentTaskId");
    try {
      const res = await deleteClass(taskId);
      console.log("清空res   ", res);
      if (res.code === 200) {
        setClassData({
          tableData: [],
          columns: [],
        });
        message.success("数据已清空");
      }
    } catch (error) {
      message.error("清空数据失败", error);
    }
  };
  const fetchData = async () => {
    try {
      const taskId = localStorage.getItem("currentTaskId");
      console.log("taskId   ", taskId);
      const res = await getAllClass({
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
        setClassData({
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

  //列表操作项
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
          uploadAPI={uploadClass}
          getAPI={getAllClass}
          downloadAPI={downloadClassAPI}
          buttonText="上传班级信息"
        />
        <Button
          danger
          onClick={handleClearData}
          style={{ width: "86px", height: "32px" }}
        >
          清空数据
        </Button>
      </div>
      {classData?.tableData?.length > 0 && (
        <div className="flex-1 overflow-auto">
          <Table
            columns={[...(classData.columns || []), ...operationColumns]}
            dataSource={classData.tableData}
            scroll={{ x: "max-content", y: 400 }}
            bordered
            pagination={{
              position: ["bottomCenter"],
              pageSize: 10,
            }}
          />

          <Modal
            title="编辑班级信息"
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
                  Object.keys(editingRecord).map((key) => (
                    <Col span={12} key={key}>
                      <Form.Item
                        name={key}
                        label={key}
                        rules={[{ required: true, message: `请输入${key}` }]}
                      >
                        <Input />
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
export default ClassInfo;
