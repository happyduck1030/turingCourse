import React from "react";
import {
  IdcardOutlined,
  FieldTimeOutlined,
  BookOutlined,
  NumberOutlined,
  BankOutlined,
  HomeOutlined,
  CalendarOutlined,
  UserOutlined,
} from "@ant-design/icons";

const Popover = ({ children }) => {
  return (
    <div className="bg-white rounded-lg shadow-[0_0_20px_rgba(0,0,0,0.1)] p-4 min-w-[300px]">
      <div className="space-y-3">
        <div className="flex items-center">
          <BookOutlined className="text-cyan-500 text-lg mr-2" />
          <span className="text-gray-600">课程名称：</span>
          <span className="ml-2 text-gray-800">{children.courseName}</span>
        </div>

        <div className="flex items-center">
          <UserOutlined className="text-indigo-500 text-lg mr-2" />
          <span className="text-gray-600">教师：</span>
          <span className="ml-2 text-gray-800">{children.teacher}</span>
        </div>

        <div className="flex items-center">
          <IdcardOutlined className="text-blue-500 text-lg mr-2" />
          <span className="text-gray-600">ID：</span>
          <span className="ml-2 text-gray-800">{children.id}</span>
        </div>

        <div className="flex items-center">
          <FieldTimeOutlined className="text-orange-500 text-lg mr-2" />
          <span className="text-gray-600">节次：</span>
          <span className="ml-2 text-gray-800">{children.section}</span>
        </div>

        <div className="flex items-center">
          <NumberOutlined className="text-purple-500 text-lg mr-2" />
          <span className="text-gray-600">课程号：</span>
          <span className="ml-2 text-gray-800">{children.courseCode}</span>
        </div>

        <div className="flex items-center">
          <BankOutlined className="text-green-500 text-lg mr-2" />
          <span className="text-gray-600">地点：</span>
          <span className="ml-2 text-gray-800">{children.location}</span>
        </div>

        <div className="flex items-center">
          <HomeOutlined className="text-yellow-500 text-lg mr-2" />
          <span className="text-gray-600">楼层：</span>
          <span className="ml-2 text-gray-800">{children.floor}</span>
        </div>

        <div className="flex items-center">
          <CalendarOutlined className="text-red-500 text-lg mr-2" />
          <span className="text-gray-600">日程时间：</span>
          <span className="ml-2 text-gray-800">{children.scheduleTime}</span>
        </div>
      </div>
    </div>
  );
};

export default Popover;
