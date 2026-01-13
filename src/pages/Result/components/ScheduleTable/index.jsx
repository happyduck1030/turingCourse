import React, { Fragment, useState, useEffect } from "react";
import Popover from "../Popover";
import { message } from "antd";
const ScheduleTable = ({ scheduleData, onTimeSlotSelect, adjustmentQueue }) => {
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  // 调试：打印接收到的数据
  useEffect(() => {
    console.log('[ScheduleTable] 接收到 scheduleData:', scheduleData);
    if (scheduleData && scheduleData.length > 0) {
      console.log('[ScheduleTable] 数据示例:', scheduleData[0]);
      console.log('[ScheduleTable] displayPeriod 范围:', 
        scheduleData.map(c => c.displayPeriod).filter(p => p).sort((a, b) => a - b));
    }
  }, [scheduleData]);

  const handleCellClick = (rowIndex, colIndex) => {
    const targetClassPeriod = colIndex * 8 + (rowIndex + 1);
    // 支持两种格式：displayPeriod（新格式）或 classPeriod（旧格式兼容）
    const course = scheduleData.find(
      (c) => c.displayPeriod === targetClassPeriod || 
             ((c.dayOfWeek === colIndex + 1) && c.classPeriod === rowIndex + 1)
    );
    // 如果已经选中了源课程
    if (selectedCourse) {
      //取消选中
      if (course && course.classPeriod === selectedCourse.originalPeriod) {
        setSelectedCourse(null);
        message.error("已取消选中课程");
        return;
      }
      //点击空位置
      if (!course) {
        const isOccupied = adjustmentQueue.some(
          (adj) => adj.targetPeriod === targetClassPeriod
        );

        if (isOccupied) {
          message.warning("该位置已被其他调课记录选择");
          return;
        }

        // 添加新记录
        const adjustment = {
          originalCourse: selectedCourse,
          targetPeriod: targetClassPeriod,
          targetWeekday: colIndex + 1,
          targetSection: rowIndex + 1,
        };

        onTimeSlotSelect(adjustment);
        setSelectedCourse(null);
        message.success("已添加调课记录");
        return;
      }
      //点击有课程的格子
      else {
        message.warning("请选择空白位置作为目标位置");
      }
      return;
    }
    // 还没选中源课程，且点击的是有课程的格子
    if (course) {
      setSelectedCourse({
        originalId: course.classCode,
        originalPeriod: course.classPeriod,
        courseData: course,
      });
      message.info("请选择要调整到的目标空位");
    }
  };

  return (
    <div className="grid grid-cols-8 gap-px bg-gray-200 border">
      <div className="bg-white p-2 text-center font-bold">节次</div>
      {["一", "二", "三", "四", "五", "六", "日"].map((day) => (
        <div key={day} className="bg-white p-2 text-center font-bold">
          周{day}
        </div>
      ))}
      {[...Array(8)].map((_, rowIndex) => (
        <Fragment key={rowIndex}>
          <div className="bg-white p-2 text-center">{rowIndex + 1}</div>
          {[...Array(7)].map((_, colIndex) => {
            const targetClassPeriod = colIndex * 8 + (rowIndex + 1);
            // 支持两种格式：displayPeriod（新格式）或 classPeriod（旧格式兼容）
            const courseInfo = scheduleData.find(
              (course) => course.displayPeriod === targetClassPeriod || 
                         ((course.dayOfWeek === colIndex + 1) && course.classPeriod === rowIndex + 1)
            );

            const isSelected =
              selectedCourse?.originalPeriod === targetClassPeriod;
            const isTargetable = !courseInfo && selectedCourse;
            const isAdjusted = adjustmentQueue.some(
              (adj) => adj.targetPeriod === targetClassPeriod
            );
            const adjustedCourse = isAdjusted
              ? adjustmentQueue.find(
                  (adj) => adj.targetPeriod === targetClassPeriod
                ).originalCourse
              : null;
            const isAdjustedSource = adjustmentQueue.some(
              (adj) => adj.originalCourse.originalPeriod === targetClassPeriod
            );
            return (
              <div
                key={colIndex}
                className={`bg-white p-2 text-center cursor-pointer hover:bg-gray-100
                  ${isSelected ? "ring-2 ring-blue-500 bg-blue-50" : ""}
                  ${isTargetable ? "ring-1 ring-red-500 hover:ring-2" : ""}
                  ${isAdjusted ? "bg-green-100" : ""}
                  ${isAdjustedSource ? "bg-yellow-100" : ""}`}
                onClick={() => handleCellClick(rowIndex, colIndex)}
              >
                {courseInfo ? (
                  <div className="relative group">
                    <div className="text-xs">
                      <div className="font-medium">{courseInfo.courseName}</div>
                      <div className="text-gray-500">
                        {courseInfo.classroomCode}
                      </div>
                    </div>
                    <div className="absolute hidden group-hover:block bottom-full left-full z-10 translate-x-2 bg-white rounded-lg shadow-lg p-4">
                      <Popover>
                        {{
                          id: courseInfo.id,
                          section: courseInfo.classPeriod,
                          courseCode: courseInfo.courseCode,
                          location: courseInfo.classroomName,
                          floor: courseInfo.level,
                          courseName: courseInfo.courseName,
                          scheduleTime: courseInfo.datetime,
                          teacher: courseInfo.teacherName,
                        }}
                      </Popover>
                    </div>
                  </div>
                ) : isAdjusted ? (
                  <div className="text-xs">
                    <div className="font-medium">
                      {adjustedCourse.courseData.courseName}
                    </div>
                    <div className="text-gray-500">
                      {adjustedCourse.courseData.classroomCode}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
};

export default ScheduleTable;
