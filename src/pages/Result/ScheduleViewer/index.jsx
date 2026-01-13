import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Select, Button, Card, message } from "antd";
import { TeamOutlined, CalendarOutlined } from "@ant-design/icons";
import { getClassSchedule, getTeacherSchedule } from "../../../apis/schedule";
import ClassSelector from "../components/ClassSelector";
import TeacherSelector from "../components/TeacherSelector";
import ShowTable from "../components/ShowTable";

import { downloadScheduleAPI } from "../../../apis/download";

const ScheduleViewer = () => {
  // 数据
  const [classInfo, setClassInfo] = useState({ name: "", code: "" });
  const [teacherInfo, setTeacherInfo] = useState({ name: "", code: "" });
  const [taskId, setTaskId] = useState("");
  const [scheduleData, setScheduleData] = useState([]);
  // 状态
  const [selectedObject, setSelectedObject] = useState("班级课表");
  const [selectedWeek, setSelectedWeek] = useState("");
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [downloading, setDownloading] = useState(false);
  // 筛选课表对象
  const objectOptions = [
    { value: "班级课表", label: "班级课表" },
    { value: "教师课表", label: "教师课表" },
  ];
  // 获取周次选项
  const weekOptions = useMemo(() => {
    // 这里可以根据实际情况生成周次选项
    return Array.from({ length: 20 }, (_, i) => ({
      value: `${i + 1}`,
      label: `第${i + 1}周`,
    }));
  }, []);

  // 添加获取课表数据的函数
  const fetchScheduleData = useCallback(async () => {
    console.log("fetchScheduleData触发条件(ID,Week)  ", taskId, selectedWeek);
    if (!taskId || !selectedWeek) return;
    
    try {
      let res;
     console.log("4444", selectedObject==="班级课表");
      if (selectedObject === "班级课表") {
        console.log("3333", classInfo);
        if (!classInfo.code || !classInfo.name) return;
        console.log("2222", classInfo);
        res = await getClassSchedule({
          taskId,
          week: selectedWeek,
          classId: classInfo.code,
          className: classInfo.name,
          // taskId: 664544704684037,
          // week: selectedWeek,
          // classId: 664545026220037,
          // className: "24软工1班",
        });
        console.log("res", res);
      } else {
        if (!teacherInfo.code || !teacherInfo.name) return;
        res = await getTeacherSchedule({
          taskId,
          week: selectedWeek,
          teacherCode: teacherInfo.code,
          teacherName: teacherInfo.name,
        });
      }
      if (res.code === 200) {
        console.log("班级课表数据res.data  ", res.data);
        console.log("数据数量:", res.data?.length || 0);
        if (res.data && res.data.length > 0) {
          console.log("第一条数据示例:", res.data[0]);
        }
        setScheduleData(res.data || []);
        message.success(`课表数据获取成功，共 ${res.data?.length || 0} 条记录`);
      } else {
        message.error("获取课表数据失败");
      }
    } catch (error) {
      console.error("获取课表数据错误:", error);
      message.error("获取课表数据失败");
    } finally {
      setLoadingSchedule(false);
    }
  }, [taskId, selectedWeek, selectedObject, classInfo, teacherInfo]);

  // taskId
  useEffect(() => {
    // 获取taskid
    const currentTaskId = localStorage.getItem("currentTaskId");
    if (currentTaskId) {
      setTaskId(currentTaskId);
    }
  }, []);
  // 监听周次和数据变化
  useEffect(() => {
    if (selectedWeek) {
      fetchScheduleData();
      console.log("selectedWeek", selectedWeek);
    }
  }, [selectedWeek, fetchScheduleData]);

  // 处理选择课表对象
  const handleObjectChange = (value) => {
    setSelectedObject(value);
    setClassInfo({ name: "", code: "" });
    setTeacherInfo({ name: "", code: "" });
  };
  // 处理周次选择
  const handleWeekChange = async (value) => {
    await setSelectedWeek(value);
  };

  //下载课程表
  const handleDownloadAllSchedules = async () => {
    try {
      const taskId = localStorage.getItem("currentTaskId");
      if (!taskId) {
        message.error("请先创建排课任务");
        return;
      }
      setDownloading(true);
      const hideLoading = message.loading("正在生成课表，请耐心等待...", 0);
      try {
        const res = await downloadScheduleAPI(taskId);
        hideLoading();
        
        // res 应该是 Blob 对象
        if (res instanceof Blob) {
          const url = window.URL.createObjectURL(res);
          const link = document.createElement("a");
          link.href = url;
          link.download = `课程表_${taskId}.xlsx`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          message.success("下载成功");
        } else {
          message.error("下载课程表失败：返回数据格式错误");
        }
      } catch (downloadError) {
        hideLoading();
        console.error("下载错误:", downloadError);
        const errorMsg = downloadError?.message || downloadError?.response?.data?.message || "下载课程表失败";
        message.error(errorMsg);
      }
    } catch (error) {
      console.error("下载错误:", error);
      message.error("下载课程表失败");
    } finally {
      setDownloading(false);
    }
  };
  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <div className="flex gap-4">
        <Card className="w-[200px]" title="课表筛选项">
          <div className="mb-2 text-sm font-medium text-gray-700">
            <TeamOutlined className="mr-1 text-blue-500" />
            调课对象类型
          </div>
          <Select
            value={selectedObject}
            onChange={handleObjectChange}
            style={{ width: "100%", marginBottom: "15px" }}
            options={objectOptions}
          />
          <div className="mt-4">
            <div className="mb-2 text-sm font-medium text-gray-700">
              <CalendarOutlined className="mr-1 text-blue-500" />
              调课课表周次
            </div>
            <Select
              value={selectedWeek}
              onChange={handleWeekChange}
              style={{ width: "100%", marginBottom: "15px" }}
              options={weekOptions}
              placeholder="请选择课表的周次"
            />
          </div>

          {selectedObject === "班级课表" ? (
            <ClassSelector
              onClassSelect={(info) => {
                setClassInfo(info);
                if (selectedWeek) fetchScheduleData();
              }}
              taskId={taskId}
            />
          ) : (
            <TeacherSelector
              onTeacherSelect={(info) => {
                setTeacherInfo(info);
                if (selectedWeek) fetchScheduleData();
              }}
              taskId={taskId}
            />
          )}
        </Card>

        {/* 右侧课表区域 */}
        <div className="flex-1">
          <Card
            title="课程时间表"
            loading={loadingSchedule}
            extra={
              <Button
                type="primary"
                onClick={handleDownloadAllSchedules}
                loading={downloading}
              >
                下载所有课程表
              </Button>
            }
          >
            <ShowTable scheduleData={scheduleData} />
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ScheduleViewer;
