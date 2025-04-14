import React from "react";
import { Checkbox, List } from "antd";

const FilterList = ({ data, checkedList, onCheckAll, onCheckItem, idField = "班级编号", nameField = "班级名称" }) => {
  const isAllChecked = data.length > 0 && data.every((item) => checkedList.includes(item[idField]));
  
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
      <List
        size="small"
        dataSource={data}
        renderItem={(item) => (
          <List.Item className="p-1">
            <Checkbox
              checked={checkedList.includes(item[idField])}
              onChange={(e) => onCheckItem(item[idField], e.target.checked)}
            >
              {item[nameField]} {item["课程名称"] ? `(${item["课程名称"]})` : ''}
            </Checkbox>
          </List.Item>
        )}
      />
    </div>
  );
};

export default FilterList;
