import School from '../models/School.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const getSchoolDetail = async (req, res) => {
  try {
    const school = await School.findById(req.params.id);
    res.json(successResponse(school));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const getSchoolByCode = async (req, res) => {
  try {
    const { schoolCode } = req.query;
    const school = await School.findOne({ schoolCode });
    res.json(successResponse(school));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const getAllSchools = async (req, res) => {
  try {
    console.log('获取学校列表请求:', req.path);
    const schools = await School.find();
    console.log('找到学校数量:', schools.length);
    res.json(successResponse(schools));
  } catch (error) {
    console.error('获取学校列表错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

