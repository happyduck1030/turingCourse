import React, { useEffect, useState, useMemo } from "react";
import { Table, Button, message, Modal, Tabs, Form, Select, Input, Descriptions, Space } from "antd";
import useScheduleStore from "../../../stores/modules/scheduleStore";
import { getRoomInfoAPI, getTeacherInfoAPI, getClassInfoAPI } from "../../../apis/info";
import { bindCourseToRoomAPI, bindClassToRoomAPI, unbindCourseToRoomAPI, unbindClassToRoomAPI } from "../../../apis/fixClass";
import Uploading from "@/components/Uploading/index";

const { TabPane } = Tabs;

const FixedRoom = () => {
  const { taskData, setTaskData } = useScheduleStore();
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [courseList, setCourseList] = useState([]);
  const [classList, setClassList] = useState([]);
  const [bindLoading, setBindLoading] = useState(false);
  const [courseForm] = Form.useForm();
  const [classForm] = Form.useForm();
  
  // 添加课程和班级筛选状态
  const [courseDepartments, setCourseDepartments] = useState([]);
  const [courseTypes, setCourseTypes] = useState([]);
  const [classDepartments, setClassDepartments] = useState([]);
  const [classMajors, setClassMajors] = useState([]);
  const [selectedCourseDepartment, setSelectedCourseDepartment] = useState('');
  const [selectedCourseType, setSelectedCourseType] = useState('');
  const [selectedClassDepartment, setSelectedClassDepartment] = useState('');
  const [selectedClassMajor, setSelectedClassMajor] = useState('');
  const [courseSearchText, setCourseSearchText] = useState('');
  const [classSearchText, setClassSearchText] = useState('');
  
  // 添加原始课程和班级数据状态，用于筛选
  const [originalCourseList, setOriginalCourseList] = useState([]);
  const [originalClassList, setOriginalClassList] = useState([]);
  
  const [queryParams] = useState({
    taskId: 0,
    page: 1,
    size: 1000
  });
  
  // 添加筛选状态
  const [roomData, setRoomData] = useState([]);
  const [selectedCampus, setSelectedCampus] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState('');
  const [searchText, setSearchText] = useState('');

  // 获取教室信息
  const fetchClassroomInfo = async () => {
    setLoading(true);
    try {
      const taskId = localStorage.getItem("currentTaskId") || "";
      if (!taskId) {
        message.warning('请先创建排课任务');
        setLoading(false);
        return;
      }
      const res = await getRoomInfoAPI({ taskId });
      if (res.code === 200 && res.data?.rows) {
        console.log('获取到的教室数据:', res.data.rows);
        
        // 处理数据，移除不需要显示的字段，添加自定义显示
        const processedData = res.data.rows.map(item => ({
          ...item,
          level: `${item.level}楼`,
          // 根据是否有classCode或courseCode判断状态
          status: (item.classCode || item.courseCode) ? '占用' : '空闲',
          studentMaxNumber: `${item.studentMaxNumber}人`
        }));

        // 先设置原始数据
        setRoomData(processedData);

        // 获取课程和班级信息，以便显示正确的占用信息
       

        // 设置表格列配置
        const columns = [
          {
            title: '校区',
            dataIndex: 'campus',
            key: 'campus',
          },
          {
            title: '教学楼',
            dataIndex: 'teachingBuilding',
            key: 'teachingBuilding',
          },
          {
            title: '楼层',
            dataIndex: 'level',
            key: 'level',
          },
          {
            title: '教室编号',
            dataIndex: 'classroomCode',
            key: 'classroomCode',
          },
          {
            title: '教室名称',
            dataIndex: 'classroomName',
            key: 'classroomName',
          },
          {
            title: '教室类型',
            dataIndex: 'classroomType',
            key: 'classroomType',
          },
          {
            title: '最大容纳人数',
            dataIndex: 'studentMaxNumber',
            key: 'studentMaxNumber',
          },
          {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (text, record) => {
              // 直接使用API返回的数据判断状态，不依赖本地状态
              if (record.courseCode || record.classCode) {
                let occupiedInfo = '';
                if (record.courseCode) {
                  const course = originalCourseList.find(c => c.courseCode === record.courseCode);
                  occupiedInfo = course ? `课程: ${course.label}` : `课程代码: ${record.courseCode}`;
                } else if (record.classCode) {
                  const classInfo = originalClassList.find(c => c.classCode === record.classCode);
                  occupiedInfo = classInfo ? `班级: ${classInfo.label}` : `班级代码: ${record.classCode}`;
                }
                return (
                  <span className="text-red-500" title={occupiedInfo}>
                    占用
                  </span>
                );
              }
              return <span className="text-green-500">空闲</span>;
            }
          },
          {
            title: '操作',
            key: 'action',
            render: (_, record) => (
              <Button 
                type="primary" 
                size="small"
                onClick={() => handleBindClick(record)}
              >
                绑定
              </Button>
            )
          }
        ].map(col => ({
          ...col,
          width: 120,
          align: "center",
          ellipsis: true,
        }));

        // 更新表格数据
        setTaskData({
          tableData: processedData,
          columns: columns,
        });
      } else {
        message.error(res.message || '获取教室信息失败');
      }
    } catch (error) {
      console.error('获取教室信息失败:', error);
      message.error('获取教室信息失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取课程信息
  const fetchCourseData = async (additionalParams = {}) => {
    try {
      const taskId = localStorage.getItem("currentTaskId") || "";
      if (!taskId) {
        message.warning('请先创建排课任务');
        return;
      }
      const res = await getTeacherInfoAPI({
        taskId,
        page: 1,
        size: 1000,
        ...additionalParams
      });
      if (res.code === 200 && res.data?.rows) {
        // 获取唯一课程，保留原始ID
        const uniqueCourses = Array.from(
          new Set(res.data.rows.map((item) => item.courseName))
        ).map(courseName => {
          const course = res.data.rows.find(item => item.courseName === courseName);
          return {
            label: courseName,
            value: course.courseCode,
            courseCode: course.courseCode,
            courseFaculty: course.courseFaculty || '未知学院',
            courseType: course.courseType || '未知类型',
            id: course.id, // 保存原始ID
          };
        });
        
        // 保存原始数据用于筛选
        setOriginalCourseList(uniqueCourses);
        // 只传递 label 和 value 给 Select，避免 React 警告
        setCourseList(uniqueCourses.map(item => ({
          label: item.label,
          value: item.value
        })));
        
        // 提取学院和课程类型选项
        const departments = Array.from(new Set(uniqueCourses.map(item => item.courseFaculty)));
        const types = Array.from(new Set(uniqueCourses.map(item => item.courseType)));
        
        setCourseDepartments(departments.map(dept => ({ label: dept, value: dept })));
        setCourseTypes(types.map(type => ({ label: type, value: type })));
      }
    } catch (error) {
      console.error('获取课程信息失败:', error);
      message.error('获取课程信息失败');
    }
  };

  // 获取班级信息
  const fetchClassData = async (additionalParams = {}) => {
    try {
      const taskId = localStorage.getItem("currentTaskId") || "";
      if (!taskId) {
        message.warning('请先创建排课任务');
        return;
      }
      const res = await getClassInfoAPI({
        taskId,
        page: 1,
        size: 1000,
        ...additionalParams
      });
      if (res.code === 200 && res.data?.rows) {
        const classes = res.data.rows.map(item => ({
          label: item.className,
          value: item.classCode,
          classCode: item.classCode,
          faculty: item.faculty || '未知学院',
          major: item.major || '未知专业',
          campus: item.campus || '未知校区',
          id: item.id, // 保存原始ID
        }));
        
        // 保存原始数据用于筛选
        setOriginalClassList(classes);
        // 只传递 label 和 value 给 Select，避免 React 警告
        setClassList(classes.map(item => ({
          label: item.label,
          value: item.value
        })));
        
        // 提取学院和专业选项
        const departments = Array.from(new Set(classes.map(item => item.faculty)));
        const majors = Array.from(new Set(classes.map(item => item.major)));
        
        setClassDepartments(departments.map(dept => ({ label: dept, value: dept })));
        setClassMajors(majors.map(major => ({ label: major, value: major })));
      }
    } catch (error) {
      console.error('获取班级信息失败:', error);
      message.error('获取班级信息失败');
    }
  };

  // 点击绑定按钮
  const handleBindClick = (record) => {
    setSelectedRoom(record);
    setModalVisible(true);
    courseForm.resetFields();
    classForm.resetFields();
    
    // 重置筛选条件
    setSelectedCourseDepartment('');
    setSelectedCourseType('');
    setSelectedClassDepartment('');
    setSelectedClassMajor('');
    setCourseSearchText('');
    setClassSearchText('');
    
    // 获取课程和班级数据
    fetchCourseData();
    fetchClassData();
  };

  // 筛选课程
  const filterCourses = () => {
    if (!originalCourseList.length) return;
    
    let filtered = [...originalCourseList];
    
    if (selectedCourseDepartment) {
      filtered = filtered.filter(item => item.courseFaculty === selectedCourseDepartment);
    }
    
    if (selectedCourseType) {
      filtered = filtered.filter(item => item.courseType === selectedCourseType);
    }
    
    if (courseSearchText) {
      filtered = filtered.filter(item => 
        item.label.toLowerCase().includes(courseSearchText.toLowerCase())
      );
    }
    
    // 只传递 label 和 value 给 Select，避免 React 警告
    setCourseList(filtered.map(item => ({
      label: item.label,
      value: item.value
    })));
  };
  
  // 筛选班级
  const filterClasses = () => {
    if (!originalClassList.length) return;
    
    let filtered = [...originalClassList];
    
    if (selectedClassDepartment) {
      filtered = filtered.filter(item => item.faculty === selectedClassDepartment);
    }
    
    if (selectedClassMajor) {
      filtered = filtered.filter(item => item.major === selectedClassMajor);
    }
    
    if (classSearchText) {
      filtered = filtered.filter(item => 
        item.label.toLowerCase().includes(classSearchText.toLowerCase())
      );
    }
    
    // 只传递 label 和 value 给 Select，避免 React 警告
    setClassList(filtered.map(item => ({
      label: item.label,
      value: item.value
    })));
  };
  
  // 在弹窗中显示占用信息
  const renderOccupancyInfo = () => {
    if (!selectedRoom) return null;
    
    if (selectedRoom.courseCode) {
      // 查找课程名称
      const course = originalCourseList.find(c => c.courseCode === selectedRoom.courseCode);
      const courseName = course ? course.label : selectedRoom.courseCode;
      
      return (
        <Descriptions.Item label="占用课程" span={3}>
          <span className="text-red-500">{courseName}</span>
          <Button 
            type="primary" 
            danger 
            size="small" 
            onClick={handleUnbindCourse} 
            style={{ 
              marginLeft: '10px',
              borderRadius: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              boxShadow: '0 2px 0 rgba(220, 38, 38, 0.1)'
            }}
            icon={<span className="anticon" style={{ marginRight: '4px' }}>
              <svg viewBox="64 64 896 896" focusable="false" data-icon="disconnect" width="1em" height="1em" fill="currentColor" aria-hidden="true">
                <path d="M832.6 191.4c-84.6-84.6-221.5-84.6-306 0l-96.9 96.9 51 51 96.9-96.9c53.8-53.8 144.6-59.5 204 0 59.5 59.5 53.8 150.2 0 204l-96.9 96.9 51.1 51.1 96.9-96.9c84.4-84.6 84.4-221.5-.1-306.1zM446.5 781.6c-53.8 53.8-144.6 59.5-204 0-59.5-59.5-53.8-150.2 0-204l96.9-96.9-51.1-51.1-96.9 96.9c-84.6 84.6-84.6 221.5 0 306s221.5 84.6 306 0l96.9-96.9-51-51-96.8 97z"></path>
                <path d="M260.3 209.4a8.03 8.03 0 00-11.3 0L209.4 249a8.03 8.03 0 000 11.3l554.4 554.4c3.1 3.1 8.2 3.1 11.3 0l39.6-39.6c3.1-3.1 3.1-8.2 0-11.3L260.3 209.4z"></path>
              </svg>
            </span>}
          >
            解除绑定
          </Button>
        </Descriptions.Item>
      );
    }
    
    if (selectedRoom.classCode) {
      // 查找班级名称
      const classInfo = originalClassList.find(c => c.classCode === selectedRoom.classCode);
      const className = classInfo ? classInfo.label : selectedRoom.classCode;
      
      return (
        <Descriptions.Item label="占用班级" span={3}>
          <span className="text-red-500">{className}</span>
          <Button 
            type="primary" 
            danger 
            size="small" 
            onClick={handleUnbindClass} 
            style={{ 
              marginLeft: '10px',
              borderRadius: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              boxShadow: '0 2px 0 rgba(220, 38, 38, 0.1)'
            }}
            icon={<span className="anticon" style={{ marginRight: '4px' }}>
              <svg viewBox="64 64 896 896" focusable="false" data-icon="disconnect" width="1em" height="1em" fill="currentColor" aria-hidden="true">
                <path d="M832.6 191.4c-84.6-84.6-221.5-84.6-306 0l-96.9 96.9 51 51 96.9-96.9c53.8-53.8 144.6-59.5 204 0 59.5 59.5 53.8 150.2 0 204l-96.9 96.9 51.1 51.1 96.9-96.9c84.4-84.6 84.4-221.5-.1-306.1zM446.5 781.6c-53.8 53.8-144.6 59.5-204 0-59.5-59.5-53.8-150.2 0-204l96.9-96.9-51.1-51.1-96.9 96.9c-84.6 84.6-84.6 221.5 0 306s221.5 84.6 306 0l96.9-96.9-51-51-96.8 97z"></path>
                <path d="M260.3 209.4a8.03 8.03 0 00-11.3 0L209.4 249a8.03 8.03 0 000 11.3l554.4 554.4c3.1 3.1 8.2 3.1 11.3 0l39.6-39.6c3.1-3.1 3.1-8.2 0-11.3L260.3 209.4z"></path>
              </svg>
            </span>}
          >
            解除绑定
          </Button>
        </Descriptions.Item>
      );
    }
    
    return null;
  };
  
  // 添加解除课程绑定的函数
  const handleUnbindCourse = async () => {
    try {
      // 查找正确的课程ID
      const courseInfo = originalCourseList.find(c => c.courseCode === selectedRoom.courseCode);
      if (!courseInfo) {
        message.error('未找到对应课程信息，请刷新后重试');
        return;
      }
      
      const params = {
        id: courseInfo.id, // 使用课程的ID
        classroomCode: selectedRoom.classroomCode
      };
      
      Modal.confirm({
        title: '确认解除绑定',
        content: '确定要解除该课程与教室的绑定关系吗？',
        onOk: async () => {
          console.log('解除课程绑定参数:', params);
          const res = await unbindCourseToRoomAPI(params);
          console.log('解除课程绑定结果:', res);
          if (res.code === 200) {
            message.success('解除课程绑定成功');
            setModalVisible(false);
            
            // 完全重置状态，避免使用缓存数据
            setSelectedRoom(null);
            setOriginalCourseList([]);
            setOriginalClassList([]);
            setCourseList([]);
            setClassList([]);
            setRoomData([]); // 清空教室数据缓存
            
            // 直接调用fetchClassroomInfo()来刷新数据，与绑定操作保持一致
            setTimeout(() => {
                fetchClassroomInfo();
            }, 1000);
          
          } else {
            message.error(res.message || '解除课程绑定失败');
          }
        }
      });
    } catch (error) {
      console.error('解除课程绑定失败:', error);
      message.error('解除课程绑定失败');
    }
  };
  
  // 添加解除班级绑定的函数
  const handleUnbindClass = async () => {
    try {
      // 查找正确的班级ID
      const classInfo = originalClassList.find(c => c.classCode === selectedRoom.classCode);
      if (!classInfo) {
        message.error('未找到对应班级信息，请刷新后重试');
        return;
      }
      
      const params = {
        id: classInfo.id, // 使用班级的ID
        classroomCode: selectedRoom.classroomCode
      };
      
      Modal.confirm({
        title: '确认解除绑定',
        content: '确定要解除该班级与教室的绑定关系吗？',
        onOk: async () => {
          console.log('解除班级绑定参数:', params);
          const res = await unbindClassToRoomAPI(params);
          console.log('解除班级绑定结果:', res);
          if (res.code === 200) {
            message.success('解除班级绑定成功');
            setModalVisible(false);
            
            // 完全重置状态，避免使用缓存数据
            setSelectedRoom(null);
            setOriginalCourseList([]);
            setOriginalClassList([]);
            setCourseList([]);
            setClassList([]);
            setRoomData([]); // 清空教室数据缓存
            
            // 直接调用fetchClassroomInfo()来刷新数据，与绑定操作保持一致
            setTimeout(() => {
                fetchClassroomInfo();
            }, 1000);
           
          } else {
            message.error(res.message || '解除班级绑定失败');
          }
        }
      });
    } catch (error) {
      console.error('解除班级绑定失败:', error);
      message.error('解除班级绑定失败');
    }
  };
  
  // 监听课程筛选条件变化
  useEffect(() => {
    filterCourses();
  }, [selectedCourseDepartment, selectedCourseType, courseSearchText, originalCourseList]);
  
  // 监听班级筛选条件变化
  useEffect(() => {
    filterClasses();
  }, [selectedClassDepartment, selectedClassMajor, classSearchText, originalClassList]);

  // 重置课程筛选
  const resetCourseFilters = () => {
    setSelectedCourseDepartment('');
    setSelectedCourseType('');
    setCourseSearchText('');
    if (originalCourseList.length) {
      // 只传递 label 和 value 给 Select，避免 React 警告
      setCourseList(originalCourseList.map(item => ({
        label: item.label,
        value: item.value
      })));
    }
    courseForm.resetFields(['courseCode']);
  };
  
  // 重置班级筛选
  const resetClassFilters = () => {
    setSelectedClassDepartment('');
    setSelectedClassMajor('');
    setClassSearchText('');
    if (originalClassList.length) {
      // 只传递 label 和 value 给 Select，避免 React 警告
      setClassList(originalClassList.map(item => ({
        label: item.label,
        value: item.value
      })));
    }
    classForm.resetFields(['classCode']);
  };

  // 绑定课程到教室
  // 修改绑定课程到教室的函数，先检查是否需要解除绑定
  const handleBindCourse = async (values) => {
    setBindLoading(true);
    try {
      // 如果教室已被占用，先解除绑定
      if (selectedRoom.courseCode || selectedRoom.classCode) {
        if (selectedRoom.courseCode) {
          const courseInfo = originalCourseList.find(c => c.courseCode === selectedRoom.courseCode);
          if (courseInfo) {
            await unbindCourseToRoomAPI({
              id: courseInfo.id, // 使用课程的ID
              classroomCode: selectedRoom.classroomCode
            });
          }
        } else if (selectedRoom.classCode) {
          const classInfo = originalClassList.find(c => c.classCode === selectedRoom.classCode);
          if (classInfo) {
            await unbindClassToRoomAPI({
              id: classInfo.id, // 使用班级的ID
              classroomCode: selectedRoom.classroomCode
            });
          }
        }
      }
      
      const taskId = localStorage.getItem("currentTaskId") || "";
      if (!taskId) {
        message.warning('请先创建排课任务');
        setBindLoading(false);
        return;
      }
      
      const params = {
        taskId,
        classroomCode: selectedRoom.classroomCode,
        courseCode: values.courseCode
      };
      console.log('绑定课程到教室参数:', params);
      const res = await bindCourseToRoomAPI(params);
      console.log('绑定课程到教室结果:', res);
      if (res.code === 200) {
        message.success('课程绑定教室成功');
        setModalVisible(false);
        fetchClassroomInfo(); // 刷新教室列表
      } else {
        message.error(res.message || '课程绑定教室失败');
      }
    } catch (error) {
      console.error('课程绑定教室失败:', error);
      message.error('课程绑定教室失败');
    } finally {
      setBindLoading(false);
    }
  };

  // 绑定班级到教室
  // 修改绑定班级到教室的函数，先检查是否需要解除绑定
  const handleBindClass = async (values) => {
    setBindLoading(true);
    try {
      // 如果教室已被占用，先解除绑定
      if (selectedRoom.courseCode || selectedRoom.classCode) {
        if (selectedRoom.courseCode) {
          const courseInfo = originalCourseList.find(c => c.courseCode === selectedRoom.courseCode);
          if (courseInfo) {
            await unbindCourseToRoomAPI({
              id: courseInfo.id, // 使用课程的ID
              classroomCode: selectedRoom.classroomCode
            });
          }
        } else if (selectedRoom.classCode) {
          const classInfo = originalClassList.find(c => c.classCode === selectedRoom.classCode);
          if (classInfo) {
            await unbindClassToRoomAPI({
              id: classInfo.id, // 使用班级的ID
              classroomCode: selectedRoom.classroomCode
            });
          }
        }
      }
      
      const taskId = localStorage.getItem("currentTaskId") || "";
      if (!taskId) {
        message.warning('请先创建排课任务');
        setBindLoading(false);
        return;
      }
      
      const params = {
        taskId,
        classroomCode: selectedRoom.classroomCode,
        classCode: values.classCode
      };
      
      const res = await bindClassToRoomAPI(params);
      console.log('绑定班级到教室参数:', params);
      console.log('绑定班级到教室结果:', res.data);
      if (res.code === 200) {
        message.success('班级绑定教室成功');
        setModalVisible(false);
        fetchClassroomInfo(); // 刷新教室列表
      } else {
        message.error(res.message || '班级绑定教室失败');
      }
    } catch (error) {
      console.error('班级绑定教室失败:', error);
      message.error('班级绑定教室失败');
    } finally {
      setBindLoading(false);
    }
  };

  // 组件加载时获取教室信息
  useEffect(() => {
    fetchClassroomInfo();
  }, []);

  // 清空数据
  const handleClearData = () => {
    setTaskData({
      tableData: [],
      columns: [],
    });
    setRoomData([]);
    setSelectedCampus('');
    setSelectedBuilding('');
    setSearchText('');
    message.success("数据已清空");
  };

  // 重置筛选条件
  const handleResetFilters = () => {
    setSelectedCampus('');
    setSelectedBuilding('');
    setSearchText('');
    
    if (roomData.length > 0) {
      setTaskData({
        ...taskData,
        tableData: roomData
      });
    }
  };

  // 校区选项
  const campusOptions = useMemo(() => {
    if (!roomData || roomData.length === 0) return [];
    const campuses = new Set(roomData.map(item => item.campus).filter(Boolean));
    return Array.from(campuses).map(campus => ({
      label: campus,
      value: campus
    }));
  }, [roomData]);

  // 教学楼选项，根据选择的校区筛选
  const buildingOptions = useMemo(() => {
    if (!roomData || roomData.length === 0) return [];
    let filteredData = roomData;
    if (selectedCampus) {
      filteredData = filteredData.filter(item => item.campus === selectedCampus);
    }
    
    const buildings = new Set(filteredData.map(item => item.teachingBuilding).filter(Boolean));
    return Array.from(buildings).map(building => ({
      label: building,
      value: building
    }));
  }, [roomData, selectedCampus]);

  // 筛选教室数据
  useEffect(() => {
    if (roomData.length === 0) return;
    
    let filteredData = [...roomData];
    
    // 按校区筛选
    if (selectedCampus) {
      filteredData = filteredData.filter(item => item.campus === selectedCampus);
    }
    
    // 按教学楼筛选
    if (selectedBuilding) {
      filteredData = filteredData.filter(item => item.teachingBuilding === selectedBuilding);
    }
    
    // 按搜索文本筛选（教室名称或编号）
    if (searchText) {
      filteredData = filteredData.filter(item => 
        item.classroomName.toLowerCase().includes(searchText.toLowerCase()) ||
        item.classroomCode.toLowerCase().includes(searchText.toLowerCase())
      );
    }
    
    setTaskData({
      ...taskData,
      tableData: filteredData
    });
  }, [roomData, selectedCampus, selectedBuilding, searchText]);

  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <div className="flex flex-wrap gap-4 mb-4 items-center">
        <Button
          type="primary"
          onClick={fetchClassroomInfo}
          loading={loading}
        >
          刷新数据
        </Button>
        <Button
          danger
          onClick={handleClearData}
          style={{ width: "86px", height: "32px" }}
        >
          清空数据
        </Button>
        
        {/* 筛选区域 */}
        <Space size="middle">
          <Select
            placeholder="选择校区"
            style={{ width: 150 }}
            value={selectedCampus}
            onChange={(value) => {
              setSelectedCampus(value);
              setSelectedBuilding(''); // 重置教学楼选择
            }}
            allowClear
            options={campusOptions}
          />
          
          <Select
            placeholder="选择教学楼"
            style={{ width: 180 }}
            value={selectedBuilding}
            onChange={(value) => setSelectedBuilding(value)}
            allowClear
            options={buildingOptions}
            disabled={!selectedCampus}
          />
          
          <Input.Search
            placeholder="搜索教室名称/编号"
            style={{ width: 200 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onSearch={(value) => setSearchText(value)}
            allowClear
          />
          
          <Button onClick={handleResetFilters}>重置筛选</Button>
        </Space>
      </div>
      
      {taskData?.tableData?.length > 0 && (
        <div className="flex-1 overflow-auto">
          <Table
            loading={loading}
            columns={taskData.columns}
            dataSource={taskData.tableData}
            scroll={{ x: "max-content", y: 400 }}
            bordered
            rowKey={(record) => record._id || record.classroomCode || record.id || Math.random().toString(36).substr(2)}
            pagination={{
              placement: "bottomCenter",
              pageSize: 10,
            }}
          />
        </div>
      )}

      {/* 绑定弹窗 */}
      <Modal
        title="绑定教室"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedRoom && (
          <>
            <Descriptions title="教室信息" bordered className="mb-4">
              <Descriptions.Item label="教室名称" span={3}>{selectedRoom.classroomName}</Descriptions.Item>
              <Descriptions.Item label="教室编号">{selectedRoom.classroomCode}</Descriptions.Item>
              <Descriptions.Item label="教室类型">{selectedRoom.classroomType}</Descriptions.Item>
              <Descriptions.Item label="所在楼层">{selectedRoom.level}</Descriptions.Item>
              <Descriptions.Item label="教学楼">{selectedRoom.teachingBuilding}</Descriptions.Item>
              <Descriptions.Item label="校区">{selectedRoom.campus}</Descriptions.Item>
              <Descriptions.Item label="最大容纳人数">{selectedRoom.studentMaxNumber}</Descriptions.Item>
              <Descriptions.Item label="状态" span={3}>
                <span className={selectedRoom.classCode || selectedRoom.courseCode ? 'text-red-500' : 'text-green-500'}>
                  {selectedRoom.classCode || selectedRoom.courseCode ? '占用' : '空闲'}
                </span>
              </Descriptions.Item>
              {renderOccupancyInfo()}
            </Descriptions>

            {/* 如果教室已被占用，显示警告信息 */}
            {(selectedRoom.classCode || selectedRoom.courseCode) && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-yellow-600">
                  <strong>注意：</strong> 该教室已被占用。如果继续绑定，将会覆盖当前的绑定关系。
                </p>
              </div>
            )}

            <Tabs defaultActiveKey="course">
              <TabPane tab="绑定课程" key="course">
                {/* 课程筛选区域 */}
                <div className="mb-4 flex flex-wrap gap-3 items-center">
                  <Select
                    placeholder="选择学院"
                    style={{ width: 180 }}
                    value={selectedCourseDepartment}
                    onChange={(value) => {
                      setSelectedCourseDepartment(value);
                      courseForm.resetFields(['courseCode']);
                    }}
                    allowClear
                    options={courseDepartments}
                  />
                  
                  <Select
                    placeholder="选择课程类型"
                    style={{ width: 180 }}
                    value={selectedCourseType}
                    onChange={(value) => {
                      setSelectedCourseType(value);
                      courseForm.resetFields(['courseCode']);
                    }}
                    allowClear
                    options={courseTypes}
                  />
                  
                  <Input.Search
                    placeholder="搜索课程名称"
                    style={{ width: 200 }}
                    value={courseSearchText}
                    onChange={(e) => setCourseSearchText(e.target.value)}
                    onSearch={(value) => setCourseSearchText(value)}
                    allowClear
                  />
                  
                  <Button onClick={resetCourseFilters}>重置筛选</Button>
                </div>
                
                <Form
                  form={courseForm}
                  layout="vertical"
                  onFinish={handleBindCourse}
                >
                  <Form.Item
                    name="courseCode"
                    label="选择课程"
                    rules={[{ required: true, message: '请选择课程' }]}
                  >
                    <Select
                      showSearch
                      placeholder="请选择课程"
                      options={courseList}
                      filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      notFoundContent={courseList.length === 0 ? "没有符合条件的课程" : null}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" htmlType="submit" loading={bindLoading}>
                      确认绑定
                    </Button>
                  </Form.Item>
                </Form>
              </TabPane>
              <TabPane tab="绑定班级" key="class">
                {/* 班级筛选区域 */}
                <div className="mb-4 flex flex-wrap gap-3 items-center">
                  <Select
                    placeholder="选择学院"
                    style={{ width: 180 }}
                    value={selectedClassDepartment}
                    onChange={(value) => {
                      setSelectedClassDepartment(value);
                      // 重置专业选择
                      if (value !== selectedClassDepartment) {
                        setSelectedClassMajor('');
                      }
                      classForm.resetFields(['classCode']);
                    }}
                    allowClear
                    options={classDepartments}
                  />
                  
                  <Select
                    placeholder="选择专业"
                    style={{ width: 180 }}
                    value={selectedClassMajor}
                    onChange={(value) => {
                      setSelectedClassMajor(value);
                      classForm.resetFields(['classCode']);
                    }}
                    allowClear
                    options={classMajors.filter(major => 
                      !selectedClassDepartment || 
                      originalClassList.some(cls => 
                        cls.faculty === selectedClassDepartment && 
                        cls.major === major.value
                      )
                    )}
                    disabled={!selectedClassDepartment}
                  />
                  
                  <Input.Search
                    placeholder="搜索班级名称"
                    style={{ width: 200 }}
                    value={classSearchText}
                    onChange={(e) => setClassSearchText(e.target.value)}
                    onSearch={(value) => setClassSearchText(value)}
                    allowClear
                  />
                  
                  <Button onClick={resetClassFilters}>重置筛选</Button>
                </div>
                
                <Form
                  form={classForm}
                  layout="vertical"
                  onFinish={handleBindClass}
                >
                  <Form.Item
                    name="classCode"
                    label="选择班级"
                    rules={[{ required: true, message: '请选择班级' }]}
                  >
                    <Select
                      showSearch
                      placeholder="请选择班级"
                      options={classList}
                      filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      notFoundContent={classList.length === 0 ? "没有符合条件的班级" : null}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" htmlType="submit" loading={bindLoading}>
                      确认绑定
                    </Button>
                  </Form.Item>
                </Form>
              </TabPane>
            </Tabs>
          </>
        )}
      </Modal>
    </div>
  );
};

export default FixedRoom;
