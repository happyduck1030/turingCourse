import React, { useState, useEffect } from "react";
import { Table, Button, DatePicker, Input, Checkbox, Space, message, Modal, Form, Spin } from "antd";
import { EditOutlined, DeleteOutlined, ReloadOutlined, PlayCircleOutlined } from "@ant-design/icons";
import locale from "antd/es/date-picker/locale/zh_CN";
import dayjs from "dayjs";
import { getHolidaysAPI, addHolidayAPI, updateHolidayAPI, deleteHolidayAPI, toggleHolidayStatusAPI } from "@/apis/holiday";
import { useLocation } from "react-router-dom";

const { RangePicker } = DatePicker;

const Switching = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const taskId = queryParams.get("taskId") || localStorage.getItem("currentTaskId");
  
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState(null);
  const [remark, setRemark] = useState("");
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentRecord, setCurrentRecord] = useState(null);
  const [form] = Form.useForm();

  // 获取假期列表
  useEffect(() => {
    fetchHolidays();
  }, [taskId]);

  const fetchHolidays = async () => {
    if (!taskId) {
      message.warning("请先创建排课任务");
      return;
    }
    
    setLoading(true);
    try {
      const res = await getHolidaysAPI({ taskId });
      if (res.code === 200) {
        // 根据接口返回的数据结构进行处理
        const holidayList = Array.isArray(res.data) ? res.data : [];
        setHolidays(holidayList.map(item => ({
          key: item.id.toString(),
          id: item.id,
          selected: item.status === 1,
          name: item.remark,
          date: `${item.startDate}~${item.endDate}`,
        })));
      } else {
        message.error(res.message || "获取假期列表失败");
      }
    } catch (error) {
      console.error("获取假期列表失败:", error);
      message.error("获取假期列表失败");
    } finally {
      setLoading(false);
    }
  };

  // 表格列定义
  const columns = [
    {
      title: "启用",
      dataIndex: "selected",
      width: 80,
      render: (_, record) => (
        <Checkbox
          checked={record.selected}
          onChange={(e) => handleToggleStatus(record, e.target.checked)}
        />
      ),
    },
    {
      title: "备注",
      dataIndex: "name",
      width: 200,
    },
    {
      title: "日期",
      dataIndex: "date",
      width: 300,
    },
    {
      title: "操作",
      width: 120,
      render: (_, record) => (
        <Space>
          <Button 
            type="link" 
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  // 切换假期状态
  const handleToggleStatus = async (record, checked) => {
    if (!taskId) {
      message.warning("请先创建排课任务");
      return;
    }
    
    setLoading(true);
    try {
      const res = await toggleHolidayStatusAPI({
        taskId,
        id: record.id,
        status: checked ? 1 : 0
      });
      console.log("状态更新响应:", res);
      if (res.code === 200) {
        message.success(`${record.name}已${checked ? '启用' : '禁用'}`);
        fetchHolidays(); // 重新获取列表
      } else {
        message.error(res.message || "状态更新失败");
      }
    } catch (error) {
      console.error("状态更新失败:", error);
      message.error("状态更新失败");
    } finally {
      setLoading(false);
    }
  };

  // 添加假期
  const handleAddHoliday = async () => {
    if (!taskId) {
      message.warning("请先创建排课任务");
      return;
    }
    
    if (!dateRange || !remark) {
      message.warning("请填写完整的假期信息");
      return;
    }
    
    setLoading(true);
    try {
      const res = await addHolidayAPI({
        taskId: parseInt(taskId),
        remark,
        startDate: dateRange[0].format("YYYY-MM-DD"),
        endDate: dateRange[1].format("YYYY-MM-DD")
      });
      console.log("添加假期响应:", res);
      
      if (res.code === 200) {
        message.success("假期添加成功");
        fetchHolidays(); // 重新获取列表
        
        // 清空输入
        setDateRange(null);
        setRemark("");
      } else {
        message.error(res.message || "添加失败");
      }
    } catch (error) {
      console.error("添加假期失败:", error);
      message.error("添加假期失败");
    } finally {
      setLoading(false);
    }
  };

  // 编辑假期
  const handleEdit = (record) => {
    setCurrentRecord(record);
    
    // 解析日期范围
    const [startDate, endDate] = record.date.split("~");
    
    form.setFieldsValue({
      name: record.name,
      dateRange: [dayjs(startDate), dayjs(endDate)]
    });
    
    setEditModalVisible(true);
  };

  // 保存编辑
  const handleSaveEdit = async () => {
    if (!taskId) {
      message.warning("请先创建排课任务");
      return;
    }
    
    try {
      const values = await form.validateFields();
      const { name, dateRange } = values;
      
      setLoading(true);
      const res = await updateHolidayAPI({
        id: currentRecord.id,
        taskId: parseInt(taskId),
        remark: name,
        startDate: dateRange[0].format("YYYY-MM-DD"),
        endDate: dateRange[1].format("YYYY-MM-DD")
      });
      console.log("更新假期响应:", res);
      if (res.code === 200) {
        message.success("假期更新成功");
        fetchHolidays(); // 重新获取列表
        setEditModalVisible(false);
      } else {
        message.error(res.message || "更新失败");
      }
    } catch (error) {
      console.error("更新假期失败:", error);
      message.error("更新假期失败");
    } finally {
      setLoading(false);
    }
  };

  // 删除假期
  const handleDelete = (record) => {
    if (!taskId) {
      message.warning("请先创建排课任务");
      return;
    }
    
    Modal.confirm({
      title: "确认删除",
      content: `确定要删除"${record.name}"吗？`,
      onOk: async () => {
        setLoading(true);
        try {
          const res = await deleteHolidayAPI(record.id);
          console.log("删除假期响应:", res);
          if (res.code === 200) {
            message.success("假期删除成功");
            fetchHolidays(); // 重新获取列表
          } else {
            message.error(res.message || "删除失败");
          }
        } catch (error) {
          console.error("删除假期失败:", error);
          message.error("删除假期失败");
        } finally {
          setLoading(false);
        }
      }
    });
  };

  // 重置课表
  const handleReset = () => {
    Modal.confirm({
      title: "确认重置",
      content: "确定要重置课表吗？这将清空所有假期设置。",
      onOk: () => {
        // 这里可以调用API重置课表
        setHolidays([]);
        message.success("课表已重置");
      }
    });
  };

  // 开始生成
  const handleGenerate = () => {
    // 这里可以调用API开始生成课表
    message.success("开始生成课表");
  };

  return (
    <Spin spinning={loading}>
      <div className="bg-white p-6 rounded-lg">
        <div className="flex justify-between mb-4">
          <h2 className="text-lg font-medium">预设假期</h2>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>课表重置</Button>
            <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleGenerate}>开始生成</Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={holidays}
          pagination={false}
          className="mb-4"
          locale={{ emptyText: "暂无假期数据" }}
        />

        <div className="flex items-center gap-4 mt-6">
          <span className="whitespace-nowrap">假期日期</span>
          <RangePicker
            locale={locale}
            value={dateRange}
            onChange={setDateRange}
            style={{ width: 280 }}
          />
          <span className="whitespace-nowrap">备注</span>
          <Input
            placeholder="国庆"
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            style={{ width: 200 }}
          />
          <Button type="primary" onClick={handleAddHoliday}>
            上传
          </Button>
        </div>

        {/* 编辑弹窗 */}
        <Modal
          title="编辑假期"
          open={editModalVisible}
          onOk={handleSaveEdit}
          onCancel={() => setEditModalVisible(false)}
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="name"
              label="备注"
              rules={[{ required: true, message: "请输入备注" }]}
            >
              <Input placeholder="例如：国庆节" />
            </Form.Item>
            <Form.Item
              name="dateRange"
              label="日期范围"
              rules={[{ required: true, message: "请选择日期范围" }]}
            >
              <RangePicker locale={locale} style={{ width: "100%" }} />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </Spin>
  );
};

export default Switching;
