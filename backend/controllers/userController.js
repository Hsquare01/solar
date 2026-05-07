const userService = require('../services/userService');

const HTTP_STATUS = require('../constants/httpStatus');
const MESSAGES = require('../constants/messages');
const sendResponse = require('../utils/response');

const FRONTEND_URL = process.env.FRONTEND_URL || process.env.APP_URL || "";

/**
 * ✅ Dashboard
 */
const getDashboard = async (req, res) => {
  try {
    const data = await userService.getUserDashboardData(
      req.user._id,
      FRONTEND_URL
    );

    return sendResponse(res, {
      statusCode: HTTP_STATUS.OK,
      message: MESSAGES.USER.DASHBOARD_FETCHED,
      data
    });

  } catch (err) {
    return sendResponse(res, {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      success: false,
      message: err.message || MESSAGES.COMMON.SERVER_ERROR
    });
  }
};

/**
 * ✅ Profile
 */
const getProfile = async (req, res) => {
  try {
    const user = await userService.getUserProfileData(
      req.user._id,
      FRONTEND_URL
    );

    return sendResponse(res, {
      statusCode: HTTP_STATUS.OK,
      message: MESSAGES.USER.PROFILE_FETCHED,
      data: user
    });

  } catch (err) {
    return sendResponse(res, {
      statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR
    });
  }
};

/**
 * ✅ Get All Users (Admin)
 */
const getAllUsers = async (req, res) => {
  try {
    const result = await userService.getAllUsers(
      req.query,
      FRONTEND_URL
    );

    return sendResponse(res, {
      statusCode: HTTP_STATUS.OK,
      message: MESSAGES.USER.FETCHED || "Users fetched successfully",
      data: result.data,
      meta: result.pagination
    });

  } catch (err) {
    return sendResponse(res, {
      statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      success: false,
      message: MESSAGES.COMMON.SERVER_ERROR
    });
  }
};

/**
 * ✅ Get User By ID (Admin)
 */
const getUserById = async (req, res) => {
  try {
    const user = await userService.getUserById(req.params.id);

    return sendResponse(res, {
      statusCode: HTTP_STATUS.OK,
      message: MESSAGES.USER.SINGLE_FETCHED || "User fetched successfully",
      data: user
    });

  } catch (err) {
    return sendResponse(res, {
      statusCode: HTTP_STATUS.NOT_FOUND,
      success: false,
      message: err.message || MESSAGES.USER.NOT_FOUND
    });
  }
};

/**
 * ✅ Delete User
 */
const deleteUserById = async (req, res) => {
  try {
    await userService.deleteUser(req.params.id);

    return sendResponse(res, {
      statusCode: HTTP_STATUS.OK,
      message: MESSAGES.USER.DELETED || "User deleted successfully"
    });

  } catch (err) {
    return sendResponse(res, {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      success: false,
      message: err.message || MESSAGES.COMMON.SERVER_ERROR
    });
  }
};

module.exports = {
  getDashboard,
  getProfile,
  getAllUsers,
  getUserById,
  deleteUserById,
};