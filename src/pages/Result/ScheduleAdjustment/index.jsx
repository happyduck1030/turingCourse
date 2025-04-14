import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Select,
  Checkbox,
  Button,
  Card,
  message,
  Modal,
  AutoComplete,
} from "antd";
import {
  TeamOutlined,
  CalendarOutlined,
  UserOutlined,
  NumberOutlined,
} from "@ant-design/icons";
import useInfoStore from "../../../stores/modules/infoStore";
import { getClassByCondition, getClassById } from "@/apis/info/class";
import { getAllCourse } from "@/apis/info/course";
const ScheduleAdjustment = () => {
  // 数据
  const { classData, courseData } = useInfoStore();
  const [classInfo, setClassInfo] = useState({ name: "", code: "" });
  const [teacherInfo, setTeacherInfo] = useState({ name: "", code: "" });
  const [taskId, setTaskId] = useState("");
  // 状态
  const [selectedObject, setSelectedObject] = useState("班级课表");
  const [selectedWeek, setSelectedWeek] = useState("");
  const [selectedTimeSlots, setSelectedTimeSlots] = useState([]);
  const [adjustmentType, setAdjustmentType] = useState("normal");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [classOptions, setClassOptions] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const nameSearchTimerRef = useRef(null);
  const codeSearchTimerRef = useRef(null);
  const [teacherOptions, setTeacherOptions] = useState([]);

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

  useEffect(() => {
    // 获取taskid
    const currentTaskId = localStorage.getItem("currentTaskId");
    if (currentTaskId) {
      setTaskId(currentTaskId);
    }

    // 获取教师数据
    const fetchAllTeachers = async (page = 1, allData = []) => {
      try {
        const res = await getAllCourse({
          page,
          size: 100,
          taskId: currentTaskId,
        });

        if (res.code === 200 && res.data?.rows?.length) {
          const combinedData = [...allData, ...res.data.rows];

          if (res.data.rows.length === 100) {
            return fetchAllTeachers(page + 1, combinedData);
          }

          const uniqueTeachers = Array.from(
            new Map(
              combinedData.map((item) => [
                item.teacherCode,
                {
                  teacherCode: item.teacherCode,
                  teacherName: item.teacherName,
                },
              ])
            ).values()
          );
          setTeacherOptions(uniqueTeachers);
          console.log("所有教师数据:", uniqueTeachers);
        }
      } catch (error) {
        console.error("获取教师数据失败:", error);
      }
    };

    if (currentTaskId) {
      fetchAllTeachers();
    }
  }, []);
  // 新增教师搜索处理函数
  const handleTeacherSearch = (value) => {
    const filtered = teacherOptions.filter(
      (teacher) =>
        teacher.teacherName.includes(value) ||
        teacher.teacherCode.includes(value)
    );
    return filtered.map((item) => ({
      value: item.teacherCode,
      label: `${item.teacherName} (${item.teacherCode})`,
      ...item,
    }));
  };
  // 数据源
  const filteredData = useMemo(() => {}, []);

  // 处理全选
  const handleCheckAll = (e) => {
    setCheckedList(
      e.target.checked ? filteredData.map((item) => item["班级编号"]) : []
    );
  };

  // 处理单个选择
  const handleCheckItem = (id, checked) => {
    setCheckedList((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };

  // 处理时间槽选择
  const handleTimeSlotSelect = (rowIndex, colIndex) => {
    const timeSlot = `${rowIndex}-${colIndex}`;
    setSelectedTimeSlots((prev) =>
      prev.includes(timeSlot)
        ? prev.filter((slot) => slot !== timeSlot)
        : [...prev, timeSlot]
    );
  };

  // 处理班级编号搜索
  const handleClassCodeSearch = async (value) => {
    if (!value || value.length < 2) {
      setClassOptions([]);
      return;
    }
    setSearchLoading(true);
    try {
      const res = await getClassById(value);
      if (res.code === 200 && res.data) {
        const options = res.data.rows.map((item) => ({
          value: item.id.toString(),
          label: `${item.className} (${item.id})`,
          className: item.className,
        }));
        setClassOptions(options);
      }
      console.log("班级id查询参数:", value);
      console.log("班级id查询班级返回数据:", res);
    } catch (error) {
      console.error("查询班级出错:", error);
    } finally {
      setSearchLoading(false);
    }
  };

  // 处理班级id选择
  const handleClassIdSelect = (value, option) => {
    setClassInfo({
      code: option.classId,
      name: value,
    });
    console.log(value, option);
  };
  // 处理班级名称搜索
  const handleClassNameSearch = async (value) => {
    if (!value || value.length < 2) {
      setClassOptions([]);
      return;
    }
    setSearchLoading(true);
    try {
      const params = {
        taskId,
        page: 1,
        size: 10,
        className: value,
      };

      const res = await getClassByCondition(params);
      if (res.code === 200 && res.data) {
        const options = res.data.rows.map((item) => ({
          value: item.className,
          label: `${item.className} (${item.id})`,
          className: item.className,
          classId: item.id.toString(),
        }));
        setClassOptions(options);
      }
      console.log("班级名称查询参数:", params);
      console.log("班级名称查询班级返回数据:", res);
    } catch (error) {
      console.error("查询班级出错:", error);
    } finally {
      setSearchLoading(false);
    }
  };

  // 处理班级名称选择
  const handleClassNameSelect = (value, option) => {
    setClassInfo({
      name: value,
      code: option.classId,
    });
    console.log(value, option);
  };

  // 班级名称输入防抖
  const handleNameInputChange = (value) => {
    setClassInfo({ ...classInfo, name: value });

    if (nameSearchTimerRef.current) {
      clearTimeout(nameSearchTimerRef.current);
    }

    nameSearchTimerRef.current = setTimeout(() => {
      handleClassNameSearch(value);
    }, 500);
  };

  // 班级编号输入防抖
  const handleCodeInputChange = (value) => {
    setClassInfo({ ...classInfo, code: value });

    if (codeSearchTimerRef.current) {
      clearTimeout(codeSearchTimerRef.current);
    }

    codeSearchTimerRef.current = setTimeout(() => {
      handleClassCodeSearch(value);
    }, 500);
  };

  // 确认调课
  const handleConfirmAdjustment = () => {
    if (selectedTimeSlots.length === 0) {
      message.warning("请选择要调整的时间段");
      return;
    }

    if (!taskId) {
      message.warning("未找到任务ID");
      return;
    }

    if (!selectedWeek) {
      message.warning("请选择周次");
      return;
    }

    // 根据选择的对象类型准备参数
    const params = {
      taskId,
      week: selectedWeek,
      timeSlots: selectedTimeSlots,
    };

    if (selectedObject === "班级课表") {
      if (!classInfo.code) {
        message.warning("请输入班级编号");
        return;
      }
      params.classCode = classInfo.code;
      params.className = classInfo.name;
    } else {
      if (!teacherInfo.code) {
        message.warning("请输入教师编号");
        return;
      }
      params.teacherCode = teacherInfo.code;
      params.teacherName = teacherInfo.name;
    }

    console.log("调课参数:", params);
    setShowConfirmModal(true);
  };

  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <div className="flex gap-4">
        {/* 左侧筛选区域 */}
        <Card className="w-[200px]" title="课表筛选项">
          <div className="mb-2 text-sm font-medium text-gray-700">
            <TeamOutlined className="mr-1 text-blue-500" />
            调课对象类型
          </div>
          <Select
            value={selectedObject}
            onChange={setSelectedObject}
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
              onChange={setSelectedWeek}
              style={{ width: "100%", marginBottom: "15px" }}
              options={weekOptions}
              placeholder="请选择课表的周次"
            />
          </div>

          {/* 根据选择的课表类型显示不同的输入框 */}
          {selectedObject === "班级课表" ? (
            <div className="mt-4 space-y-2">
              <div className="mb-2 text-sm font-medium text-gray-700">
                <UserOutlined className="mr-1 text-blue-500" />
                调课班级名称
              </div>
              <AutoComplete
                value={classInfo.name}
                options={classOptions}
                onSearch={handleNameInputChange}
                onSelect={handleClassNameSelect}
                style={{ width: "100%", marginBottom: "15px" }}
                placeholder="输入班级名称搜索"
                loading={searchLoading}
                notFoundContent={searchLoading ? "搜索中..." : "未找到匹配班级"}
              />
              <div className="mb-2 text-sm font-medium text-gray-700">
                <NumberOutlined className="mr-1 text-blue-500" />
                调课班级编号
              </div>
              <AutoComplete
                value={classInfo.code}
                options={classOptions}
                onSearch={handleCodeInputChange}
                onSelect={handleClassIdSelect}
                style={{ width: "100%", marginBottom: "15px" }}
                placeholder="输入班级编号搜索"
                loading={searchLoading}
                notFoundContent={searchLoading ? "搜索中..." : "未找到匹配班级"}
              />
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              <div className="mb-2 text-sm font-medium text-gray-700">
                <UserOutlined className="mr-1 text-blue-500" />
                调课教师姓名
              </div>
              <AutoComplete
                value={teacherInfo.name}
                options={handleTeacherSearch(teacherInfo.name)}
                onSearch={(value) => {
                  setTeacherInfo((prev) => ({ ...prev, name: value }));
                }}
                onSelect={(value, option) => {
                  setTeacherInfo({
                    name: option.teacherName,
                    code: value,
                  });
                }}
                style={{ width: "100%", marginBottom: "15px" }}
                placeholder="输入教师姓名/工号搜索"
                notFoundContent="未找到匹配教师"
              />

              <div className="mb-2 text-sm font-medium text-gray-700">
                <NumberOutlined className="mr-1 text-blue-500" />
                调课教师工号
              </div>
              <AutoComplete
                value={teacherInfo.code}
                options={handleTeacherSearch(teacherInfo.code)}
                onSearch={(value) => {
                  setTeacherInfo((prev) => ({ ...prev, code: value }));
                }}
                onSelect={(value, option) => {
                  setTeacherInfo({
                    code: value,
                    name: option.teacherName,
                  });
                }}
                style={{ width: "100%", marginBottom: "15px" }}
                placeholder="输入教师工号/姓名搜索"
                notFoundContent="未找到匹配教师"
              />
            </div>
          )}
        </Card>

        {/* 右侧课表区域 */}
        <div className="flex-1">
          <Card
            title="课程时间表"
            extra={
              <Button type="primary" onClick={handleConfirmAdjustment}>
                确认调课
              </Button>
            }
          >
            <div className="grid grid-cols-8 gap-px bg-gray-200 border">
              <div className="bg-white p-2 text-center font-bold">节次</div>
              {["一", "二", "三", "四", "五", "六", "日"].map((day) => (
                <div key={day} className="bg-white p-2 text-center font-bold">
                  周{day}
                </div>
              ))}
              {[...Array(8)].map((_, rowIndex) => (
                <React.Fragment key={rowIndex}>
                  <div className="bg-white p-2 text-center">{rowIndex + 1}</div>
                  {[...Array(7)].map((_, colIndex) => {
                    const timeSlot = `${rowIndex}-${colIndex}`;
                    return (
                      <div
                        key={colIndex}
                        className={`bg-white p-2 text-center cursor-pointer hover:bg-gray-100
                                  ${
                                    selectedTimeSlots.includes(timeSlot)
                                      ? "bg-blue-100"
                                      : ""
                                  }`}
                        onClick={() => handleTimeSlotSelect(rowIndex, colIndex)}
                      >
                        <Checkbox
                          style={{ opacity: 0, position: "absolute" }}
                          checked={selectedTimeSlots.includes(timeSlot)}
                          onChange={() =>
                            handleTimeSlotSelect(rowIndex, colIndex)
                          }
                        />
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </Card>
        </div>
      </div>
      <Modal
        title="确认调课"
        open={showConfirmModal}
        onOk={() => {
          // 处理调课逻辑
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
