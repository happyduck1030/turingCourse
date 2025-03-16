import React, { useState } from "react";
import { Table, Button, DatePicker, Input, Checkbox, Space } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import locale from "antd/es/date-picker/locale/zh_CN";

const { RangePicker } = DatePicker;

const Switching = () => {
  const [holidays, setHolidays] = useState([
    {
      key: "1",
      selected: false,
      name: "清明节",
      date: "XXXXXX~XXXXXX",
    },
    {
      key: "2",
      selected: false,
      name: "台风停课",
      date: "XXXXXX~XXXXXX",
    },
  ]);

  const [dateRange, setDateRange] = useState(null);
  const [remark, setRemark] = useState("");

  const columns = [
    {
      title: "启用",
      dataIndex: "selected",
      width: 80,
      render: (_, record) => (
        <Checkbox
          checked={record.selected}
          onChange={(e) => {
            const newHolidays = holidays.map((item) =>
              item.key === record.key
                ? { ...item, selected: e.target.checked }
                : item
            );
            setHolidays(newHolidays);
          }}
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
          <Button type="link" icon={<EditOutlined />}>
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => {
              setHolidays(holidays.filter((item) => item.key !== record.key));
            }}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const handleAddHoliday = () => {
    if (!dateRange || !remark) {
      return;
    }
    const newHoliday = {
      key: Date.now().toString(),
      selected: false,
      name: remark,
      date: `${dateRange[0].format("YYYY-MM-DD")}~${dateRange[1].format(
        "YYYY-MM-DD"
      )}`,
    };
    setHolidays([...holidays, newHoliday]);
    setDateRange(null);
    setRemark("");
  };

  return (
    <div className="bg-white p-6 rounded-lg">
      <div className="flex justify-between mb-4">
        <h2 className="text-lg font-medium">预设假期</h2>
        <Space>
          <Button>课表重置</Button>
          <Button type="primary">开始生成</Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={holidays}
        pagination={false}
        className="mb-4"
      />

      <div className="flex items-center gap-4">
        <span>假期日期</span>
        <RangePicker
          locale={locale}
          value={dateRange}
          onChange={setDateRange}
        />
        <span>备注</span>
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
    </div>
  );
};

export default Switching;
