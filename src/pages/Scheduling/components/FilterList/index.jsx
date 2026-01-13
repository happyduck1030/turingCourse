import React from "react";
import { Checkbox } from "antd";

const FilterList = ({ data, checkedList, onCheckAll, onCheckItem, idField = "班级编号", nameField = "班级名称" }) => {
  const isAllChecked = data.length > 0 && data.every((item) => checkedList.includes(item[idField]));
  
  if (!data || data.length === 0) {
    return (
      <div className="p-2">
        <div className="mb-2">
          <Checkbox checked={false} disabled>
            全选
          </Checkbox>
        </div>
        <div className="text-gray-400 text-center py-4">
          请先选择筛选条件
        </div>
      </div>
    );
  }
  
  return (
    <div className="p-2">
      <div className="mb-2">
        <Checkbox
          checked={isAllChecked}
          onChange={onCheckAll}
          disabled={data.length === 0}
        >
          全选
        </Checkbox>
      </div>
      <div className="max-h-[400px] overflow-y-auto">
        {data.map((item) => (
          <div key={item[idField]} className="p-1 hover:bg-gray-50">
            <Checkbox
              checked={checkedList.includes(item[idField])}
              onChange={(e) => onCheckItem(item[idField], e.target.checked)}
            >
              {item[nameField] || item[idField]} {item["课程名称"] ? `(${item["课程名称"]})` : ''}
            </Checkbox>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FilterList;
