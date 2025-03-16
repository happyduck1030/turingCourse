import React from "react";
import { Checkbox } from "antd";

const FilterList = ({ data, onCheckAll, onCheckItem, checkedList }) => {
  return (
    <>
      <div className="p-2 border-b">
        <Checkbox
          onChange={onCheckAll}
          checked={data.length === checkedList.length && data.length !== 0}
          indeterminate={
            checkedList.length > 0 && checkedList.length < data.length
          }
        >
          全选
        </Checkbox>
      </div>
      <div className="max-h-[300px] overflow-y-auto">
        {data.map((item) => (
          <div id={item["班级编号"]} className="p-2 border-b last:border-0">
            <Checkbox
              checked={checkedList.includes(item["班级编号"])}
              onChange={(e) => onCheckItem(item["班级编号"], e.target.checked)}
            >
              {item["班级编号"]}
            </Checkbox>
          </div>
        ))}
      </div>
    </>
  );
};

export default FilterList;
