import React, { Fragment, useEffect } from "react";
import Popover from "../Popover";
const ShowTable = ({ scheduleData }) => {
  // 调试：打印接收到的数据
  useEffect(() => {
    console.log('[ShowTable] 接收到 scheduleData:', scheduleData);
    if (scheduleData && scheduleData.length > 0) {
      console.log('[ShowTable] 数据示例:', scheduleData[0]);
      console.log('[ShowTable] displayPeriod 范围:', 
        scheduleData.map(c => c.displayPeriod).filter(p => p).sort((a, b) => a - b));
    }
  }, [scheduleData]);
  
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

            return (
              <div
                key={colIndex}
                className={`bg-white p-2 text-center cursor-pointer hover:bg-gray-100`}
              >
                {courseInfo && (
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
                )}
              </div>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
};

export default ShowTable;
