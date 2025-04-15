import React, { useState, useEffect } from "react";
import { Table, Button, DatePicker, Input, Checkbox, Space, message, Modal, Form, Spin, Progress, Card } from "antd";
import { EditOutlined, DeleteOutlined, ReloadOutlined, PlayCircleOutlined } from "@ant-design/icons";
import locale from "antd/es/date-picker/locale/zh_CN";
import dayjs from "dayjs";
import { getHolidaysAPI, addHolidayAPI, updateHolidayAPI, deleteHolidayAPI, toggleHolidayStatusAPI } from "@/apis/holiday";
import { generateScheduleAPI, getScheduleStatusAPI } from "@/apis/schedule";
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
  
  // 添加生成课表相关状态
  const [generatingStatus, setGeneratingStatus] = useState(0); // 0: 未生成, 1: 正在生成, 2: 已生成
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  // 获取假期列表
  useEffect(() => {
    fetchHolidays();
    // 初始获取课表生成状态
    checkScheduleStatus();
  }, [taskId]);

  // 定期检查课表生成状态
  useEffect(() => {
    let statusInterval;
    if (generatingStatus === 1) {
      statusInterval = setInterval(() => {
        checkScheduleStatus();
      }, 3000); // 每3秒检查一次状态
    }
    
    return () => {
      if (statusInterval) clearInterval(statusInterval);
    };
  }, [generatingStatus, taskId]);

  // 检查课表生成状态
  const checkScheduleStatus = async () => {
    if (!taskId) return;
    
    setCheckingStatus(true);
    try {
      const res = await getScheduleStatusAPI({ taskId });
      console.log("课表生成状态:", res);
      if (res.code === 200 && res.data) {
        setGeneratingStatus(res.data.status);
        
        // 如果生成完成，停止轮询
        if (res.data.status === 2) {
          message.success("课表生成成功！");
        }
      }
    } catch (error) {
      console.error("获取课表生成状态失败:", error);
    } finally {
      setCheckingStatus(false);
    }
  };

  // 生成课表
  const handleGenerateSchedule = () => {
    setIsModalVisible(true);
  };

  // 确认生成课表
  const confirmGenerate = async () => {
    if (!taskId) {
      message.error("请先创建排课任务");
      return;
    }
    
    if (!startDate) {
      message.error("请选择开学日期");
      return;
    }
    
    setLoading(true);
    try {
      // 使用原生 Date 对象格式化日期
      const date = new Date(startDate);
      const year = date.getFullYear();
      const month = date.getMonth() + 1; // 月份从0开始
      const day = date.getDate();
      const formattedDate = `${year}-${month}-${day}`;
      
      console.log("格式化后的日期:", formattedDate);
      const res = await generateScheduleAPI({
        taskId,
        startDate: formattedDate
      });
      
      console.log("生成课表响应:", res);
      if (res.code === 200) {
        message.success("开始生成课表");
        setGeneratingStatus(1); // 设置为正在生成状态
        setIsModalVisible(false);
      } else {
        message.error(res.message || "生成课表失败");
      }
    } catch (error) {
      console.error("生成课表失败:", error);
      message.error("生成课表失败");
    } finally {
      setLoading(false);
    }
  };

  // 获取进度条状态
  const getProgressStatus = () => {
    switch (generatingStatus) {
      case 0:
        return "normal";
      case 1:
        return "active";
      case 2:
        return "success";
      default:
        return "normal";
    }
  };

  // 获取进度条百分比
  const getProgressPercent = () => {
    switch (generatingStatus) {
      case 0:
        return 0;
      case 1:
        return 50;
      case 2:
        return 100;
      default:
        return 0;
    }
  };

  // 获取进度条文本
  const getProgressText = () => {
    switch (generatingStatus) {
      case 0:
        return "未生成";
      case 1:
        return "正在生成...";
      case 2:
        return "已生成";
      default:
        return "未知状态";
    }
  };

  const fetchHolidays = async () => {
    // 保持原有代码不变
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
    // 保持原有代码不变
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
    // 保持原有代码不变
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
    // 保持原有代码不变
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
    // 保持原有代码不变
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
    // 保持原有代码不变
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
    // 保持原有代码不变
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

  // 开始生成 - 修改为调用生成课表函数
  const handleGenerate = () => {
    handleGenerateSchedule();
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

        {/* 添加生成课表状态进度条 */}
        <Card title="课表生成状态" className="mb-4">
          <Progress 
            percent={getProgressPercent()} 
            status={getProgressStatus()} 
            format={() => getProgressText()}
          />
        </Card>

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

        {/* 添加开学日期选择模态框 */}
        <Modal
          title="设置开学日期"
          open={isModalVisible}
          onOk={confirmGenerate}
          onCancel={() => setIsModalVisible(false)}
          confirmLoading={loading}
        >
          <div className="mb-4">
            <p className="mb-2">请选择开学日期：</p>
            <DatePicker 
              style={{ width: '100%' }} 
              onChange={(date) => setStartDate(date)}
              placeholder="选择开学日期"
              locale={locale}
            />
          </div>
          <p className="text-gray-500">注意：生成课表后将无法修改假期设置</p>
        </Modal>
      </div>
    </Spin>
  );
};

export default Switching;
