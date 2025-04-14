import React, { useState, useEffect, useMemo } from "react";
import { Table, Button, message, Modal, Form, Select, InputNumber, Space, Tabs, Card, Checkbox, Input } from "antd";
import { getTeacherInfoAPI } from "../../../apis/info";
import { addPreCourseAPI, deletePreCourseAPI, getPreCourseAPI, clearPreCourseAPI } from "../../../apis/schedule";
import Uploading from "@/components/Uploading/index";
import { uploadPreCourseExcelAPI, downloadPreCourseExcelAPI, downloadPreCourseTemplateAPI } from "../../../apis/schedule";

const { TabPane } = Tabs;

const PreScheduling = () => {
  const [loading, setLoading] = useState(false);
  const [courseList, setCourseList] = useState([]);
  const [originalCourseList, setOriginalCourseList] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [preScheduleData, setPreScheduleData] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [currentWeek, setCurrentWeek] = useState(1);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedCourseType, setSelectedCourseType] = useState("");
  const [searchText, setSearchText] = useState("");
  const [courseDepartments, setCourseDepartments] = useState([]);
  const [courseTypes, setCourseTypes] = useState([]);
  const [activeTab, setActiveTab] = useState("1");
  const [scheduleMatrix, setScheduleMatrix] = useState([]);
  const [queryParams] = useState({
    taskId: localStorage.getItem("currentTaskId") || 0,
    page: 1,
    size: 1000
  });

  // 获取课程信息
  const fetchCourseData = async () => {
    setLoading(true);
    try {
      const res = await getTeacherInfoAPI(queryParams);
      if (res.code === 200 && res.data?.rows) {
        // 获取唯一课程
        const uniqueCourses = Array.from(
          new Set(res.data.rows.map((item) => item.courseName))
        ).map(courseName => {
          const course = res.data.rows.find(item => item.courseName === courseName);
          return {
            label: courseName,
            value: course.courseCode,
            courseCode: course.courseCode,
            courseName: courseName,
            courseFaculty: course.courseFaculty || '未知学院',
            courseType: course.courseType || '未知类型',
            id: course.id,
          };
        });
        
        // 保存原始数据用于筛选
        setOriginalCourseList(uniqueCourses);
        setCourseList(uniqueCourses);
        
        // 提取学院和课程类型选项
        const departments = Array.from(new Set(uniqueCourses.map(item => item.courseFaculty)));
        const types = Array.from(new Set(uniqueCourses.map(item => item.courseType)));
        
        setCourseDepartments(departments.map(dept => ({ label: dept, value: dept })));
        setCourseTypes(types.map(type => ({ label: type, value: type })));
      }
    } catch (error) {
      console.error('获取课程信息失败:', error);
      message.error('获取课程信息失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取预排课数据
  const fetchPreScheduleData = async (courseCode) => {
    setLoading(true);
    try {
      const res = await getPreCourseAPI({
        taskId: queryParams.taskId,
        courseCode: courseCode,
        week: currentWeek
      });
      if (res.code === 200 && res.data) {
        const scheduleData = Array.isArray(res.data) ? res.data : [res.data];
        setPreScheduleData(scheduleData);
        
        // 更新课程表矩阵
        updateScheduleMatrix(scheduleData);
      } else {
        setPreScheduleData([]);
        // 清空课程表矩阵
        initScheduleMatrix();
      }
    } catch (error) {
      console.error('获取预排课数据失败:', error);
      message.error('获取预排课数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 将classPeriod(1-56)转换为行列索引
  const convertClassPeriodToRowCol = (classPeriod) => {
    // 每天8节课，所以行索引是(classPeriod-1) % 8
    const rowIndex = (classPeriod - 1) % 8;
    // 列索引是(classPeriod-1) / 8的整数部分
    const colIndex = Math.floor((classPeriod - 1) / 8);
    return { rowIndex, colIndex };
  };

  // 将行列索引转换为classPeriod(1-56)
  const convertRowColToClassPeriod = (rowIndex, colIndex) => {
    // 每天8节课，所以classPeriod = 列索引*8 + 行索引 + 1
    return colIndex * 8 + rowIndex + 1;
  };

  // 初始化课程表矩阵
  const initScheduleMatrix = () => {
    // 创建一个8行7列的空矩阵（8个节次，7天）
    const matrix = Array(8).fill().map(() => Array(7).fill(null));
    setScheduleMatrix(matrix);
  };

  // 更新课程表矩阵
  const updateScheduleMatrix = (scheduleData) => {
    // 先初始化矩阵
    const matrix = Array(8).fill().map(() => Array(7).fill(null));
    
    // 根据预排课数据更新矩阵
    scheduleData.forEach(item => {
      const { rowIndex, colIndex } = convertClassPeriodToRowCol(item.classPeriod);
      
      if (colIndex >= 0 && colIndex < 7 && rowIndex >= 0 && rowIndex < 8) {
        matrix[rowIndex][colIndex] = {
          courseCode: item.courseCode,
          courseName: item.courseName,
          week: item.week,
          classPeriod: item.classPeriod
        };
      }
    });
    
    setScheduleMatrix(matrix);
  };

  // 筛选课程
  const filterCourses = () => {
    if (!originalCourseList.length) return;
    
    let filtered = [...originalCourseList];
    
    if (selectedDepartment) {
      filtered = filtered.filter(item => item.courseFaculty === selectedDepartment);
    }
    
    if (selectedCourseType) {
      filtered = filtered.filter(item => item.courseType === selectedCourseType);
    }
    
    if (searchText) {
      filtered = filtered.filter(item => 
        item.label.toLowerCase().includes(searchText.toLowerCase()) ||
        item.courseCode.toLowerCase().includes(searchText.toLowerCase())
      );
    }
    
    setCourseList(filtered);
  };

  // 监听筛选条件变化
  useEffect(() => {
    filterCourses();
  }, [selectedDepartment, selectedCourseType, searchText, originalCourseList]);

  // 组件加载时获取课程信息和初始化课程表
  useEffect(() => {
    fetchCourseData();
    initScheduleMatrix();
  }, []);

  // 选择课程后获取预排课数据
  useEffect(() => {
    if (selectedCourse) {
      fetchPreScheduleData(selectedCourse.courseCode);
    }
  }, [selectedCourse, currentWeek]);

  // 添加预排课
  const handleAddPreSchedule = async (values) => {
    try {
      const params = {
        taskId: queryParams.taskId,
        courseCode: selectedCourse.courseCode,
        courseName: selectedCourse.courseName,
        week: values.week,
        classPeriod: values.classPeriod
      };
      console.log('添加预排课参数:', params);
      const res = await addPreCourseAPI(params);
      console.log('添加预排课结果:', res);
      if (res.code === 200) {
        message.success('添加预排课成功');
        setModalVisible(false);
        form.resetFields();
        fetchPreScheduleData(selectedCourse.courseCode);
      } else {
        message.error(res.message || '添加预排课失败');
      }
    } catch (error) {
      console.error('添加预排课失败:', error);
      message.error('添加预排课失败');
    }
  };

  // 删除预排课
  const handleDeletePreSchedule = async (record) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除该预排课吗？',
      onOk: async () => {
        try {
          const params = {
            taskId: queryParams.taskId,
            courseCode: record.courseCode,
            courseName: record.courseName,
            week: record.week,
            classPeriod: record.classPeriod
          };
          
          const res = await deletePreCourseAPI(params);
          if (res.code === 200) {
            message.success('删除预排课成功');
            fetchPreScheduleData(selectedCourse.courseCode);
          } else {
            message.error(res.message || '删除预排课失败');
          }
        } catch (error) {
          console.error('删除预排课失败:', error);
          message.error('删除预排课失败');
        }
      }
    });
  };

  // 清空预排课
  const handleClearPreSchedule = () => {
    if (!selectedCourse) {
      message.warning('请先选择课程');
      return;
    }
    
    Modal.confirm({
      title: '确认清空',
      content: `确定要清空 ${selectedCourse.label} 的所有预排课吗？`,
      onOk: async () => {
        try {
          const res = await clearPreCourseAPI({
            taskId: queryParams.taskId,
            courseCode: selectedCourse.courseCode
          });
          if (res.code === 200) {
            message.success('清空预排课成功');
            fetchPreScheduleData(selectedCourse.courseCode);
          } else {
            message.error(res.message || '清空预排课失败');
          }
        } catch (error) {
          console.error('清空预排课失败:', error);
          message.error('清空预排课失败');
        }
      }
    });
  };

  // 上传成功回调
  const handleUploadSuccess = () => {
    message.success('上传成功');
    if (selectedCourse) {
      fetchPreScheduleData(selectedCourse.courseCode);
    }
  };

  // 重置筛选条件
  const resetFilters = () => {
    setSelectedDepartment('');
    setSelectedCourseType('');
    setSearchText('');
    if (originalCourseList.length) {
      setCourseList(originalCourseList);
    }
  };

  // 下载预排课Excel
  const handleDownloadExcel = async () => {
    try {
      setLoading(true);
      const res = await downloadPreCourseExcelAPI({
        taskId: queryParams.taskId
      });
      
      // 创建Blob对象
      const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      
      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `预排课_${new Date().getTime()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      
      // 清理
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
      message.success('下载成功');
    } catch (error) {
      console.error('下载预排课Excel失败:', error);
      message.error('下载预排课Excel失败');
    } finally {
      setLoading(false);
    }
  };

  // 下载预排课模板
  const handleDownloadTemplate = async () => {
    try {
      setLoading(true);
      const res = await downloadPreCourseTemplateAPI({
        taskId: queryParams.taskId
      });
      
      // 创建Blob对象
      const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      
      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `预排课模板_${new Date().getTime()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      
      // 清理
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
      message.success('模板下载成功');
    } catch (error) {
      console.error('下载预排课模板失败:', error);
      message.error('下载预排课模板失败');
    } finally {
      setLoading(false);
    }
  };

  // 处理课程表单元格点击
  const handleCellClick = (rowIndex, colIndex) => {
    if (!selectedCourse) {
      message.warning('请先选择课程');
      return;
    }
    
    // 计算classPeriod值(1-56)
    const classPeriod = convertRowColToClassPeriod(rowIndex, colIndex);
    
    // 打开添加预排课弹窗，并预填表单
    setModalVisible(true);
    form.setFieldsValue({
      week: currentWeek,
      classPeriod: classPeriod
    });
  };

  // 获取星期几和节次的显示文本
  const getClassPeriodText = (classPeriod) => {
    const { rowIndex, colIndex } = convertClassPeriodToRowCol(classPeriod);
    const weekday = ['一', '二', '三', '四', '五', '六', '日'][colIndex];
    return `星期${weekday}第${rowIndex + 1}节`;
  };

  // 预排课表格列
  const columns = [
    {
      title: '课程代码',
      dataIndex: 'courseCode',
      key: 'courseCode',
    },
    {
      title: '课程名称',
      dataIndex: 'courseName',
      key: 'courseName',
    },
    {
      title: '周次',
      dataIndex: 'week',
      key: 'week',
    },
    {
      title: '节次',
      dataIndex: 'classPeriod',
      key: 'classPeriod',
      render: (text) => getClassPeriodText(text)
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button 
          type="primary" 
          danger 
          size="small"
          onClick={() => handleDeletePreSchedule(record)}
        >
          删除
        </Button>
      )
    }
  ];

  // 周次选项
  const weekOptions = Array.from({ length: 20 }, (_, i) => ({
    label: `第${i + 1}周`,
    value: i + 1
  }));

  // 节次选项 (1-56)
  const classPeriodOptions = Array.from({ length: 56 }, (_, i) => {
    const classPeriod = i + 1;
    return {
      label: getClassPeriodText(classPeriod),
      value: classPeriod
    };
  });

  // 渲染课程表
  const renderScheduleTable = () => {
    const weekdays = ['一', '二', '三', '四', '五', '六', '日'];
    
    return (
      <div className="mt-4 overflow-auto">
        <div className="text-center font-bold text-lg mb-2">
          第{currentWeek}周课程安排表
        </div>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 w-16"></th>
              {weekdays.map((day, index) => (
                <th key={index} className="border p-2 w-1/7 text-center">
                  {`星期${day}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 8 }).map((_, rowIndex) => (
              <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="border p-2 text-center font-medium">
                  {rowIndex + 1}
                </td>
                {Array.from({ length: 7 }).map((_, colIndex) => {
                  const cellData = scheduleMatrix[rowIndex] && scheduleMatrix[rowIndex][colIndex];
                  const classPeriod = convertRowColToClassPeriod(rowIndex, colIndex);
                  
                  return (
                    <td 
                      key={colIndex} 
                      className={`border p-1 text-center align-middle h-16 ${cellData ? 'bg-blue-50' : 'hover:bg-gray-100 cursor-pointer'}`}
                      onClick={() => !cellData && handleCellClick(rowIndex, colIndex)}
                    >
                      {cellData ? (
                        <div className="flex flex-col h-full justify-center">
                          <div className="text-xs font-bold text-blue-600">{cellData.courseName}</div>
                          <div className="text-xs text-gray-500">{cellData.courseCode}</div>
                          <div className="text-xs text-gray-400">节次: {cellData.classPeriod}</div>
                          <Button 
                            type="text" 
                            danger 
                            size="small" 
                            className="mt-1 mx-auto"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePreSchedule(cellData);
                            }}
                          >
                            删除
                          </Button>
                        </div>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 hover:text-blue-500">
                          <span>+</span>
                          <span className="text-xs text-gray-300 ml-1">{classPeriod}</span>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="bg-white min-h-[420px] rounded-lg p-4 flex flex-col">
      <Tabs defaultActiveKey="1" activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="预排课管理" key="1">
          <div className="flex flex-wrap gap-4 mb-4">
            <Space size="middle">
              <Select
                placeholder="选择学院"
                style={{ width: 180 }}
                value={selectedDepartment}
                onChange={(value) => setSelectedDepartment(value)}
                allowClear
                options={courseDepartments}
              />
              
              <Select
                placeholder="选择课程类型"
                style={{ width: 180 }}
                value={selectedCourseType}
                onChange={(value) => setSelectedCourseType(value)}
                allowClear
                options={courseTypes}
              />
              
              <Select
                showSearch
                placeholder="搜索课程"
                style={{ width: 250 }}
                value={searchText}
                onChange={(value) => setSearchText(value)}
                filterOption={false}
                options={courseList.map(item => ({
                  label: `${item.label} (${item.courseCode})`,
                  value: item.label
                }))}
                allowClear
              />
              
              <Button onClick={resetFilters}>重置筛选</Button>
            </Space>
          </div>
          
          <div className="flex gap-4">
            <div className="w-1/3 border rounded-lg p-4">
              <h3 className="mb-4 font-bold flex items-center justify-between flex-wrap">
                <span className="flex-1 mb-4">课程列表</span>
                <Space>
                  <Button
                    type="primary"
                    onClick={handleDownloadTemplate}
                    className="ml-2"
                  >
                    下载模板
                  </Button>
                  <Button
                    type="primary"
                    onClick={handleDownloadExcel}
                  >
                    下载预排课Excel
                  </Button>
                </Space>
              </h3>
              
              <div className="h-[500px] overflow-auto">
                <Table
                  loading={loading}
                  dataSource={courseList}
                  rowKey="courseCode"
                  pagination={{ pageSize: 10 }}
                  columns={[
                    {
                      title: '课程名称',
                      dataIndex: 'label',
                      key: 'label',
                    },
                    {
                      title: '课程代码',
                      dataIndex: 'courseCode',
                      key: 'courseCode',
                    },
                    {
                      title: '操作',
                      key: 'action',
                      render: (_, record) => (
                        <Button 
                          type="primary" 
                          size="small"
                          onClick={() => {
                            setSelectedCourse(record);
                            setActiveTab("2"); // 选择课程后自动切换到课程表视图
                          }}
                        >
                          选择
                        </Button>
                      )
                    }
                  ]}
                />
              </div>
            </div>
            
            <div className="w-2/3 border rounded-lg p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold">
                  {selectedCourse ? `${selectedCourse.label} 的预排课` : '请选择课程'}
                </h3>
                <Space>
                  <Select
                    placeholder="选择周次"
                    style={{ width: 120 }}
                    value={currentWeek}
                    onChange={(value) => setCurrentWeek(value)}
                    options={weekOptions}
                  />
                  
                  <Button 
                    type="primary"
                    onClick={() => {
                      if (!selectedCourse) {
                        message.warning('请先选择课程');
                        return;
                      }
                      setModalVisible(true);
                      form.setFieldsValue({ week: currentWeek });
                    }}
                    disabled={!selectedCourse}
                  >
                    添加预排课
                  </Button>
                  
                  <Button 
                    danger
                    onClick={handleClearPreSchedule}
                    disabled={!selectedCourse}
                  >
                    清空预排课
                  </Button>
                  
                  
                  <Uploading 
                    onUploadSuccess={handleUploadSuccess} 
                    uploadAPI={(file) => uploadPreCourseExcelAPI({
                      taskId: queryParams.taskId,
                      file: file
                    })}
                  />
                </Space>
              </div>
              
              <Table
                loading={loading}
                dataSource={preScheduleData}
                columns={columns}
                rowKey={(record) => `${record.courseCode}-${record.week}-${record.classPeriod}`}
                pagination={{ pageSize: 10 }}
                locale={{ emptyText: selectedCourse ? '暂无预排课数据' : '请先选择课程' }}
              />
            </div>
          </div>
        </TabPane>
        
        <TabPane tab="课程表视图" key="2">
          <div className="p-4">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-4">
                <h3 className="font-bold text-lg">
                  {selectedCourse ? `${selectedCourse.label} 的课程表` : '请选择课程'}
                </h3>
                {!selectedCourse && (
                  <Button 
                    type="primary"
                    onClick={() => setActiveTab("1")}
                  >
                    去选择课程
                  </Button>
                )}
              </div>
              
              <Space>
                <div className="flex items-center">
                  <span className="mr-2">第</span>
                  <InputNumber 
                    min={1} 
                    max={20} 
                    value={currentWeek} 
                    onChange={(value) => setCurrentWeek(value)} 
                    style={{ width: 60 }}
                  />
                  <span className="ml-2">周</span>
                </div>
                
                <Button 
                  type="primary"
                  onClick={() => {
                    if (!selectedCourse) {
                      message.warning('请先选择课程');
                      return;
                    }
                    setModalVisible(true);
                    form.setFieldsValue({ week: currentWeek });
                  }}
                  disabled={!selectedCourse}
                >
                  添加预排课
                </Button>
                
                <Button 
                  type="primary"
                  onClick={() => {
                    if (selectedCourse) {
                      fetchPreScheduleData(selectedCourse.courseCode);
                    }
                  }}
                  disabled={!selectedCourse}
                >
                  刷新数据
                </Button>
                
            
                
                <Button
                  type="primary"
                  onClick={handleDownloadExcel}
                >
                  下载模板
                </Button>
              </Space>
            </div>
            
            {selectedCourse ? (
              renderScheduleTable()
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] text-gray-400">
                <div className="text-6xl mb-4">
                  <i className="fas fa-calendar-alt"></i>
                </div>
                <p>请先选择一个课程以查看其课程表</p>
              </div>
            )}
          </div>
        </TabPane>
      </Tabs>
      
      {/* 添加预排课弹窗 */}
      <Modal
        title="添加预排课"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddPreSchedule}
        >
          <Form.Item
            name="week"
            label="周次"
            rules={[{ required: true, message: '请选择周次' }]}
            initialValue={currentWeek}
          >
            <Select
              placeholder="请选择周次"
              options={weekOptions}
            />
          </Form.Item>
          
          <Form.Item
            name="classPeriod"
            label="节次"
            rules={[{ required: true, message: '请选择节次' }]}
          >
            <Select
              placeholder="请选择节次"
              options={classPeriodOptions}
            />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                确认添加
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                form.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PreScheduling;
