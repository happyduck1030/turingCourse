import React, { useState, useMemo, useEffect } from "react";
import { Input, Button, List, Tooltip, message, Select, Space, Tabs } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";
import Uploading from "@/components/Uploading";
import useScheduleStore from "@/stores/modules/scheduleStore";
import { getTeacherInfoAPI, getClassInfoAPI } from '@/apis/info';
import { getMergedCoursesAPI, mergeCoursesAPI, splitCoursesAPI } from '@/apis/schedule';

const FixedClass = () => {
  const schduleStore = useScheduleStore();
  const { taskData, setTaskData } = schduleStore;
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [mergedClasses, setMergedClasses] = useState([]);
  const [courseData, setCourseData] = useState([]);
  const [classData, setClassData] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState('course'); // 'course' 或 'class'
  const [queryParams] = useState({
    //获取本地的taskId
    taskId: localStorage.getItem("currentTaskId") || 0,
    page: 1,
    size: 1000
  });


  // 筛选条件
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedMajor, setSelectedMajor] = useState("");

  // 获取任课信息
  useEffect(() => {
    const fetchCourseData = async () => {
      setLoading(true);
      try {
        const res = await getTeacherInfoAPI(queryParams);
        if (res.code === 200 && res.data?.rows) {
          setCourseData(res.data.rows);
          // 初始化表格数据
          setTaskData({
            tableData: res.data.rows,
            columns: Object.keys(res.data.rows[0] || {}).map(key => ({
              title: key,
              dataIndex: key,
              key: key,
              width: 80,
              align: "center",
              ellipsis: true,
            }))
          });
        } else {
          message.error(res.message || '获取任课信息失败');
        }
      } catch (error) {
        console.error('获取任课信息失败:', error);
        message.error('获取任课信息失败');
      } finally {
        setLoading(false);
      }
    };

    // 获取班级信息
    const fetchClassData = async () => {
      setLoading(true);
      try {
        const res = await getClassInfoAPI(queryParams);
        if (res.code === 200 && res.data?.rows) {
          setClassData(res.data.rows);
        } else {
          message.error(res.message || '获取班级信息失败');
        }
      } catch (error) {
        console.error('获取班级信息失败:', error);
        message.error('获取班级信息失败');
      } finally {
        setLoading(false);
      }
    };

    fetchCourseData();
    fetchClassData();
  }, [queryParams, setTaskData]);

  // 获取合班信息
  useEffect(() => {
    const fetchMergedCourses = async () => {
      try {
        // 只有在选择了课程时才执行查询
        if (!selectedCourse) return;
        
        // 获取选中课程的信息
        const courseInfo = courseData.find(item => item.courseName === selectedCourse);
        if (!courseInfo || !courseInfo.courseCode) return;
        
        const res = await getMergedCoursesAPI({ 
          taskId: queryParams.taskId, 
          courseCode: courseInfo.courseCode 
        });
        
        console.log('获取合班信息:', res);
        if (res.code === 200 && res.data) {
          // 转换数据格式，确保 classComposition 和 className 是数组
          const mergedData = res.data.map(item => ({
            id: item.id,
            courseCode: item.courseCode,
            classComposition: item.classComposition ? item.classComposition.split(',') : [],
            className: item.className ? item.className.split(',') : []
          }));
          setMergedClasses(mergedData);
        }
      } catch (error) {
        console.error('获取合班信息失败:', error);
      }
    };

    fetchMergedCourses();
  }, [selectedCourse, courseData, queryParams.taskId]); // 依赖项添加 selectedCourse 和 courseData

  // 当选择课程时，获取该课程的合班信息
  useEffect(() => {
    if (selectedCourse) {
      const fetchCourseSpecificMergedInfo = async () => {
        try {
          const courseInfo = courseData.find(item => item.courseName === selectedCourse);
          if (!courseInfo || !courseInfo.courseCode) return;
          
          const res = await getMergedCoursesAPI({ 
            taskId: queryParams.taskId,
            courseCode: courseInfo.courseCode 
          });
          
          if (res.code === 200 && res.data) {
            // 转换数据格式
            const mergedData = res.data.map(item => ({
              id: item.id,
              courseCode: item.courseCode,
              classComposition: item.classComposition ? item.classComposition.split(',') : [],
              className: item.className ? item.className.split(',') : []
            }));
            
            // 更新当前课程的合班信息
            setMergedClasses(prevMerged => {
              // 移除当前课程的旧合班信息
              const filteredMerged = prevMerged.filter(item => item.courseCode !== courseInfo.courseCode);
              // 添加新的合班信息
              return [...filteredMerged, ...mergedData];
            });
          }
        } catch (error) {
          console.error('获取课程合班信息失败:', error);
        }
      };
      
      setActiveStep('class');
      // 重置筛选条件
      setSelectedDepartment("");
      setSelectedMajor("");
      setSearchText("");
      
      // 获取该课程的合班信息
      fetchCourseSpecificMergedInfo();
      
      // 重置选中的班级，避免状态混乱
      setSelectedClasses([]);
    }
  }, [selectedCourse, courseData, queryParams.taskId]);

  // 院系选项 - 根据当前步骤显示不同的选项
  const departmentOptions = useMemo(() => {
    if (activeStep === 'course') {
      // 课程的院系选项
      const departments = new Set(
        (courseData || []).map((item) => item.courseFaculty)
      );
      return Array.from(departments).map((dept) => ({
        value: dept,
        label: dept,
      }));
    } else {
      // 班级的院系选项
      const departments = new Set(
        (classData || []).map((item) => item.faculty)
      );
      return Array.from(departments).map((dept) => ({
        value: dept,
        label: dept,
      }));
    }
  }, [courseData, classData, activeStep]);

  // 专业选项 - 根据当前步骤显示不同的选项
  const majorOptions = useMemo(() => {
    if (activeStep === 'course') {
      // 课程的专业类型选项
      const majors = new Set(
        (courseData || [])
          .filter((item) => !selectedDepartment || item.courseFaculty === selectedDepartment)
          .map((item) => item.courseType)
      );
      return Array.from(majors).map((major) => ({
        value: major,
        label: major,
      }));
    } else {
      // 班级的专业选项
      const majors = new Set(
        (classData || [])
          .filter((item) => !selectedDepartment || item.faculty === selectedDepartment)
          .map((item) => item.major)
      );
      return Array.from(majors).map((major) => ({
        value: major,
        label: major,
      }));
    }
  }, [courseData, classData, selectedDepartment, activeStep]);

  // 当学院选择改变时，重置专业选择
  const handleDepartmentChange = (value) => {
    setSelectedDepartment(value);
    setSelectedMajor("");
    if (activeStep === 'course') {
      setSelectedCourse(null);
    }
    setSelectedClasses([]);
  };

  // 当专业选择改变时
  const handleMajorChange = (value) => {
    setSelectedMajor(value);
    if (activeStep === 'course') {
      setSelectedCourse(null);
    }
    setSelectedClasses([]);
  };

  // 切换到课程选择步骤
  const switchToCourseStep = () => {
    setActiveStep('course');
    setSelectedCourse(null);
    setSelectedClasses([]);
    setSelectedDepartment("");
    setSelectedMajor("");
    setSearchText("");
  };

  // 课程列表 - 根据筛选条件和搜索文本过滤
  const courseList = useMemo(() => {
    if (!courseData.length) return [];
    
    let filteredData = courseData;
    
    // 只在课程选择步骤时应用筛选
    if (activeStep === 'course') {
      // 按院系筛选
      if (selectedDepartment) {
        filteredData = filteredData.filter(
          (item) => item.courseFaculty === selectedDepartment
        );
      }
      
      // 按专业类型筛选
      if (selectedMajor) {
        filteredData = filteredData.filter(
          (item) => item.courseType === selectedMajor
        );
      }
      
      // 按搜索文本筛选
      if (searchText) {
        filteredData = filteredData.filter(
          (item) => item.courseName.toLowerCase().includes(searchText.toLowerCase())
        );
      }
    }
    
    // 获取唯一课程
    const uniqueCourses = Array.from(
      new Set(filteredData.map((item) => item.courseName))
    );
    
    // 如果已选择课程且不在筛选结果中，将其添加到列表中
    if (selectedCourse && !uniqueCourses.includes(selectedCourse)) {
      uniqueCourses.unshift(selectedCourse);
    }
    
    return uniqueCourses;
  }, [courseData, selectedDepartment, selectedMajor, searchText, activeStep, selectedCourse]);

  // 班级列表 - 根据选中的课程和筛选条件获取对应的班级
  const classList = useMemo(() => {
    if (!selectedCourse || !classData.length) return [];
    
    // 获取选中课程的编码
    const courseInfo = courseData.find(item => item.courseName === selectedCourse);
    if (!courseInfo) return [];
    
    const courseCode = courseInfo.courseCode;
    
    // 从班级数据中筛选
    let filteredClasses = classData;
    
    // 只在班级选择步骤时应用筛选
    if (activeStep === 'class') {
      // 按院系筛选
      if (selectedDepartment) {
        filteredClasses = filteredClasses.filter(
          (item) => item.faculty === selectedDepartment
        );
      }
      
      // 按专业筛选
      if (selectedMajor) {
        filteredClasses = filteredClasses.filter(
          (item) => item.major === selectedMajor
        );
      }
      
      // 按搜索文本筛选
      if (searchText) {
        filteredClasses = filteredClasses.filter(
          (item) => item.className.toLowerCase().includes(searchText.toLowerCase())
        );
      }
    }
    
    // 返回完整的班级对象，而不仅仅是班级名称
    return filteredClasses;
  }, [selectedCourse, courseData, classData, selectedDepartment, selectedMajor, searchText, activeStep]);

  // 当前课程已合班的班级
  const currentMergedClasses = useMemo(() => {
    if (!selectedCourse) return [];
    
    const courseInfo = courseData.find(item => item.courseName === selectedCourse);
    if (!courseInfo) return [];
    
    return mergedClasses.filter(item => item.courseCode === courseInfo.courseCode);
  }, [selectedCourse, mergedClasses, courseData]);

  // 获取当前课程已合班的班级代码列表
  const currentMergedClassCodes = useMemo(() => {
    const codes = [];
    currentMergedClasses.forEach(item => {
      if (Array.isArray(item.classComposition)) {
        codes.push(...item.classComposition);
      }
    });
    return codes;
  }, [currentMergedClasses]);

  // 合班逻辑
  const handleMerge = async () => {
    if (!selectedCourse || selectedClasses.length < 2) {
      message.warning('请选择课程和至少两个班级进行合班');
      return;
    }

    try {
      // 获取课程编码
      const courseInfo = courseData.find(item => item.courseName === selectedCourse);
      if (!courseInfo) {
        message.error('未找到课程信息');
        return;
      }

      // 确保课程编码不为空
      if (!courseInfo.courseCode) {
        message.error('课程编码不能为空');
        return;
      }

      // 获取选中班级的班级代码
      const classCodeList = selectedClasses.map(classItem => classItem.classCode);
      
      if (classCodeList.some(code => !code)) {
        message.error('存在班级代码为空的班级');
        return;
      }

      const mergeCourseDTO = {
        taskId: queryParams.taskId,
        courseCode: courseInfo.courseCode,
        classComposition: classCodeList  // 直接传递数组
      };

      console.log('合班参数:', mergeCourseDTO);
      setLoading(true);
      const res = await mergeCoursesAPI(mergeCourseDTO);
      console.log('合班结果:', res);
      
      if (res.code === 200) {
        message.success('合班成功');
        
        // 重新获取合班信息，而不是手动更新
        const fetchUpdatedMergedCourses = async () => {
          try {
            const updatedRes = await getMergedCoursesAPI({ 
              taskId: queryParams.taskId,
              courseCode: courseInfo.courseCode 
            });
            
            if (updatedRes.code === 200 && updatedRes.data) {
              // 转换数据格式
              const mergedData = updatedRes.data.map(item => ({
                id: item.id,
                courseCode: item.courseCode,
                classComposition: item.classComposition ? item.classComposition.split(',') : [],
                className: item.className ? item.className.split(',') : []
              }));
              
              // 更新合班列表
              setMergedClasses(prevMerged => {
                // 移除当前课程的旧合班信息
                const filteredMerged = prevMerged.filter(item => item.courseCode !== courseInfo.courseCode);
                // 添加新的合班信息
                return [...filteredMerged, ...mergedData];
              });
            }
          } catch (error) {
            console.error('获取更新后的合班信息失败:', error);
          }
        };
        
        fetchUpdatedMergedCourses();
        setSelectedClasses([]);
      } else {
        message.error(res.message || '合班失败');
      }
    } catch (error) {
      console.error('合班操作失败:', error);
      message.error('合班操作失败');
    } finally {
      setLoading(false);
    }
  };

  // 拆分逻辑
  // 添加 renderCourseItem 函数定义
  const renderCourseItem = (item) => (
    <List.Item
      className={`cursor-pointer hover:bg-blue-50 ${
        selectedCourse === item ? "bg-blue-100" : ""
      }`}
      onClick={() => {
        setSelectedCourse(item);
        setSelectedClasses([]);
      }}
    >
      {item}
      {selectedCourse === item && (
        <span className="ml-2 text-blue-500">✓</span>
      )}
    </List.Item>
  );

  // 修改拆分逻辑
  const handleSplit = async () => {
    if (!selectedCourse) {
      message.warning('请选择要拆分的课程');
      return;
    }

    try {
      // 获取课程信息
      const courseInfo = courseData.find(item => item.courseName === selectedCourse);
      if (!courseInfo) {
        message.error('未找到课程信息');
        return;
      }

      // 确保课程编码不为空
      if (!courseInfo.courseCode) {
        message.error('课程编码不能为空');
        return;
      }

      // 获取当前课程的合班信息
      const currentMerged = currentMergedClasses[0];
      if (!currentMerged) {
        message.warning('未找到合班信息');
        return;
      }

      // 如果没有选择班级，提示用户选择要拆分的班级
      if (selectedClasses.length === 0) {
        message.warning('请选择要拆分的班级');
        return;
      }

      // 获取选中班级的班级代码
      const classCodeList = selectedClasses.map(classItem => classItem.classCode);
      
      const params = {
        taskId: queryParams.taskId,
        courseCode: courseInfo.courseCode,
        classComposition: classCodeList.join(',')
      };

      setLoading(true);
      console.log('拆分参数:', params);
      const res = await splitCoursesAPI(params);
      console.log('拆分结果:', res);
      if (res.code === 200) {
        message.success('拆分成功');
        
        // 重新获取合班信息
        const fetchUpdatedMergedCourses = async () => {
          try {
            const updatedRes = await getMergedCoursesAPI({ 
              taskId: queryParams.taskId,
              courseCode: courseInfo.courseCode 
            });
            console.log('获取更新后的合班信息结果:', updatedRes);
            if (updatedRes.code === 200 && updatedRes.data) {
              // 转换数据格式
              const mergedData = updatedRes.data.map(item => ({
                id: item.id,
                courseCode: item.courseCode,
                classComposition: item.classComposition ? item.classComposition.split(',') : [],
                className: item.className ? item.className.split(',') : []
              }));
              
              // 更新合班列表
              setMergedClasses(prevMerged => {
                // 移除当前课程的旧合班信息
                const filteredMerged = prevMerged.filter(item => item.courseCode !== courseInfo.courseCode);
                // 添加新的合班信息
                return [...filteredMerged, ...mergedData];
              });
            }
          } catch (error) {
            console.error('获取更新后的合班信息失败:', error);
          }
        };
        
        fetchUpdatedMergedCourses();
        setSelectedClasses([]);
      } else {
        message.error(res.message || '拆分失败');
      }
    } catch (error) {
      console.error('拆分操作失败:', error);
      message.error('拆分操作失败');
    } finally {
      setLoading(false);
    }
  };

  // 上传信息表格
  const handleUploadSuccess = (data, cols) => {
    const formattedCols = cols.map((col) => ({
      ...col,
      width: 80,
      align: "center",
      ellipsis: true,
    }));
    setTaskData({
      tableData: data,
      columns: formattedCols,
    });
    setCourseData(data);
  };

  // 清空数据
  const handleClearData = () => {
    setTaskData({
      tableData: [],
      columns: [],
    });
    setCourseData([]);
    setClassData([]);
    setSelectedCourse(null);
    setSelectedClasses([]);
    setSelectedDepartment("");
    setSelectedMajor("");
    setSearchText("");
    setActiveStep('course');
    message.success("数据已清空");
  };

  // 获取筛选提示文本
  const getFilterPlaceholder = () => {
    if (activeStep === 'course') {
      return {
        search: '请输入课程名称',
        department: '请选择学院',
        major: '请选择专业类型'
      };
    } else {
      return {
        search: '请输入班级名称',
        department: '请选择班级所属学院',
        major: '请选择班级专业'
      };
    }
  };

  const placeholders = getFilterPlaceholder();

  return (
    <div className="bg-white p-6 rounded-lg">
      <div className="flex items-center mb-4">
        <h2 className="text-lg mb-0 mr-2">设置合班课程</h2>
        <Tooltip title="同一课程，不同班级，同时上课">
          <QuestionCircleOutlined />
        </Tooltip>
        <div className="w-1/4 flex items-center gap-4 ml-4">
          <Input.Search 
            placeholder={placeholders.search}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            onSearch={value => setSearchText(value)}
          />
        </div>
        <Uploading onUploadSuccess={handleUploadSuccess} />
        <Button
          danger
          onClick={handleClearData}
          style={{ width: "86px", height: "32px", marginLeft: "20px" }}
          loading={loading}
        >
          清空数据
        </Button>
      </div>

      <div className="mb-4 flex items-center">
        <Space>
          <Select
            value={selectedDepartment}
            onChange={handleDepartmentChange}
            style={{ width: 180 }}
            options={departmentOptions}
            placeholder={placeholders.department}
            allowClear
          />
          <Select
            value={selectedMajor}
            onChange={handleMajorChange}
            style={{ width: 180 }}
            options={majorOptions}
            placeholder={placeholders.major}
            allowClear
          />
        </Space>
        
        {activeStep === 'class' && (
          <Button 
            type="link" 
            onClick={switchToCourseStep}
            className="ml-4"
          >
            返回选择课程
          </Button>
        )}
      </div>

      <div className="flex gap-4">
        <div className="w-1/4">
          <div className="border rounded h-[350px] flex flex-col">
            <div className="p-3 border-b bg-gray-50">第一步：选择课程</div>
            <List
              size="small"
              dataSource={courseList}
              className="flex-1 overflow-y-auto"
              loading={loading}
              renderItem={renderCourseItem}
            />
          </div>
        </div>

        <div className="w-1/4">
          <div className="border rounded h-[350px] flex flex-col">
            <div className="p-3 border-b bg-gray-50">第二步：选择班级</div>
            <List
              size="small"
              dataSource={classList}
              className="flex-1 overflow-y-auto"
              loading={loading}
              renderItem={(item) => {
                // 检查班级是否已在当前课程的合班列表中
                const isInCurrentMergedList = currentMergedClassCodes.includes(item.classCode);
                
                return (
                  <List.Item
                    className={`
                      ${isInCurrentMergedList ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'cursor-pointer hover:bg-blue-50'} 
                      ${selectedClasses.includes(item) ? "bg-blue-100" : ""}
                    `}
                    onClick={() => {
                      if (isInCurrentMergedList) {
                        message.info(`${item.className}已在当前课程的合班列表中`);
                        return;
                      }
                      
                      if (selectedClasses.includes(item)) {
                        setSelectedClasses(selectedClasses.filter((i) => i !== item));
                      } else {
                        setSelectedClasses([...selectedClasses, item]);
                      }
                    }}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>{item.className}</span>
                      {isInCurrentMergedList && (
                        <span className="text-xs text-gray-500">已合班</span>
                      )}
                    </div>
                  </List.Item>
                );
              }}
            />
          </div>
        </div>

        <div className="flex flex-col justify-center gap-2">
          <Button 
            type="primary" 
            onClick={handleMerge} 
            disabled={!selectedCourse || selectedClasses.length < 2}
            loading={loading}
          >
            合班&gt;
          </Button>
          <Button 
            onClick={handleSplit} 
            disabled={!selectedCourse || currentMergedClasses.length === 0 || selectedClasses.length === 0}
            loading={loading}
          >
            &lt;拆分
          </Button>
        </div>

        <div className="w-1/4">
          <div className="border rounded h-[350px] flex flex-col">
            <div className="p-3 border-b bg-gray-50">已存在合班课</div>
            <List
              size="small"
              className="flex-1 overflow-y-auto"
              loading={loading}
              locale={{ emptyText: '暂无合班课程' }}
              dataSource={currentMergedClasses.flatMap(item => 
                Array.isArray(item.className) ? 
                  item.className.map((name, idx) => ({
                    id: `${item.id}-${idx}`,
                    className: name,
                    classCode: Array.isArray(item.classComposition) ? item.classComposition[idx] : null
                  })) : []
              )}
              renderItem={item => {
                // 检查班级是否已被选中
                const isSelected = selectedClasses.some(cls => cls.classCode === item.classCode);
                
                return (
                  <List.Item 
                    className={`cursor-pointer hover:bg-blue-50 ${isSelected ? "bg-blue-100" : ""}`}
                    onClick={() => {
                      // 查找完整的班级对象
                      const fullClassInfo = classData.find(cls => cls.classCode === item.classCode);
                      if (!fullClassInfo) {
                        message.warning(`未找到班级 ${item.className} 的完整信息`);
                        return;
                      }
                      
                      // 切换选中状态
                      if (isSelected) {
                        setSelectedClasses(selectedClasses.filter(cls => cls.classCode !== item.classCode));
                      } else {
                        setSelectedClasses([...selectedClasses, fullClassInfo]);
                      }
                    }}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>{item.className}</span>
                      {isSelected && (
                        <span className="text-xs text-blue-500">已选择</span>
                      )}
                    </div>
                  </List.Item>
                );
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FixedClass;
