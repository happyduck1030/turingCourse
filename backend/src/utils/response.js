// 统一响应格式
export const successResponse = (data = null, message = '操作成功') => {
  return {
    code: 200,
    message,
    data
  };
};

export const errorResponse = (message = '操作失败', code = 500, data = null) => {
  return {
    code,
    message,
    data
  };
};

export const paginationResponse = (rows, total, page, size) => {
  return {
    code: 200,
    message: '查询成功',
    data: {
      rows,
      total
    }
  };
};



