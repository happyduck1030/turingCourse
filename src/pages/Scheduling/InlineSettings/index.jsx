import React, { useState } from "react";
import { Checkbox, Button, Tooltip } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";

const InlineSettings = () => {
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
    oddEven: false,
    descending: false,
  });

  return (
    <div className="bg-white p-6 rounded-lg">
      <div className="mb-6">
        <h3 className="mb-4">请设置课程连排开始的节次</h3>
        <div className="mb-4">
          <span className="mr-4">两节连排：</span>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
            <Checkbox
              key={num}
              checked={twoNodeChecks.includes(num)}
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
          <Checkbox
            checked={weekStrategy.oddEven}
            onChange={(e) =>
              setWeekStrategy({ ...weekStrategy, oddEven: e.target.checked })
            }
          >
            单双周拆分
          </Checkbox>
          <Checkbox
            checked={weekStrategy.descending}
            onChange={(e) =>
              setWeekStrategy({ ...weekStrategy, descending: e.target.checked })
            }
          >
            降低连排节次
          </Checkbox>
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <Button>规则列表</Button>
        <Button type="primary">保存</Button>
      </div>
    </div>
  );
};

export default InlineSettings;
