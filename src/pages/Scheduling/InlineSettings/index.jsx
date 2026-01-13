import React, { useState, useEffect } from "react";
import { Checkbox, Button, Tooltip, message, Radio, Modal, Table, Tag, Space } from "antd";
import { QuestionCircleOutlined, EyeOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { setContinueScheduleAPI, getContinueScheduleAPI } from "@/apis/schedule";

const InlineSettings = () => {
  const navigate = useNavigate();
  const [twoNodeChecks, setTwoNodeChecks] = useState([]);
  const [fourNodeChecks, setFourNodeChecks] = useState([]);
  const [theorySettings, setTheorySettings] = useState({
    twoNode: false,
    fourNode: false,
  });
  const [labSettings, setLabSettings] = useState({
    twoNode: false,
    fourNode: false,
  });
  const [computerSettings, setComputerSettings] = useState({
    twoNode: false,
    fourNode: false,
  });
  const [weekStrategy, setWeekStrategy] = useState({
    type: 0, // 0: 单双周拆分, 1: 降低连排节次
  });
  const [isRuleModalVisible, setIsRuleModalVisible] = useState(false);
  const [ruleData, setRuleData] = useState(null);
  const [loading, setLoading] = useState(false);

  // 获取当前规则数据
  const fetchRuleData = async () => {
    setLoading(true);
    try {
      const taskId = localStorage.getItem("currentTaskId") || "";
      if (!taskId) {
        message.warning('请先创建排课任务');
        setLoading(false);
        return;
      }
      const res = await getContinueScheduleAPI({ taskId });
      console.log('获取数据:', res);
      if (res.code === 200) {
        setRuleData(res.data);
        
        // 更新组件状态以匹配获取的规则
        if (res.data && Object.keys(res.data).length > 0) {
          // 更新理论课设置
          setTheorySettings({
            twoNode: res.data.theoryCourse ? [2, 6].includes(res.data.theoryCourse) : false,
            fourNode: res.data.theoryCourse ? [4, 6].includes(res.data.theoryCourse) : false,
          });
          
          // 更新实验课设置
          setLabSettings({
            twoNode: res.data.experimentCourse ? [2, 6].includes(res.data.experimentCourse) : false,
            fourNode: res.data.experimentCourse ? [4, 6].includes(res.data.experimentCourse) : false,
          });
          
          // 更新上机课设置
          setComputerSettings({
            twoNode: res.data.computerCourse ? [2, 6].includes(res.data.computerCourse) : false,
            fourNode: res.data.computerCourse ? [4, 6].includes(res.data.computerCourse) : false,
          });
          
          // 更新策略设置
          setWeekStrategy({ type: res.data.strategy !== undefined ? res.data.strategy : 0 });
          
          // 更新连排节次
          if (res.data.twoContinueStart) {
            setTwoNodeChecks(res.data.twoContinueStart.split(',').map(Number).filter(n => !isNaN(n)));
          }
          
          if (res.data.fourContinueStart) {
            setFourNodeChecks(res.data.fourContinueStart.split(',').map(Number).filter(n => !isNaN(n)));
          }
        }
      } else {
        message.error(res.message || '获取规则失败');
      }
    } catch (error) {
      console.error('获取规则失败:', error);
      message.error('获取规则失败');
    } finally {
      setLoading(false);
    }
  };

  // 组件加载时获取规则
  useEffect(() => {
    fetchRuleData();
  }, []);

  // 计算禁用的节次
  const getDisabledNodes = (selectedNodes, maxNode, nodeLength) => {
    const disabledNodes = [];
    selectedNodes.forEach(node => {
      // 对于每个选中的节次，计算连排后会占用的节次
      for (let i = 1; i < nodeLength; i++) {
        const occupiedNode = node + i;
        if (occupiedNode <= maxNode) {
          disabledNodes.push(occupiedNode);
        }
      }
    });
    return disabledNodes;
  };

  // 计算两节连排禁用的节次
  // const twoNodeDisabled = getDisabledNodes(twoNodeChecks, 8, 2);
  
  // 计算四节连排禁用的节次
  // const fourNodeDisabled = getDisabledNodes(fourNodeChecks, 5, 4);

  // 处理保存按钮点击
  const handleSave = async () => {
    // 将理论课设置转换为接口需要的格式
    let theoryCourse = 0;
    if (theorySettings.twoNode) theoryCourse += 2;
    if (theorySettings.fourNode) theoryCourse += 4;

    // 将实验课设置转换为接口需要的格式
    let experimentCourse = 0;
    if (labSettings.twoNode) experimentCourse += 2;
    if (labSettings.fourNode) experimentCourse += 4;

    // 将上机课设置转换为接口需要的格式
    let computerCourse = 0;
    if (computerSettings.twoNode) computerCourse += 2;
    if (computerSettings.fourNode) computerCourse += 4;

    try {
      const taskId = localStorage.getItem("currentTaskId") || "";
      if (!taskId) {
        message.warning('请先创建排课任务');
        return;
      }
      
      const params = {
        taskId: taskId,
        twoContinueStart: twoNodeChecks.join(','),
        fourContinueStart: fourNodeChecks.join(','),
        theoryCourse,
        experimentCourse,
        computerCourse,
        strategy: weekStrategy.type
      };

      const res = await setContinueScheduleAPI(params);
      if (res.code === 200) {
        message.success('保存成功');
        // 重新获取规则数据
        fetchRuleData();
      } else {
        message.error(res.message || '保存失败');
      }
    } catch (error) {
      console.error('保存失败:', error);
      message.error('保存失败');
    }
  };

  // 显示规则弹窗
  const showRuleModal = () => {
    setIsRuleModalVisible(true);
  };

  // 关闭规则弹窗
  const handleRuleModalCancel = () => {
    setIsRuleModalVisible(false);
  };

  // 将课程类型值转换为可读文本
  const getCourseTypeText = (value) => {
    const types = [];
    if (value & 2) types.push('2节连排');
    if (value & 4) types.push('4节连排');
    return types.length ? types.join('、') : '不连排';
  };

  // 将策略值转换为可读文本
  const getStrategyText = (value) => {
    return value === 0 ? '单双周拆分' : '降低连排节次';
  };

  return (
    <div className="bg-white p-6 rounded-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">连排设置</h2>
        <Button 
          type="primary" 
          icon={<EyeOutlined />} 
          onClick={showRuleModal}
          className="bg-blue-500"
        >
          查看当前规则
        </Button>
      </div>

      <div className="mb-6">
        <h3 className="mb-4">请设置课程连排开始的节次</h3>
        <div className="mb-4">
          <span className="mr-4">两节连排：</span>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
            <Checkbox
              key={num}
              checked={twoNodeChecks.includes(num)}
              // disabled={twoNodeDisabled.includes(num)}
              onChange={(e) => {
                if (e.target.checked) {
                  setTwoNodeChecks([...twoNodeChecks, num]);
                } else {
                  setTwoNodeChecks(twoNodeChecks.filter((n) => n !== num));
                }
              }}
            >
              {num}
            </Checkbox>
          ))}
        </div>
        <div>
          <span className="mr-4">四节连排：</span>
          {[1, 2, 3, 4, 5].map((num) => (
            <Checkbox
              key={num}
              checked={fourNodeChecks.includes(num)}
              // disabled={fourNodeDisabled.includes(num)}
              onChange={(e) => {
                if (e.target.checked) {
                  setFourNodeChecks([...fourNodeChecks, num]);
                } else {
                  setFourNodeChecks(fourNodeChecks.filter((n) => n !== num));
                }
              }}
            >
              {num}
            </Checkbox>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="mb-4">请勾选多学时课程连排策略(不勾选则不连排)</h3>
        <div className="flex items-center mb-2">
          <span className="w-16">理论：</span>
          <Checkbox
            checked={theorySettings.twoNode}
            onChange={(e) =>
              setTheorySettings({
                ...theorySettings,
                twoNode: e.target.checked,
              })
            }
          >
            2节连排
          </Checkbox>
          <Checkbox
            checked={theorySettings.fourNode}
            onChange={(e) =>
              setTheorySettings({
                ...theorySettings,
                fourNode: e.target.checked,
              })
            }
          >
            4节连排
          </Checkbox>
        </div>
        <div className="flex items-center mb-2">
          <span className="w-16">实验：</span>
          <Checkbox
            checked={labSettings.twoNode}
            onChange={(e) =>
              setLabSettings({ ...labSettings, twoNode: e.target.checked })
            }
          >
            2节连排
          </Checkbox>
          <Checkbox
            checked={labSettings.fourNode}
            onChange={(e) =>
              setLabSettings({ ...labSettings, fourNode: e.target.checked })
            }
          >
            4节连排
          </Checkbox>
        </div>
        <div className="flex items-center">
          <span className="w-16">上机：</span>
          <Checkbox
            checked={computerSettings.twoNode}
            onChange={(e) =>
              setComputerSettings({
                ...computerSettings,
                twoNode: e.target.checked,
              })
            }
          >
            2节连排
          </Checkbox>
          <Checkbox
            checked={computerSettings.fourNode}
            onChange={(e) =>
              setComputerSettings({
                ...computerSettings,
                fourNode: e.target.checked,
              })
            }
          >
            4节连排
          </Checkbox>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center">
          <h3 className="mb-0 mr-2">周学时无法被连排节次整除时的安排策略</h3>
          <Tooltip title="假如一门课每周3学时：单双周拆分：单周：2节(连排)，双周：2节(连排)+2节(连排) 降低连排节次：每周：2节(连排)+1节(单节)">
            <QuestionCircleOutlined />
          </Tooltip>
        </div>
        <div className="mt-2">
          <Radio.Group 
            value={weekStrategy.type}
            onChange={(e) => setWeekStrategy({ type: e.target.value })}
          >
            <Radio value={0}>单双周拆分</Radio>
            <Radio value={1}>降低连排节次</Radio>
          </Radio.Group>
        </div>
      </div>

      <div className="flex justify-end gap-4">
        {/* <Button onClick={() => navigate("/rules")}>规则列表</Button> */}
        <Button type="primary" onClick={handleSave} className="bg-blue-500">保存</Button>
      </div>

      {/* 规则展示弹窗 */}
      <Modal
        title="当前连排规则"
        open={isRuleModalVisible}
        onCancel={handleRuleModalCancel}
        footer={[
          <Button key="back" onClick={handleRuleModalCancel}>
            关闭
          </Button>
        ]}
        width={700}
      >
        {loading ? (
          <div className="text-center py-8">加载中...</div>
        ) : ruleData ? (
          <div className="space-y-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium mb-3">连排开始节次</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-medium mb-2">两节连排：</div>
                  <div className="flex flex-wrap gap-2">
                    {ruleData.twoContinueStart ? 
                      ruleData.twoContinueStart.split(',').map(num => (
                        <Tag key={num} color="blue">{num}</Tag>
                      )) : 
                      <span className="text-gray-500">未设置</span>
                    }
                  </div>
                </div>
                <div>
                  <div className="font-medium mb-2">四节连排：</div>
                  <div className="flex flex-wrap gap-2">
                    {ruleData.fourContinueStart ? 
                      ruleData.fourContinueStart.split(',').map(num => (
                        <Tag key={num} color="green">{num}</Tag>
                      )) : 
                      <span className="text-gray-500">未设置</span>
                    }
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium mb-3">课程连排策略</h3>
              <Table 
                dataSource={[
                  {
                    key: '1',
                    courseType: '理论课',
                    setting: getCourseTypeText(ruleData.theoryCourse),
                  },
                  {
                    key: '2',
                    courseType: '实验课',
                    setting: getCourseTypeText(ruleData.experimentCourse),
                  },
                  {
                    key: '3',
                    courseType: '上机课',
                    setting: getCourseTypeText(ruleData.computerCourse),
                  },
                ]}
                columns={[
                  {
                    title: '课程类型',
                    dataIndex: 'courseType',
                    key: 'courseType',
                    width: '40%',
                  },
                  {
                    title: '连排设置',
                    dataIndex: 'setting',
                    key: 'setting',
                    render: (text) => (
                      <Tag color={text === '不连排' ? 'default' : 'blue'}>{text}</Tag>
                    ),
                  },
                ]}
                pagination={false}
                size="small"
              />
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium mb-3">周学时无法被连排节次整除时的安排策略</h3>
              <div>
                <Tag color="purple" className="text-base px-3 py-1">
                  {getStrategyText(ruleData.strategy)}
                </Tag>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">暂无规则数据</div>
        )}
      </Modal>
    </div>
  );
};

export default InlineSettings;
