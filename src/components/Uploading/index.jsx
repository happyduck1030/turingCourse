import React, { useState } from "react";
import { Button, Modal, Upload, message } from "antd";
import { createStyles, useTheme } from "antd-style";
import { InboxOutlined } from "@ant-design/icons";
import * as XLSX from "xlsx";

// 将 useStyle 移到组件外部
const useStyle = createStyles(({ token }) => ({
  "my-modal-body": {
    background: token.blue1,
    padding: token.paddingSM,
  },
  "my-modal-mask": {
    boxShadow: `inset 0 0 15px #fff`,
  },
  "my-modal-header": {
    borderBottom: `1px dotted ${token.colorPrimary}`,
  },
  "my-modal-footer": {
    color: token.colorPrimary,
  },
  "my-modal-content": {
    border: "1px solid #333",
  },
}));

const Uploading = ({ onUploadSuccess, uploadAPI }) => {
  // 添加 props
  // 对话框组件
  const [isModalOpen, setIsModalOpen] = useState([false, false]);
  const { styles } = useStyle();
  const token = useTheme();
  const toggleModal = (idx, target) => {
    setIsModalOpen((p) => {
      p[idx] = target;
      return [...p];
    });
  };
  const classNames = {
    body: styles["my-modal-body"],
    mask: styles["my-modal-mask"],
    header: styles["my-modal-header"],
    footer: styles["my-modal-footer"],
    content: styles["my-modal-content"],
  };
  const modalStyles = {
    header: {
      borderLeft: `5px solid ${token.colorPrimary}`,
      borderRadius: 0,
      paddingInlineStart: 5,
    },
    body: {
      boxShadow: "inset 0 0 5px #999",
      borderRadius: 5,
    },
    mask: {
      backdropFilter: "blur(10px)",
    },
    footer: {
      borderTop: "1px solid #333",
    },
    content: {
      boxShadow: "0 0 30px #999",
    },
  };
  //拖拽上传文件
  const { Dragger } = Upload;
  const handleUpload = (file) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];

        // 先读取第一行数据
        const firstRowData = XLSX.utils.sheet_to_json(firstSheet, {
          range: 0,
          header: 1,
        })[0];

        // 判断第一行是否为表单名称（如果第一行只有一个单元格，很可能是表单名称）
        const startRange = firstRowData.length === 1 ? 1 : 0;

        // 根据判断结果决定从哪一行开始读取
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, {
          range: startRange,
          defval: "",
          blankrows: false,
        });

        if (jsonData.length > 0) {
          const cols = Object.keys(jsonData[0]).map((key) => ({
            title: key,
            dataIndex: key,
            key: key,
            width: 120,
            align: "center",
            ellipsis: true,
          }));
          try {
            const taskId = localStorage.getItem("currentTaskId");
            if (!taskId) {
              message.error("请先创建排课任务");
            }
            const res = await uploadAPI("0", file);
            // const res = await uploadAPI(taskId, file);

            // 将数据传递给父组件
            onUploadSuccess(jsonData, cols);
            message.success("上传成功！");
            // console.log("upload组件打印上传数据" + JSON.stringify(jsonData));
            console.log("调用上传API" + JSON.stringify(res));
          } catch(error){
            message.error("上传失败！");
            console.log("上传失败！",error);
            return;
          }
        }
      } catch (error) {
        message.error("文件解析失败：" + error);
      }
    };
    reader.readAsArrayBuffer(file);
    return false;
  };

  const uploadProps = {
    name: "file",
    multiple: false, // 禁止多文件上传
    accept: ".xlsx,.xls", // 限制文件类型
    beforeUpload: handleUpload,
    maxCount: 1, // 最大上传数量为1
  };
  return (
    <div>
      <Button type="primary" onClick={() => toggleModal(0, true)}>
        上传数据
      </Button>
      <Modal
        title="上传信息"
        open={isModalOpen[0]}
        onOk={() => toggleModal(0, false)}
        onCancel={() => toggleModal(0, false)}
        footer={[
          <div key="footer" className="w-full mt-4">
            <div>
              <Button
                className="mr-2"
                key="download"
                type="primary"
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = "/src/assets/template.xlsx";
                  link.download = "班级信息模板.xlsx";
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
              >
                下载模板
              </Button>
              <Button key="cancel" onClick={() => toggleModal(0, false)}>
                取消
              </Button>
            </div>
          </div>,
        ]}
        classNames={classNames}
        styles={modalStyles}
      >
        <p className="p-4 text-wrap">
          只允许.xls、.xlsx格式文档；
          为保证导入有效性，请先下载模板，根据模板填写！
        </p>
        <Dragger {...uploadProps}>
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
          <p className="ant-upload-hint">
            支持 .xlsx 或 .xls 格式的 Excel 文件
          </p>
        </Dragger>
      </Modal>
    </div>
  );
};
export default Uploading;
