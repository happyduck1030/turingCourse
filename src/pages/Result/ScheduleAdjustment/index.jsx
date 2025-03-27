import React, { useState, useEffect } from "react";
import { Select, Card, message, Space } from "antd";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import styled from "styled-components";

const ScheduleGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 1px;
  background-color: #f0f0f0;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  overflow: hidden;
`;

const TimeCell = styled.div`
  background: white;
  padding: 8px;
  text-align: center;
  font-weight: ${props => props.isHeader ? 'bold' : 'normal'};
  border-bottom: 1px solid #f0f0f0;
`;

const CourseCell = styled.div`
  background: white;
  min-height: 100px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const CourseCard = styled.div`
  background: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 4px;
  padding: 8px;
  cursor: move;
  &:hover {
    background: #bae7ff;
  }
`;

const ScheduleAdjustment = () => {
  const [currentWeek, setCurrentWeek] = useState(1);
  const [courses, setCourses] = useState([]);
  const [taskId, setTaskId] = useState(1); // 假设taskId为1

  const weekDays = ["", "周一", "周二", "周三", "周四", "周五"];
  const periods = Array.from({ length: 5 }, (_, i) => i + 1);

  // 获取课表数据
  // useEffect(() => {
  //   fetchCourseData();
  // }, [currentWeek]);

  // const fetchCourseData = async () => {
  //   try {
  //     const response = await fetch(
  //       "https://turingteam.xyz:18080/course-table/class",
  //       {
  //         method: "POST",
  //         headers: { "Content-Type": "application/json" },
  //         body: JSON.stringify({
  //           taskId,
  //           className: "测试班级",
  //           classCode: "TEST001",
  //           week: currentWeek,
  //         }),
  //       }
  //     );
  //     const result = await response.json();
  //     if (result.code === 200) {
  //       setCourses(result.data);
  //     }
  //   } catch (error) {
  //     message.error("获取课表失败");
  //   }
  // };

  // const handleDragEnd = async (result) => {
  //   if (!result.destination) return;

  //   try {
  //     const response = await fetch(
  //       "https://turingteam.xyz:18080/course-table/adjust",
  //       {
  //         method: "PUT",
  //         headers: { "Content-Type": "application/json" },
  //         body: JSON.stringify({
  //           taskId,
  //           originalId: parseInt(result.draggableId),
  //           week: currentWeek,
  //           classPeriod: parseInt(result.destination.droppableId),
  //         }),
  //       }
  //     );

  //     if (response.ok) {
  //       message.success("调整成功");
  //       fetchCourseData();
  //     }
  //   } catch (error) {
  //     message.error("调整失败");
  //   }
  // };

  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4">
      <Space className="mb-4">
        <Select
          value={currentWeek}
          onChange={setCurrentWeek}
          options={Array.from({ length: 20 }, (_, i) => ({
            value: i + 1,
            label: `第${i + 1}周`,
          }))}
          style={{ width: 120 }}
        />
      </Space>

      <DragDropContext>
        <ScheduleGrid>
          <TimeCell isHeader></TimeCell>
          {weekDays.slice(1).map(day => (
            <TimeCell key={day} isHeader>{day}</TimeCell>
          ))}

          {periods.map(period => (
            <React.Fragment key={period}>
              <TimeCell>{`第${period}节`}</TimeCell>
              {weekDays.slice(1).map((_, dayIndex) => (
                <Droppable
                  key={`${dayIndex}-${period}`}
                  droppableId={String(period)}
                >
                  {(provided) => (
                    <CourseCell
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                    >
                      {courses
                        .filter(course => course.classPeriod === period)
                        .map((course, index) => (
                          <Draggable
                            key={course.id}
                            draggableId={String(course.id)}
                            index={index}
                          >
                            {(provided) => (
                              <CourseCard
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                              >
                                <div>{course.courseName}</div>
                                <div style={{ fontSize: '12px', color: '#666' }}>{course.teacherName}</div>
                              </CourseCard>
                            )}
                          </Draggable>
                        ))}
                      {provided.placeholder}
                    </CourseCell>
                  )}
                </Droppable>
              ))}
            </React.Fragment>
          ))}
        </ScheduleGrid>
      </DragDropContext>
    </div>
  );
};

export default ScheduleAdjustment;
