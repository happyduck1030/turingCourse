import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Select, Button, Card, message, Modal, Popover } from "antd";
import {
  TeamOutlined,
  CalendarOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import {
  getClassSchedule,
  getTeacherSchedule,
  adjustCourseAPI,
} from "../../../apis/schedule";
import ClassSelector from "../components/ClassSelector";
import TeacherSelector from "../components/TeacherSelector";
import ScheduleTable from "../components/ScheduleTable";
import AdjustmentRecords from "../components/AdjustmentRecords";
const ScheduleAdjustment = () => {
  // 数据
  const [classInfo, setClassInfo] = useState({ name: "", code: "" });
  const [teacherInfo, setTeacherInfo] = useState({ name: "", code: "" });
  const [taskId, setTaskId] = useState("");
  const [scheduleData, setScheduleData] = useState([]);
  // 状态
  const [selectedObject, setSelectedObject] = useState("班级课表");
  const [selectedWeek, setSelectedWeek] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [adjustmentQueue, setAdjustmentQueue] = useState([]); // 存储待调整队列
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

  // 监听队列变化
  useEffect(() => {
    console.log("adjustmentQueue更新: ", adjustmentQueue);
  }, [adjustmentQueue]);

  //更新调课队列
  const handleTimeSlotSelect = (newAdjustment) => {
    setAdjustmentQueue((prev) => {
      const filteredQueue = prev.filter(
        (adj) =>
          adj.originalCourse.courseData.id !==
          newAdjustment.originalCourse.courseData.id
      );
      return [...filteredQueue, newAdjustment];
    });
  };

  // 确认调课
  const handleConfirmAdjustment = async () => {
    if (adjustmentQueue.length === 0) {
      message.warning("请先选择需要调整的课程");
      return;
    }
    setShowConfirmModal(true);
  };

  // 添加获取课表数据的函数
  const fetchScheduleData = useCallback(async () => {
    console.log("fetchScheduleData触发条件(ID,Week)  ", taskId, selectedWeek);
    if (!taskId || !selectedWeek) return;
    setLoadingSchedule(true);
    try {
      let res;
      if (selectedObject === "班级课表") {
        if (!classInfo.code || !classInfo.name) return;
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
        console.log("班级课表数据res.data  ", res);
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
        setScheduleData(res.data);
        console.log("班级课表数据res.data  ", res.data);
        message.success("课表数据获取成功");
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
    const currentTaskId = localStorage.getItem("currentTaskId");
    if (currentTaskId) {
      setTaskId(currentTaskId);
    }
  }, []);

  // 监听周次和数据变化
  useEffect(() => {
    if (selectedWeek) {
      fetchScheduleData();
    }
  }, [selectedWeek, fetchScheduleData]);

  // 添加初始化筛选条件的 effect
  useEffect(() => {
    const cachedFilter = localStorage.getItem("schedule-filter");
    if (cachedFilter) {
      const filter = JSON.parse(cachedFilter);
      setSelectedObject(filter.selectedObject);
      setSelectedWeek(filter.selectedWeek);
      if (filter.selectedObject === "班级课表") {
        setClassInfo({ code: filter.code, name: filter.name });
      } else {
        setTeacherInfo({ code: filter.code, name: filter.name });
      }
    }
  }, []);

  // 监听筛选条件变化并缓存
  useEffect(() => {
    if (selectedWeek && (classInfo.code || teacherInfo.code)) {
      const filterData = {
        selectedObject,
        selectedWeek,
        code: selectedObject === "班级课表" ? classInfo.code : teacherInfo.code,
        name: selectedObject === "班级课表" ? classInfo.name : teacherInfo.name,
      };
      localStorage.setItem("schedule-filter", JSON.stringify(filterData));
    }
  }, [selectedObject, selectedWeek, classInfo, teacherInfo]);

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
                Promise.resolve().then(() => {
                  fetchScheduleData();
                });
              }}
              taskId={taskId}
            />
          ) : (
            <TeacherSelector
              onTeacherSelect={(info) => {
                setTeacherInfo(info);
                Promise.resolve().then(() => {
                  fetchScheduleData();
                });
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
              <div className="flex items-center gap-3">
                <Popover
                  content={
                    <AdjustmentRecords
                      records={adjustmentQueue}
                      onDelete={(index) => {
                        const newQueue = adjustmentQueue.filter(
                          (_, i) => i !== index
                        );
                        setAdjustmentQueue(newQueue);
                      }}
                    />
                  }
                  trigger={["click", "hover"]}
                  placement="bottomRight"
                >
                  <span className="text-sm text-gray-600 flex items-center cursor-pointer">
                    <SwapOutlined className="mr-2 text-blue-500" />
                    已选中调课节数：
                    <span className="font-medium text-blue-500 mx-1">
                      {adjustmentQueue.length}
                    </span>
                  </span>
                </Popover>
                <Button type="primary" onClick={handleConfirmAdjustment}>
                  确认调课
                </Button>
              </div>
            }
          >
            <ScheduleTable
              scheduleData={scheduleData}
              onTimeSlotSelect={handleTimeSlotSelect}
              adjustmentQueue={adjustmentQueue}
              setAdjustmentQueue={setAdjustmentQueue}
            />
          </Card>
        </div>
      </div>
      <Modal
        title="确认调课"
        open={showConfirmModal}
        onOk={async () => {
          // 处理调课逻辑
          try {
            const results = await Promise.all(
              adjustmentQueue.map(async (adj) => {
                const params = {
                  taskId: taskId,
                  week: selectedWeek,
                  originalId: adj.originalCourse.courseData.id,
                  classPeriod: adj.targetPeriod,
                };
                return await adjustCourseAPI(params);
              })
            );
            console.log("调课结果: ", results);
            const successCount = results.filter((r) => r.code === 200).length;
            message.success(
              `成功调整 ${successCount}/${results.length} 个课程`
            );
            setAdjustmentQueue([]);
            await fetchScheduleData();
          } catch (error) {
            message.error("部分调课操作失败  " + error);
          }
          message.success("调课成功");
          setShowConfirmModal(false);
        }}
        onCancel={() => setShowConfirmModal(false)}
      >
        <p>确认要调整选中的课程时间吗？</p>
      </Modal>
    </div>
  );
};

export default ScheduleAdjustment;
