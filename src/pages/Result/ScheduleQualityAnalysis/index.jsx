import React, { useState, useEffect } from "react";
import {
  Card,
  message,
  Progress,
  Table,
  Space,
  Button,
  Row,
  Col,
  Modal,
} from "antd";
import ReactECharts from "echarts-for-react";
import { useNavigate } from "react-router-dom";
import { changeStatusAPI } from "@/apis/task";
const ScheduleQualityAnalysis = () => {
  const navigate = useNavigate();
  const [analysisData, setAnalysisData] = useState({
    overallScore: 0,
    metrics: [],
    details: [],
  });

  // 分析课表质量
  const analyzeSchedule = () => {
    // TODO: 实现课表质量分析逻辑
  };

  // 导出分析报告
  const exportReport = () => {
    // TODO: 实现导出分析报告功能
  };

  // 教室使用率柱状图配置
  const classroomUsageOption = {
    title: { text: "教室资源利用情况" },
    tooltip: {},
    xAxis: {
      data: ["教室A", "教室B", "教室C", "教室D", "教室E"],
    },
    yAxis: {},
    series: [
      {
        name: "使用率",
        type: "bar",
        data: [85, 70, 95, 60, 75],
      },
    ],
  };

  // 教师工作量折线图配置
  const teacherWorkloadOption = {
    title: { text: "教师工作量分析" },
    tooltip: {},
    xAxis: {
      type: "category",
      data: ["周一", "周二", "周三", "周四", "周五"],
    },
    yAxis: {},
    series: [
      {
        name: "课时数",
        type: "line",
        data: [10, 8, 12, 6, 9],
      },
    ],
  };

  // 课程分布雷达图配置
  const courseDistributionOption = {
    title: { text: "课程安排合理性" },
    radar: {
      indicator: [
        { name: "周一", max: 20 },
        { name: "周二", max: 20 },
        { name: "周三", max: 20 },
        { name: "周四", max: 20 },
        { name: "周五", max: 20 },
      ],
    },
    series: [
      {
        type: "radar",
        data: [
          {
            value: [15, 12, 18, 14, 16],
            name: "课程分布",
          },
        ],
      },
    ],
  };

  // 特殊课程饼图配置
  const specialCoursesOption = {
    title: { text: "特殊课程分布" },
    tooltip: {},
    series: [
      {
        type: "pie",
        data: [
          { value: 30, name: "体育课" },
          { value: 25, name: "实验课" },
          { value: 20, name: "选修课" },
          { value: 25, name: "其他" },
        ],
      },
    ],
  };
  const handleFinishTask = () => {
    Modal.confirm({
      title: "确认完成排课任务",
      content: "确认完成当前排课任务并退出吗？",
      okText: "确认",
      cancelText: "取消",
      onOk: async () => {
        try {
          const currentTaskId = localStorage.getItem("currentTaskId");
          const res = await changeStatusAPI(currentTaskId, "1");
          if (res.code === 200) {
            message.success("排课任务已完成");
            navigate("/courseTask");
          } else {
            message.error("更新任务状态失败");
          }
          console.log("完成res  ", res);
        } catch (error) {
          message.error("操作失败", error);
        }
      },
    });
  };
  return (
    <div className="p-4">
      <Space
        direction="vertical"
        className="w-full bg-white p-8 border-1 rounded-md"
      >
        <div className="flex left gap-4">
          <Button type="primary" onClick={exportReport}>
            导出分析报告
          </Button>
          <Button type="primary" onClick={handleFinishTask}>
            完成排课任务
          </Button>
        </div>

        <div>
          <Row gutter={[16, 16]}>
            <Col span={6}>
              <Card bodyStyle={{ height: "300px", padding: "12px" }}>
                <ReactECharts
                  option={classroomUsageOption}
                  style={{ height: "100%" }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card bodyStyle={{ height: "300px", padding: "12px" }}>
                <ReactECharts
                  option={teacherWorkloadOption}
                  style={{ height: "100%" }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card bodyStyle={{ height: "300px", padding: "12px" }}>
                <ReactECharts
                  option={courseDistributionOption}
                  style={{ height: "100%" }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card bodyStyle={{ height: "300px", padding: "12px" }}>
                <ReactECharts
                  option={specialCoursesOption}
                  style={{ height: "100%" }}
                />
              </Card>
            </Col>
          </Row>
        </div>
      </Space>
    </div>
  );
};

export default ScheduleQualityAnalysis;
