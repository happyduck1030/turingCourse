import React from 'react';
import { List, Button } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

const AdjustmentRecords = ({ records, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow-lg p-4 min-w-[300px]">
      <h3 className="text-lg font-medium mb-4">调课记录</h3>
      {records.length === 0 ? (
        <div className="text-gray-500 text-center py-4">暂无调课记录</div>
      ) : (
        <div className="max-h-[250px] overflow-y-auto">
          <List
            size="small"
            dataSource={records}
            renderItem={(record, index) => (
              <List.Item
                className="flex justify-between items-center"
                actions={[
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => onDelete(index)}
                  />
                ]}
              >
                <div className="text-sm">
                  <div>{record.originalCourse.courseData.courseName}</div>
                  <div className="text-gray-500">
                    调整至：第{record.targetWeekday}天 第{record.targetSection}节
                  </div>
                </div>
              </List.Item>
            )}
          />
        </div>
      )}
    </div>
  );
};

export default AdjustmentRecords;