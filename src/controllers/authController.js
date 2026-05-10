const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { AppError } = require('../utils/errorHandler');
const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');

const login = async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      throw new AppError(
        'Invalid email or password',
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.INVALID_CREDENTIALS
      );
    }

    const token = generateToken(user._id.toString(), user.email);

    const userObj = user.toJSON();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        expiresIn: 3600,
        user: {
          id: userObj._id,
          email: userObj.email,
          name: userObj.name,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.validatedBody;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new AppError(
        'Email already registered',
        HTTP_STATUS.CONFLICT,
        ERROR_CODES.CONFLICT,
        { field: 'email' }
      );
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    const token = generateToken(user._id.toString(), user.email);
    const userObj = user.toJSON();

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Registration successful',
      data: {
        token,
        expiresIn: 3600,
        user: {
          id: userObj._id,
          email: userObj.email,
          name: userObj.name,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  register,
};
