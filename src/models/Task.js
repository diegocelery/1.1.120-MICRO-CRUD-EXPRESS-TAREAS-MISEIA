const mongoose = require('mongoose');
const { TASK_PRIORITY, TASK_STATUS } = require('../config/constants');

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITY),
      default: TASK_PRIORITY.MEDIUM,
    },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: TASK_STATUS.PENDING,
    },
    dueDate: {
      type: Date,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function (v) {
          return v.length <= 10;
        },
        message: 'Maximum 10 tags allowed',
      },
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ userId: 1, createdAt: -1 });
taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });

taskSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj._links = {
    self: { href: `/api/v1/tasks/${this._id}` },
    update: { href: `/api/v1/tasks/${this._id}`, method: 'PATCH' },
    delete: { href: `/api/v1/tasks/${this._id}`, method: 'DELETE' },
    collection: { href: '/api/v1/tasks' },
  };
  return obj;
};

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
