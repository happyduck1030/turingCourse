import React, { useState, useMemo, useEffect } from "react";
import { Select, Checkbox, Button, InputNumber, Space, message, Upload } from "antd";
import { useNavigate } from "react-router-dom";
import { UploadOutlined, DownloadOutlined } from '@ant-design/icons';
import useInfoStore from "../../../stores/modules/infoStore";
import FilterList from "../components/FilterList/index";
import { getClassInfoAPI, getTeacherInfoAPI } from '@/apis/info';
import { 
  classScheduleAPI, 
  deleteClassScheduleAPI, 
  teacherScheduleAPI, 
  deleteTeacherScheduleAPI,
  courseScheduleAPI,
  deleteCourseScheduleAPI,
  downloadUnscheduledTemplateAPI,
  uploadUnscheduledExcelAPI,
  getClassUnscheduledAPI,
  getTeacherUnscheduledAPI,
  getCourseUnscheduledAPI
} from '@/apis/schedule';
import Uploading from "@/components/Uploading/index";

const TimeConstrant = () => {
  const navigate = useNavigate();
  const { classData, courseData, setClassData, setCourseData } = useInfoStore();  
  const [selectedObject, setSelectedObject] = useState("班级不排课时间");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedMajor, setSelectedMajor] = useState("");
  const [selectedCampus, setSelectedCampus] = useState("");
  const [selectedCourseStyle, setSelectedCourseStyle] = useState(""); // 新增课程类型筛选
  const [checkedList, setCheckedList] = useState([]);
  const [currentWeek, setCurrentWeek] = useState(1);
  const [queryParams, setQueryParams] = useState({
    taskId: localStorage.getItem("currentTaskId") || 0,
    page: 1,
    size: 1000
  });
  const [selectedTimes, setSelectedTimes] = useState(new Set());
  const [loading, setLoading] = useState(false);
  
  // 初始化时获取数据
  useEffect(() => {
    fetchData();
    fetchTeacherData();
  }, []);
  
  // 当选择的班级/教师/课程或周次变化时，获取不排课时间
  useEffect(() => {
    if (checkedList.length > 0) {
      fetchUnscheduledTimes();
    } else {
      setSelectedTimes(new Set());
    }
  }, [checkedList, currentWeek, selectedObject]);
  
  // 获取不排课时间
  const fetchUnscheduledTimes = async () => {
    if (!queryParams.taskId || checkedList.length === 0) {
      return;
    }
    
    setLoading(true);
    try {
      let res;
      if (selectedObject === "班级不排课时间") {
        res = await getClassUnscheduledAPI({
          taskId: queryParams.taskId,
          classCodes: checkedList.join(','), // 将数组转为逗号分隔的字符串
          week: currentWeek
        });
        console.log("获取班级不排课时间成功:", res.data);
      } else if (selectedObject === "教师不排课时间") {
        res = await getTeacherUnscheduledAPI({
          taskId: queryParams.taskId,
          teacherCodes: checkedList.join(','), // 将数组转为逗号分隔的字符串
          week: currentWeek
        });
        console.log("获取教师不排课时间成功:", res.data);
      } else if (selectedObject === "课程不排课时间") {
        res = await getCourseUnscheduledAPI({
          taskId: queryParams.taskId,
          courseCodes: checkedList.join(','), // 将数组转为逗号分隔的字符串
          week: currentWeek
        });
        console.log("获取课程不排课时间成功:", res.data);
      }
      
      if (res.code === 200 && Array.isArray(res.data)) {
        // 将返回的不排课时间设置到selectedTimes中
        const newSelectedTimes = new Set();
        res.data.forEach(item => {
          if (item.week === currentWeek) {
            newSelectedTimes.add(item.unscheduledTimes);
          }
        });
        setSelectedTimes(newSelectedTimes);
        console.log("设置不排课时间:", Array.from(newSelectedTimes));
      } else {
        message.error(res.message || "获取不排课时间失败");
      }
    } catch (error) {
      console.error("获取不排课时间失败:", error);
      message.error("获取不排课时间失败");
    } finally {
      setLoading(false);
    }
  };
  
  // 筛选条件
  const objectOptions = [
    { value: "班级不排课时间", label: "班级不排课时间" },
    { value: "教师不排课时间", label: "教师不排课时间" },
    { value: "课程不排课时间", label: "课程不排课时间" },
  ];
  
  // 切换对象类型时重置所有状态
  const handleObjectChange = (value) => {
    setSelectedObject(value);
    setSelectedDepartment("");
    setSelectedMajor("");
    setSelectedCampus("");
    setSelectedCourseStyle("");
    setCheckedList([]);
    setSelectedTimes(new Set());
  };
  
  // 院系选项 - 根据当前选择的对象类型获取不同数据
  const departmentOptions = useMemo(() => {
    if (selectedObject === "班级不排课时间") {
      const departments = new Set(
        (classData?.tableData || []).map((item) => item["所属院系"])
      );
      return Array.from(departments).map((dept) => ({
        value: dept,
        label: dept,
      }));
    } else {
      const departments = new Set(
        (courseData?.tableData || []).map((item) => item["所属院系"])
      );
      return Array.from(departments).map((dept) => ({
        value: dept,
        label: dept,
      }));
    }
  }, [classData, courseData, selectedObject]);
  
  // 专业/课程名称选项
  const majorOptions = useMemo(() => {
    if (selectedObject === "班级不排课时间") {
      const majors = new Set(
        (classData?.tableData || [])
          .filter((item) => item["所属院系"] === selectedDepartment)
          .map((item) => item["专业"])
      );
      return Array.from(majors).map((major) => ({
        value: major,
        label: major,
      }));
    } else if (selectedObject === "教师不排课时间") {
      const courses = new Set(
        (courseData?.tableData || [])
          .filter((item) => item["所属院系"] === selectedDepartment)
          .map((item) => item["课程名称"])
      );
      return Array.from(courses).map((course) => ({
        value: course,
        label: course,
      }));
    } else if (selectedObject === "课程不排课时间") {
      // 课程不排课时，校区选项
      const campuses = new Set(
        (courseData?.tableData || [])
          .filter((item) => item["所属院系"] === selectedDepartment)
          .map((item) => item["校区"])
      );
      return Array.from(campuses).map((campus) => ({
        value: campus,
        label: campus,
      }));
    }
    return [];
  }, [classData, courseData, selectedDepartment, selectedObject]);
  
  // 校区/课程类型选项
  const campusOptions = useMemo(() => {
    if (selectedObject === "班级不排课时间") {
      const campuses = new Set(
        (classData?.tableData || [])
          .filter((item) => 
            item["所属院系"] === selectedDepartment && 
            item["专业"] === selectedMajor
          )
          .map((item) => item["校区"])
      );
      return Array.from(campuses).map((campus) => ({
        value: campus,
        label: campus,
      }));
    } else if (selectedObject === "教师不排课时间") {
      const campuses = new Set(
        (courseData?.tableData || [])
          .filter((item) => 
            item["所属院系"] === selectedDepartment && 
            item["课程名称"] === selectedMajor
          )
          .map((item) => item["校区"])
      );
      return Array.from(campuses).map((campus) => ({
        value: campus,
        label: campus,
      }));
    } else if (selectedObject === "课程不排课时间") {
      // 课程不排课时，课程类型选项
      const courseStyles = new Set(
        (courseData?.tableData || [])
          .filter((item) => 
            item["所属院系"] === selectedDepartment && 
            item["校区"] === selectedMajor
          )
          .map((item) => item["courseStyle"])
      );
      return Array.from(courseStyles).map((style) => ({
        value: style,
        label: style,
      }));
    }
    return [];
  }, [classData, courseData, selectedDepartment, selectedMajor, selectedObject]);
  
  // 课程类型选项（仅课程不排课时使用）
  const courseStyleOptions = useMemo(() => {
    if (selectedObject === "课程不排课时间") {
      const courseNames = new Set(
        (courseData?.tableData || [])
          .filter((item) => 
            item["所属院系"] === selectedDepartment &&
            item["校区"] === selectedMajor &&
            item["courseStyle"] === selectedCampus
          )
          .map((item) => item["课程名称"])
      );
      return Array.from(courseNames).map((name) => ({
        value: name,
        label: name,
      }));
    }
    return [];
  }, [courseData, selectedDepartment, selectedMajor, selectedCampus, selectedObject]);
  
  // 当学院选择改变时，重置专业和校区选择
  const handleDepartmentChange = (value) => {
    setSelectedDepartment(value);
    setSelectedMajor("");
    setSelectedCampus("");
    setSelectedCourseStyle("");
  };
  
  // 当专业选择改变时，重置校区选择
  const handleMajorChange = (value) => {
    setSelectedMajor(value);
    setSelectedCampus("");
    setSelectedCourseStyle("");
  };
  
  // 当校区选择改变时，重置课程类型选择（仅课程不排课时）
  const handleCampusChange = (value) => {
    setSelectedCampus(value);
    if (selectedObject === "课程不排课时间") {
      setSelectedCourseStyle("");
    }
    // 当校区变化时，重新获取不排课时间
    if (value && checkedList.length > 0) {
      setTimeout(() => {
        fetchUnscheduledTimes();
      }, 300);
    }
  };
  
  // 当课程类型选择改变时（仅课程不排课时）
  const handleCourseStyleChange = (value) => {
    setSelectedCourseStyle(value);
    // 当课程类型变化时，重新获取不排课时间
    if (value && checkedList.length > 0) {
      setTimeout(() => {
        fetchUnscheduledTimes();
      }, 300);
    }
  };
  
  // 数据源
  const filteredData = useMemo(() => {
    if (selectedObject === "班级不排课时间") {
      return (classData?.tableData || []).filter(
        (item) =>
          item["所属院系"] === selectedDepartment &&
          item["专业"] === selectedMajor &&
          item["校区"] === selectedCampus
      );
    } else if (selectedObject === "教师不排课时间") {
      return (courseData?.tableData || []).filter(
        (item) =>
          item["所属院系"] === selectedDepartment &&
          item["课程名称"] === selectedMajor &&
          item["校区"] === selectedCampus
      );
    } else if (selectedObject === "课程不排课时间") {
      // 课程不排课使用courseData，但按课程编号过滤
      // selectedMajor 代表校区，selectedCampus 代表课程类型（courseStyle），selectedCourseStyle 代表课程名称
      return (courseData?.tableData || []).filter(
        (item) =>
          item["所属院系"] === selectedDepartment &&
          item["校区"] === selectedMajor &&
          item["courseStyle"] === selectedCampus &&
          (selectedCourseStyle ? item["课程名称"] === selectedCourseStyle : true)
      );
    }
    return [];
  }, [
    selectedObject,
    selectedDepartment,
    selectedMajor,
    selectedCampus,
    selectedCourseStyle,
    classData,
    courseData,
  ]);
  
  // 处理全选
  const handleCheckAll = (e) => {
    if (selectedObject === "班级不排课时间") {
      setCheckedList(
        e.target.checked ? filteredData.map((item) => item["班级编号"]) : []
      );
    } else if (selectedObject === "教师不排课时间") {
      setCheckedList(
        e.target.checked ? filteredData.map((item) => item["教师编号"]) : []
      );
    } else if (selectedObject === "课程不排课时间") {
      setCheckedList(
        e.target.checked ? filteredData.map((item) => item["courseCode"]) : []
      );
    }
  };
  
  // 处理单个选择
  const handleCheckItem = (id, checked) => {
    setCheckedList((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    );
    // 当选择变化时，如果只有一个选中项，立即获取不排课时间
    if (checked && selectedDepartment && selectedMajor && selectedCampus) {
      setTimeout(() => {
        fetchUnscheduledTimes();
      }, 300);
    }
  };
  
  // 用于转换位置到具体的时间编号
  const getTimeNumber = (row, col) => {
    return col * 8 + (row + 1);
  };
  
  // 处理单个时间段选择
  const handleTimeSelect = async (row, col, checked) => {
    const timeNumber = getTimeNumber(row, col);
    
    // 检查必要条件
    if (!selectedDepartment || !selectedMajor || !selectedCampus || checkedList.length === 0) {
      message.error('请先选择完整的筛选条件和对象');
      return;
    }
    
    // 如果当前时间段已经是不排课状态，提示用户
    if (selectedTimes.has(timeNumber) && checked) {
      message.info('该时间段已设置为不排课');
      return;
    }
  
    setLoading(true);
    try {
      if (selectedObject === "班级不排课时间") {
        // 班级不排课处理逻辑保持不变
        const selectedClasses = filteredData.filter(item => checkedList.includes(item["班级编号"]));
        const params = {
          taskId: queryParams.taskId,
          classCodes: selectedClasses.map(item => item["班级编号"]),
          classNames: selectedClasses.map(item => item["班级名称"]),
          week: currentWeek,
          unscheduledTimes: timeNumber
        };
        
        if (checked) {
          const res = await classScheduleAPI(params);
          console.log(res);
          if (res.code === 200) {
            message.success('添加成功');
            // 更新选中状态
            setSelectedTimes(prev => {
              const newSet = new Set(prev);
              newSet.add(timeNumber);
              return newSet;
            });
          } else {
            message.error(res.message || '添加失败');
          }
        } else {
          const res = await deleteClassScheduleAPI(params);
          console.log(res);
          if (res.code === 200) {
            message.success('删除成功');
            // 更新选中状态
            setSelectedTimes(prev => {
              const newSet = new Set(prev);
              newSet.delete(timeNumber);
              return newSet;
            });
          } else {
            message.error(res.message || '删除失败');
          }
        }
      } else if (selectedObject === "教师不排课时间") {
        const selectedTeachers = filteredData.filter(item => checkedList.includes(item["教师编号"]));
        const params = {
          taskId: queryParams.taskId,
          teacherCodes: selectedTeachers.map(item => item["教师编号"]),
          teacherNames: selectedTeachers.map(item => item["教师姓名"]),
          week: currentWeek,
          unscheduledTimes: timeNumber
        };
        
        if (checked) {
          const res = await teacherScheduleAPI(params);
          if (res.code === 200) {
            message.success('添加成功');
            // 更新选中状态
            setSelectedTimes(prev => {
              const newSet = new Set(prev);
              newSet.add(timeNumber);
              return newSet;
            });
          } else {
            message.error(res.message || '添加失败');
          }
        } else {
      
          const res = await deleteTeacherScheduleAPI(params);
          if (res.code === 200) {
            message.success('删除成功');
            // 更新选中状态
            setSelectedTimes(prev => {
              const newSet = new Set(prev);
              newSet.delete(timeNumber);
              return newSet;
            });
          } else {
            message.error(res.message || '删除失败');
          }
        }
      } else if (selectedObject === "课程不排课时间") {
        // 修复课程不排课处理，使用正确的属性名获取课程名称
        const selectedCourses = filteredData.filter(item => checkedList.includes(item["courseCode"]));
        const params = {
          taskId: queryParams.taskId,
          courseCodes: selectedCourses.map(item => item["courseCode"]),
          courseNames: selectedCourses.map(item => item["课程名称"]), // 修改这里，使用"课程名称"而不是"courseName"
          week: currentWeek,
          unscheduledTimes: timeNumber
        };  
        console.log(params);
        if (checked) {
          const res = await courseScheduleAPI(params);
          console.log(res);
          if (res.code === 200) {
            message.success('添加成功');
            // 更新选中状态
            setSelectedTimes(prev => {
              const newSet = new Set(prev);
              newSet.add(timeNumber);
              return newSet;
            });
          } else {
            message.error(res.message || '添加失败');
          }
        } else {
          const res = await deleteCourseScheduleAPI(params);
          if (res.code === 200) {
            message.success('删除成功');
            // 更新选中状态
            setSelectedTimes(prev => {
              const newSet = new Set(prev);
              newSet.delete(timeNumber);
              return newSet;
            });
          } else {
            message.error(res.message || '删除失败');
          }
        }
      }
    } catch (error) {
      console.error('操作失败:', error);
      message.error('操作失败');
    } finally {
      setLoading(false);
    }
  };
  
  // 将fetchData和fetchTeacherData提取到组件级别
  const fetchData = async () => {
    try {
      const res = await getClassInfoAPI(queryParams)
      if(res.data?.rows) {
        setClassData({
          tableData: res.data.rows.map(item => ({
            "班级编号": item.classCode,
            "班级名称": item.className,
            "所属院系": item.faculty,
            "专业": item.major,
            "校区": item.campus,
            "人数": item.classNumber
          })),
          columns: ["班级编号", "班级名称", "所属院系", "专业", "校区", "人数"].map(key => ({
            title: key,
            dataIndex: key,
            key: key
          }))
        })
      }
    } catch (error) {
      console.error('获取班级信息失败:', error)
      message.error('获取班级信息失败')
    }
  }
  
  const fetchTeacherData = async () => {
    try {
      const res = await getTeacherInfoAPI(queryParams)
      if(res.data?.rows) {
        setCourseData({
          tableData: res.data.rows.map(item => ({
            "教师编号": item.teacherCode,
            "教师姓名": item.teacherName,
            "所属院系": item.courseFaculty,
            "课程名称": item.courseName,
            "校区": item.courseCampus,
            "courseCode": item.courseCode,
            "courseStyle": item.courseStyle
          })),
          columns: ["教师编号", "教师姓名", "所属院系", "课程名称", "校区"].map(key => ({
            title: key,
            dataIndex: key,
            key: key
          }))
        })
      }
    } catch(error) {
      console.error('获取教师信息失败:', error)
      message.error('获取教师信息失败')
    }
  }

  // 添加下载模板函数
  const handleDownloadTemplate = async () => {
    try {
      const res = await downloadUnscheduledTemplateAPI({
        taskId: queryParams.taskId
      });
      
      // 创建Blob对象
      const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      
      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `不排课时间模板_${selectedObject}_${new Date().getTime()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      
      // 清理
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
      message.success('模板下载成功');
    } catch (error) {
      console.error('下载不排课模板失败:', error);
      message.error('下载不排课模板失败');
    }
  };
  
  // 处理上传成功
  const handleUploadSuccess = (data) => {
    message.success('上传成功，数据已更新');
    // 刷新数据
    if (selectedObject === "班级不排课时间") {
      fetchData();
    } else {
      fetchTeacherData();
    }
    // 刷新不排课时间
    fetchUnscheduledTimes();
  };

  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <div className="flex gap-4 mb-4">
        {/* 左侧选择区域 */}
        <div className="w-[150px] border rounded-lg">
          <Select
            value={selectedObject}
            onChange={handleObjectChange}
            style={{ width: 150 }}
            options={objectOptions}
          />
          <FilterList
            data={filteredData}
            checkedList={checkedList}
            onCheckAll={handleCheckAll}
            onCheckItem={handleCheckItem}
            idField={selectedObject === "班级不排课时间" 
              ? "班级编号" 
              : selectedObject === "教师不排课时间"
                ? "教师编号"
                : "courseCode"
            }
            nameField={selectedObject === "班级不排课时间" 
              ? "班级名称" 
              : selectedObject === "教师不排课时间"
                ? "教师姓名"
                : "课程名称"
            }
          />
        </div>
  
        {/* 右侧表格区域 */}
        <div className="flex-1">
          <Space className="mb-4">
            <Select
              value={selectedDepartment}
              onChange={handleDepartmentChange}
              style={{ width: 150 }}
              options={departmentOptions}
              placeholder="请选择院系"
              allowClear
            />
            {selectedObject === "课程不排课时间" ? (
              // 课程不排课时，第二个选择框为校区
              <Select
                value={selectedMajor}
                onChange={handleMajorChange}
                style={{ width: 150 }}
                options={majorOptions}
                placeholder="请选择校区"
                disabled={!selectedDepartment}
                allowClear
              />
            ) : (
              // 班级不排课和教师不排课时，第二个选择框为专业或课程
              <Select
                value={selectedMajor}
                onChange={handleMajorChange}
                style={{ width: 150 }}
                options={majorOptions}
                placeholder={selectedObject === "班级不排课时间" ? "请选择专业" : "请选择课程"}
                disabled={!selectedDepartment}
                allowClear
              />
            )}
            {selectedObject === "课程不排课时间" ? (
              // 课程不排课时，第三个选择框为课程类型
              <Select
                value={selectedCampus}
                onChange={handleCampusChange}
                style={{ width: 150 }}
                options={campusOptions}
                placeholder="请选择课程类型"
                disabled={!selectedMajor}
                allowClear
              />
            ) : (
              // 班级不排课和教师不排课时，第三个选择框为校区
              <Select
                value={selectedCampus}
                onChange={handleCampusChange}
                style={{ width: 150 }}
                options={campusOptions}
                placeholder="请选择校区"
                disabled={!selectedMajor}
                allowClear
              />
            )}
            
            <Space.Compact style={{ display: 'flex' }}>
              <span style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                padding: '0 8px', 
                border: '1px solid #d9d9d9',
                borderRight: 'none',
                borderTopLeftRadius: '6px',
                borderBottomLeftRadius: '6px',
                background: '#fafafa'
              }}>
                第
              </span>
              <InputNumber
                min={1}
                max={20}
                value={currentWeek}
                onChange={(value) => {
                  setCurrentWeek(value);
                  // 当周次变化时，重新获取不排课时间
                  if (checkedList.length > 0) {
                    setTimeout(() => {
                      fetchUnscheduledTimes();
                    }, 300);
                  }
                }}
                style={{ width: 80, borderRadius: 0 }}
              />
              <span style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                padding: '0 8px', 
                border: '1px solid #d9d9d9',
                borderLeft: 'none',
                borderTopRightRadius: '6px',
                borderBottomRightRadius: '6px',
                background: '#fafafa'
              }}>
                周
              </span>
            </Space.Compact>
          </Space>
          
          <Space className="mb-4">
            <Button 
              type="primary"
              icon={<DownloadOutlined />}
              onClick={handleDownloadTemplate}
            >
              下载不排课模板
            </Button>
            
            <Uploading 
              onUploadSuccess={handleUploadSuccess} 
              uploadAPI={(taskId, file) => {
                return uploadUnscheduledExcelAPI({
                  taskId: queryParams.taskId || 0,
                  file: file
                });
              }}
            />
          </Space>

          {/* 表格标题添加周数显示 */}
          <div className="text-center mb-2 font-bold">
            第{currentWeek}周课程安排
          </div>
          
          {/* 表格部分 */}
          <div className="grid grid-cols-8 gap-px bg-gray-200 border">
            <div className="bg-white p-2 text-center"></div>
            {["一", "二", "三", "四", "五", "六", "七"].map((day) => (
              <div key={day} className="bg-white p-2 text-center font-bold">
                {day}
              </div>
            ))}
            {[...Array(8)].map((_, rowIndex) => (
              <React.Fragment key={rowIndex}>
                <div className="bg-white p-2 text-center">{rowIndex + 1}</div>
                {[...Array(7)].map((_, colIndex) => {
                  const timeNumber = getTimeNumber(rowIndex, colIndex);
                  const isChecked = selectedTimes.has(timeNumber);
                  return (
                    <div key={colIndex} className={`bg-white p-2 text-center ${isChecked ? 'bg-gray-100' : ''}`}>
                      <Checkbox
                        checked={isChecked}
                        onChange={(e) => handleTimeSelect(rowIndex, colIndex, e.target.checked)}
                        disabled={loading || checkedList.length === 0}
                      />
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
                 {/* 添加提示信息 */}
          {checkedList.length > 0 && selectedTimes.size > 0 && (
            <div className="mt-4 text-gray-500">
              已选择 {selectedTimes.size} 个不排课时间段
            </div>
          )}
          {checkedList.length === 0 && (
            <div className="mt-4 text-gray-500">
              请先选择{
                selectedObject === "班级不排课时间" 
                  ? "班级" 
                  : selectedObject === "教师不排课时间"
                    ? "教师"
                    : "课程"
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimeConstrant;