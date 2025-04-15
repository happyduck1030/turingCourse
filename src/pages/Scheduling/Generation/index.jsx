import React, { useState, useEffect } from "react";
import { Card, InputNumber, Button, message, Spin, Progress, Modal, DatePicker } from "antd";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { MenuOutlined } from "@ant-design/icons";
import { getPriorityAPI, priorityAPI } from "@/apis/priority";
import { generateScheduleAPI, getScheduleStatusAPI } from "@/apis/schedule";
import { useLocation } from "react-router-dom";

const Generation = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  // const taskId = queryParams.get("taskId") || localStorage.getItem("currentTaskId");
    const taskId = queryParams.get("taskId") || localStorage.getItem("currentTaskId");
  
  const [loading, setLoading] = useState(false);
  const [generatingStatus, setGeneratingStatus] = useState(0); // 0: 未生成, 1: 正在生成, 2: 已生成
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  
  const [mainRules, setMainRules] = useState([
    { id: "664544705998856", title: "课程性质", weight: 5, order: 1 },
    { id: "664544705998857", title: "开课院系", weight: 3, order: 2 },
    { id: "664544705998853", title: "学生所在院系", weight: 3, order: 3 },
    { id: "664544705998854", title: "学时类型", weight: 1, order: 4 },
    { id: "664544705998855", title: "课程类型", weight: 1, order: 5 },
  ]);

  // 子规则映射表
  const [subRules, setSubRules] = useState({
    "664544705998856": [ // 课程性质
      { id: "664545345122309", title: "专业必修", weight: 3 },
      { id: "664545344471045", title: "专业选修", weight: 3 },
      { id: "664545344790533", title: "公共必修", weight: 3 },
    ],
    "664544705998857": [ // 开课院系
      { id: "664545345777669", title: "外国语学院", weight: 3 },
      { id: "664545346117637", title: "经济管理学院", weight: 3 },
      { id: "664545346433029", title: "公共课部", weight: 3 },
      { id: "664545346756613", title: "机械工程学院", weight: 3 },
      { id: "664545347088389", title: "信息工程学院", weight: 3 },
      { id: "664545347411973", title: "理学院", weight: 3 },
      { id: "664545347739653", title: "计算机学院", weight: 3 },
    ],
    "664544705998853": [ // 学生所在院系
      { id: "664544705998858", title: "学时所在院系", weight: 3 },
    ],
    "664544705998854": [ // 学时类型
      { id: "664544705998859", title: "64学时以上", weight: 5 },
      { id: "664544705998860", title: "32~64学时", weight: 3 },
      { id: "664544705998861", title: "32学时以下", weight: 1 },
    ],
    "664544705998855": [ // 课程类型
      { id: "664544705998862", title: "理论", weight: 3 },
      { id: "664544705998863", title: "实验", weight: 3 },
      { id: "664544705998864", title: "上机", weight: 3 },
    ],
  });

  const [selectedRule, setSelectedRule] = useState("664544705998856"); // 默认选中课程性质

  // 获取优先级设置
  useEffect(() => {
    fetchPrioritySettings();
    // 初始获取课表生成状态
    checkScheduleStatus();
  }, [taskId]);

  // 定期检查课表生成状态
  useEffect(() => {
    console.log(taskId)
    let statusInterval;
    if (generatingStatus === 1) {
      statusInterval = setInterval(() => {
        checkScheduleStatus();
      }, 30000); // 每30秒检查一次状态
    }
    
    return () => {
      if (statusInterval) clearInterval(statusInterval);
    };
  }, [generatingStatus, taskId]);

  // 检查课表生成状态
  const checkScheduleStatus = async () => {
    if (!taskId) return;
    
    setCheckingStatus(true);
    try {
      const res = await getScheduleStatusAPI({ taskId });
      console.log("课表生成状态:", res);
      if (res.code === 200 && res.data) {
        setGeneratingStatus(res.data.status);
        
        // 如果生成完成，停止轮询
        if (res.data.status === 2) {
          message.success("课表生成成功！");
        }
      }
    } catch (error) {
      console.error("获取课表生成状态失败:", error);
    } finally {
      setCheckingStatus(false);
    }
  };

  // 生成课表
  const handleGenerateSchedule = () => {
    setIsModalVisible(true);
  };

  // 确认生成课表
  const confirmGenerate = async () => {
    if (!taskId) {
      message.error("请先创建排课任务");
      return;
    }
    
    if (!startDate) {
      message.error("请选择开学日期");
      return;
    }
    
    setLoading(true);
    try {
      // 使用原生 Date 对象格式化日期
      const date = new Date(startDate);
      const year = date.getFullYear();
      const month = date.getMonth() + 1; // 月份从0开始
      const day = date.getDate();
      const formattedDate = `${year}-${month}-${day}`;
      
      console.log("格式化后的日期:", formattedDate);
      const res = await generateScheduleAPI({
        taskId,
        startDate: formattedDate
      });
      
      console.log("生成课表响应:", res);
      if (res.code === 200) {
        message.success("开始生成课表");
        setGeneratingStatus(1); // 设置为正在生成状态
        setIsModalVisible(false);
      } else {
        message.error(res.message || "生成课表失败");
      }
    } catch (error) {
      console.error("生成课表失败:", error);
      message.error("生成课表失败");
    } finally {
      setLoading(false);
    }
  };

  const fetchPrioritySettings = async () => {
    if (!taskId) return;
    
    setLoading(true);
    try {
      const res = await getPriorityAPI({ taskId });
      if (res.code === 200 && res.data) {
        // 处理主规则
        const mainRuleData = res.data.filter(item => item.parentId === "null");
        if (mainRuleData.length > 0) {
          const updatedMainRules = mainRules.map(rule => {
            const matchedRule = mainRuleData.find(item => item.ruleName === rule.title);
            return matchedRule ? { ...rule, weight: matchedRule.priority } : rule;
          });
          setMainRules(updatedMainRules);
        }

        // 处理子规则
        const newSubRules = { ...subRules };
        Object.keys(newSubRules).forEach(parentId => {
          const childRules = res.data.filter(item => item.parentId === parentId);
          if (childRules.length > 0) {
            newSubRules[parentId] = newSubRules[parentId].map(rule => {
              const matchedRule = childRules.find(item => item.ruleName === rule.title);
              return matchedRule ? { ...rule, weight: matchedRule.priority } : rule;
            });
          }
        });
        setSubRules(newSubRules);
      }
    } catch (error) {
      console.error("获取优先级设置失败:", error);
      message.error("获取优先级设置失败");
    } finally {
      setLoading(false);
    }
  };

  const savePrioritySettings = async () => {
    if (!taskId) {
      message.error("请先创建排课任务");
      return;
    }

    setLoading(true);
    try {
      // 构建请求数据
      const priorityDTOs = [];
      
      // 添加主规则
      mainRules.forEach(rule => {
        priorityDTOs.push({
          id: rule.id,
          priority: rule.weight
        });
      });

      // 添加子规则
      Object.values(subRules).flat().forEach(rule => {
        priorityDTOs.push({
          id: rule.id,
          priority: rule.weight
        });
      });
      
      console.log("priorityDTOs:", priorityDTOs);
      
      // 修改API调用方式，确保数据格式正确
      const res = await priorityAPI({
        taskId,
        priorityDTOs
      });
      
      console.log("保存优先级设置响应:", res);
      if (res.code === 200) {
        message.success("保存成功");
      } else {
        message.error(res.message || "保存失败");
      }
    } catch (error) {
      console.error("保存优先级设置失败:", error);
      message.error("保存优先级设置失败");
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(mainRules);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // 更新顺序
    const updatedItems = items.map((item, index) => ({
      ...item,
      order: index + 1,
    }));

    setMainRules(updatedItems);
  };

  const handleSubDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(subRules[selectedRule]);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setSubRules({
      ...subRules,
      [selectedRule]: items,
    });
  };

  // 获取进度条状态
  const getProgressStatus = () => {
    switch (generatingStatus) {
      case 0:
        return "normal";
      case 1:
        return "active";
      case 2:
        return "success";
      default:
        return "normal";
    }
  };

  // 获取进度条百分比
  const getProgressPercent = () => {
    switch (generatingStatus) {
      case 0:
        return 0;
      case 1:
        return 50;
      case 2:
        return 100;
      default:
        return 0;
    }
  };

  // 获取进度条文本
  const getProgressText = () => {
    switch (generatingStatus) {
      case 0:
        return "未生成";
      case 1:
        return "正在生成...";
      case 2:
        return "已生成";
      default:
        return "未知状态";
    }
  };

  return (
    <Spin spinning={loading}>
      <div className="flex gap-4 flex-col">
      

        <div className="flex gap-4">
          <Card title="排课优先级调整" className="w-1/2">
            <div className="mb-3 text-gray-500 text-sm">
              调整数值来设置优先级，数值越大优先级越高
            </div>
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="mainRules">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef}>
                    {mainRules.map((rule, index) => (
                      <Draggable key={rule.id} draggableId={rule.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`flex items-center justify-between p-3 mb-2 border rounded cursor-pointer transition-all
                              ${
                                selectedRule === rule.id ? "bg-blue-50" : "bg-white"
                              }
                              ${
                                snapshot.isDragging
                                  ? "shadow-lg border-blue-400"
                                  : ""
                              }
                              hover:border-blue-400`}
                            onClick={() => setSelectedRule(rule.id)}
                          >
                            <div className="flex items-center">
                              <span
                                {...provided.dragHandleProps}
                                className="mr-2 p-1 hover:bg-gray-100 rounded cursor-move"
                              >
                                <MenuOutlined />
                              </span>
                              <span>{rule.title}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-500 text-sm">权重</span>
                              <InputNumber
                                min={1}
                                max={5}
                                value={rule.weight}
                                onChange={(value) => {
                                  const updatedRules = mainRules.map((r) =>
                                    r.id === rule.id ? { ...r, weight: value } : r
                                  );
                                  setMainRules(updatedRules);
                                }}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </Card>

          <Card title={`${mainRules.find(r => r.id === selectedRule)?.title || ''}优先级调整`} className="w-1/2">
            <DragDropContext onDragEnd={handleSubDragEnd}>
              <Droppable droppableId="subRules">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef}>
                    {subRules[selectedRule]?.map((rule, index) => (
                      <Draggable key={rule.id} draggableId={rule.id} index={index}>
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className="flex items-center justify-between p-3 mb-2 border rounded bg-white"
                          >
                            <div className="flex items-center">
                              <span {...provided.dragHandleProps} className="mr-2">
                                <MenuOutlined />
                              </span>
                              <span>{rule.title}</span>
                            </div>
                            <InputNumber
                              min={1}
                              max={5}
                              value={rule.weight}
                              onChange={(value) => {
                                const updatedRules = subRules[selectedRule].map(
                                  (r) =>
                                    r.id === rule.id ? { ...r, weight: value } : r
                                );
                                setSubRules({
                                  ...subRules,
                                  [selectedRule]: updatedRules,
                                });
                              }}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
              <Button
            type="primary"
            onClick={savePrioritySettings}
            loading={loading}
            className=" absolute right-6 bottom-6"
          >
            保存设置
          </Button>
          </Card>
        </div>

        <div className="flex justify-end">
        
          
        </div>
          {/* 添加生成课表状态进度条 */}
        <Card title="课表生成状态" className="">
          <Progress 
            percent={getProgressPercent()} 
            status={getProgressStatus()} 
            format={() => getProgressText()}
          />
          <div className="flex justify-end mt-4">
            <Button 
              type="primary" 
              onClick={handleGenerateSchedule}
              loading={checkingStatus}
              disabled={generatingStatus === 1}
            >
              {generatingStatus === 2 ? "重新生成课表" : "生成课表"}
            </Button>
          </div>
        </Card>

        {/* 添加开学日期选择模态框 */}
        <Modal
          title="设置开学日期"
          visible={isModalVisible}
          onOk={confirmGenerate}
          onCancel={() => setIsModalVisible(false)}
          confirmLoading={loading}
        >
          <div className="mb-4">
            <p className="mb-2">请选择开学日期：</p>
            <DatePicker 
              style={{ width: '100%' }} 
              onChange={(date) => setStartDate(date)}
              placeholder="选择开学日期"
            />
          </div>
          <p className="text-gray-500">注意：生成课表后将无法修改优先级设置</p>
        </Modal>
      </div>
    </Spin>
  );
};

export default Generation;
