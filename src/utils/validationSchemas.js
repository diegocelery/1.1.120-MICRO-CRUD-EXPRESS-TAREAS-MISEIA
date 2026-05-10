const Joi = require('joi');
const { TASK_PRIORITY, TASK_STATUS } = require('../config/constants');

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Invalid email format',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters',
    'any.required': 'Password is required',
  }),
});

const createTaskSchema = Joi.object({
  title: Joi.string().min(3).max(200).required().messages({
    'string.min': 'Title must be at least 3 characters',
    'string.max': 'Title cannot exceed 200 characters',
    'any.required': 'Title is required',
  }),
  description: Joi.string().max(2000).optional(),
  priority: Joi.string()
    .valid(...Object.values(TASK_PRIORITY))
    .default(TASK_PRIORITY.MEDIUM),
  dueDate: Joi.date().iso().optional(),
  tags: Joi.array().items(Joi.string()).max(10).optional(),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(3).max(200).optional(),
  description: Joi.string().max(2000).optional(),
  priority: Joi.string()
    .valid(...Object.values(TASK_PRIORITY))
    .optional(),
  status: Joi.string()
    .valid(...Object.values(TASK_STATUS))
    .optional(),
  dueDate: Joi.date().iso().optional(),
  tags: Joi.array().items(Joi.string()).max(10).optional(),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

const queryParamsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string()
    .valid(...Object.values(TASK_STATUS))
    .optional(),
  priority: Joi.string()
    .valid(...Object.values(TASK_PRIORITY))
    .optional(),
  sortBy: Joi.string()
    .valid('createdAt', 'dueDate', 'priority', 'title')
    .default('createdAt'),
  sortOrder: Joi.string()
    .valid('asc', 'desc')
    .default('desc'),
  search: Joi.string().optional(),
});

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map(err => ({
        field: err.path.join('.'),
        message: err.message,
        value: err.context.value,
      }));
      return res.status(422).json({
        success: false,
        error: 'ValidationError',
        message: 'Request validation failed',
        details: { errors },
        timestamp: new Date().toISOString(),
      });
    }

    req.validatedBody = value;
    next();
  };
};

const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map(err => ({
        field: err.path.join('.'),
        message: err.message,
      }));
      return res.status(422).json({
        success: false,
        error: 'ValidationError',
        message: 'Query validation failed',
        details: { errors },
        timestamp: new Date().toISOString(),
      });
    }

    req.validatedQuery = value;
    next();
  };
};

module.exports = {
  loginSchema,
  createTaskSchema,
  updateTaskSchema,
  queryParamsSchema,
  validate,
  validateQuery,
};
