import React, { useState } from "react";
import { Card, Statistic, Progress, Table, Space, Button } from "antd";

const ScheduleQualityAnalysis = () => {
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

  return (
    <div className="p-4">
      <Space direction="vertical" className="w-full">
        <Card title="总体评分">
          <Statistic value={analysisData.overallScore} suffix="/ 100" />
        </Card>

        <Card title="质量指标">
          {analysisData.metrics.map((metric) => (
            <div key={metric.name} className="mb-4">
              <div className="flex justify-between mb-2">
                <span>{metric.name}</span>
                <span>{metric.score}分</span>
              </div>
              <Progress percent={metric.score} />
            </div>
          ))}
        </Card>

        <Button type="primary" onClick={exportReport}>
          导出分析报告
        </Button>
      </Space>
    </div>
  );
};

export default ScheduleQualityAnalysis;
