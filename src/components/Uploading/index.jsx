import React, { useState } from "react";
import { Button, Modal, Upload, message } from "antd";
import { createStyles, useTheme } from "antd-style";
import {
  InboxOutlined,
  LoadingOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";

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

// 添加新的图标导入
const Uploading = ({
  onUploadSuccess,
  uploadAPI,
  getAPI,
  downloadAPI,
  buttonText = "上传数据",
} = {}) => {
  // 添加 props
  // 对话框组件
  const [isModalOpen, setIsModalOpen] = useState([false, false]);
  const [uploadStatus, setUploadStatus] = useState("idle");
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
  // const handleUpload = (file) => {
  //   const reader = new FileReader();
  //   reader.onload = async (e) => {
  //     try {
  //       const data = new Uint8Array(e.target.result);
  //       const workbook = XLSX.read(data, { type: "array" });
  //       const firstSheet = workbook.Sheets[workbook.SheetNames[0]];

  //       // 先读取第一行数据
  //       const firstRowData = XLSX.utils.sheet_to_json(firstSheet, {
  //         range: 0,
  //         header: 1,
  //       })[0];

  //       // 判断第一行是否为表单名称（如果第一行只有一个单元格，很可能是表单名称）
  //       const startRange = firstRowData.length === 1 ? 1 : 0;

  //       // 根据判断结果决定从哪一行开始读取
  //       const jsonData = XLSX.utils.sheet_to_json(firstSheet, {
  //         range: startRange,
  //         defval: "",
  //         blankrows: false,
  //       });

  //       if (jsonData.length > 0) {
  //         const cols = Object.keys(jsonData[0]).map((key) => ({
  //           title: key,
  //           dataIndex: key,
  //           key: key,
  //           width: 120,
  //           align: "center",
  //           ellipsis: true,
  //         }));
  //         try {
  //           // const taskId = localStorage.getItem("currentTaskId");
  //           // if (!taskId) {
  //           //   message.error("请先创建排课任务");
  //           // }
  //           // const res = await uploadAPI("0", file);
  //           const res = await uploadAPI(taskId, file);
  //           // if (res.code === 200) {
  //           //   // 将数据传递给父组件
  //           //   if (onUploadSuccess) {
  //           //     onUploadSuccess(jsonData, cols);
  //           //   }

  //           //   message.success("上传成功！");
  //           //   console.log("upload组件打印上传数据" + JSON.stringify(jsonData));
  //           //   console.log("调用上传API" + JSON.stringify(res));
  //           // }
  //           console.log(jsonData);
  //           console.log(cols);
  //           onUploadSuccess(jsonData, cols);
  //         } catch {
  //           message.error("上传失败！");
  //           return;
  //         }
  //       }
  //     } catch (error) {
  //       message.error("文件解析失败：" + error);
  //     }
  //   };
  //   reader.readAsArrayBuffer(file);
  //   return false;
  // };

  const handleUpload = async (file) => {
    try {
      setUploadStatus("loading");
      const taskId = localStorage.getItem("currentTaskId");
      console.log("taskId   " + taskId);
      if (!taskId) {
        message.error("请先创建排课任务");
        setUploadStatus("idle");
        return;
      }
      const uploadRes = await uploadAPI(taskId, file);
      console.log("uploadRes   ", uploadRes);
      if (uploadRes.code === 200) {
        setUploadStatus("success");
        message.success("上传成功！");
        // 将数据传递给父组件
        if (onUploadSuccess) {
          // 如果提供了 getAPI，则先获取数据再调用 onUploadSuccess
          if (getAPI && typeof getAPI === 'function') {
            try {
              const getRes = await getAPI({
                taskId: taskId,
                page: 1,
                size: 1000,
              });
              console.log("getRes   ", getRes);
              onUploadSuccess(getRes.data);
            } catch (error) {
              console.error("获取数据失败:", error);
              message.error("上传成功，但获取数据失败: " + (error.message || "未知错误"));
            }
          } else {
            // 如果没有提供 getAPI，直接调用 onUploadSuccess，让父组件自己处理数据刷新
            onUploadSuccess(uploadRes.data);
          }
        }
      } else {
        setUploadStatus("idle");
        message.error("上传失败！" + (uploadRes.message || "请检查文件格式是否正确"));
      }
    } catch (error) {
      setUploadStatus("idle");
      console.error("上传错误:", error);
      message.error("上传失败！" + (error.response?.data?.message || error.message || ""));
      return false; // 阻止文件上传
    }
    return false; // 阻止默认上传行为，因为我们手动处理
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
        {buttonText}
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
                onClick={async () => {
                  try {
                    // 下载模板不需要taskId
                    const res = await downloadAPI();
                    console.log('下载响应:', res);
                    // 检查响应类型
                    if (res instanceof Blob) {
                      const url = window.URL.createObjectURL(res);
                      const link = document.createElement("a");
                      link.href = url;
                      link.download = "教室信息模板.xlsx";
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      window.URL.revokeObjectURL(url);
                      message.success("下载成功");
                    } else if (res?.data instanceof Blob) {
                      // 如果axios返回的是{data: Blob}格式
                      const url = window.URL.createObjectURL(res.data);
                      const link = document.createElement("a");
                      link.href = url;
                      link.download = "教室信息模板.xlsx";
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      window.URL.revokeObjectURL(url);
                      message.success("下载成功");
                    } else {
                      console.error("响应格式错误:", res);
                      message.error("下载模板失败: 响应格式不正确");
                    }
                  } catch (error) {
                    console.error("下载错误:", error);
                    message.error("下载模板失败: " + (error.message || "未知错误"));
                  }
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
            {uploadStatus === "loading" ? (
              <LoadingOutlined
                style={{ fontSize: 48, color: "#1890ff" }}
                spin
              />
            ) : uploadStatus === "success" ? (
              <CheckCircleOutlined style={{ fontSize: 48, color: "#52c41a" }} />
            ) : (
              <InboxOutlined style={{ fontSize: 48 }} />
            )}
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
