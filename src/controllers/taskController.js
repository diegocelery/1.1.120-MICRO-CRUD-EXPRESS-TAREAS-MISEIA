const Task = require('../models/Task');
const { AppError } = require('../utils/errorHandler');
const { HTTP_STATUS, ERROR_CODES } = require('../config/constants');

const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, tags } = req.validatedBody;

    const task = await Task.create({
      userId: req.user.userId,
      title,
      description,
      priority,
      dueDate,
      tags: tags || [],
    });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Task created successfully',
      data: task.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const { page, pageSize, status, priority, sortBy, sortOrder, search } =
      req.validatedQuery;

    const filter = { userId: req.user.userId };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const totalItems = await Task.countDocuments(filter);

    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const tasks = await Task.find(filter)
      .sort(sortObj)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .exec();

    const totalPages = Math.ceil(totalItems / pageSize);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Tasks retrieved successfully',
      data: {
        items: tasks.map(task => task.toJSON()),
        pagination: {
          page,
          pageSize,
          totalItems,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
        _links: {
          self: { href: `/api/v1/tasks?page=${page}&pageSize=${pageSize}` },
          ...(page < totalPages && {
            next: { href: `/api/v1/tasks?page=${page + 1}&pageSize=${pageSize}` },
          }),
          ...(page > 1 && {
            prev: { href: `/api/v1/tasks?page=${page - 1}&pageSize=${pageSize}` },
          }),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findOne({
      _id: id,
      userId: req.user.userId,
    });

    if (!task) {
      throw new AppError(
        'Task not found',
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
        { taskId: id }
      );
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Task retrieved successfully',
      data: task.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.validatedBody;

    const task = await Task.findOneAndUpdate(
      { _id: id, userId: req.user.userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!task) {
      throw new AppError(
        'Task not found',
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
        { taskId: id }
      );
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Task updated successfully',
      data: task.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

const replaceTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, priority, status, dueDate, tags } =
      req.validatedBody;

    const task = await Task.findOneAndUpdate(
      { _id: id, userId: req.user.userId },
      {
        title,
        description,
        priority,
        status,
        dueDate,
        tags: tags || [],
      },
      { new: true, runValidators: true }
    );

    if (!task) {
      throw new AppError(
        'Task not found',
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
        { taskId: id }
      );
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Task replaced successfully',
      data: task.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
    });

    if (!task) {
      throw new AppError(
        'Task not found',
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
        { taskId: id }
      );
    }

    res.status(HTTP_STATUS.NO_CONTENT).json();
  } catch (error) {
    next(error);
  }
};

const getTaskStats = async (req, res, next) => {
  try {
    const now = new Date();

    const totalTasks = await Task.countDocuments({ userId: req.user.userId });

    const byStatus = await Task.aggregate([
      { $match: { userId: req.user.userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const byPriority = await Task.aggregate([
      { $match: { userId: req.user.userId } },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    const completed = await Task.countDocuments({
      userId: req.user.userId,
      status: 'completed',
    });

    const overdue = await Task.countDocuments({
      userId: req.user.userId,
      dueDate: { $lt: now },
      status: { $ne: 'completed' },
    });

    const dueToday = await Task.countDocuments({
      userId: req.user.userId,
      dueDate: {
        $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
        $lt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
      },
      status: { $ne: 'completed' },
    });

    const dueSoon = await Task.countDocuments({
      userId: req.user.userId,
      dueDate: {
        $gte: now,
        $lt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
      },
      status: { $ne: 'completed' },
    });

    const statusObj = {};
    byStatus.forEach(({ _id, count }) => {
      statusObj[_id] = count;
    });

    const priorityObj = {};
    byPriority.forEach(({ _id, count }) => {
      priorityObj[_id] = count;
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Statistics retrieved successfully',
      data: {
        totalTasks,
        byStatus: statusObj,
        byPriority: priorityObj,
        completionRate: totalTasks > 0 ? ((completed / totalTasks) * 100).toFixed(2) : 0,
        overdueTasks: overdue,
        dueToday,
        dueSoon,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  replaceTask,
  deleteTask,
  getTaskStats,
};
