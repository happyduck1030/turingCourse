import React, { useState } from "react";
import { Card, InputNumber, Button } from "antd";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { MenuOutlined } from "@ant-design/icons";

const Generation = () => {
  const [mainRules, setMainRules] = useState([
    { id: "1", title: "课程性质", weight: 5, order: 1 },
    { id: "2", title: "开课院系", weight: 3, order: 2 },
    { id: "3", title: "学生所在院系", weight: 3, order: 3 },
    { id: "4", title: "学时类型", weight: 1, order: 4 },
    { id: "5", title: "课程类型", weight: 1, order: 5 },
  ]);

  const [subRules, setSubRules] = useState({
    1: [
      { id: "sub1", title: "必修课", weight: 5 },
      { id: "sub2", title: "专业选修课", weight: 3 },
      { id: "sub3", title: "专业拓展课", weight: 3 },
      { id: "sub4", title: "公共必修课", weight: 1 },
      { id: "sub5", title: "公共选修课", weight: 1 },
    ],
  });

  const [selectedRule, setSelectedRule] = useState("1");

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

  return (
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

      <Card title="课程性质优先级调整" className="w-1/2">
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
      </Card>

      <Button
        type="primary"
        className="fixed bottom-4 right-4"
        onClick={() => {
          // 处理开始生成逻辑
        }}
      >
        开始生成
      </Button>
    </div>
  );
};

export default Generation;
