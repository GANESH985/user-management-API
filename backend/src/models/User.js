const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [0, 'Name must be at least 1 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long']
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      delete ret.password;
      return ret;
    }
  }
});

// Index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ name: 'text' });

class User {
  static async findAll() {
    try {
      const users = await mongoose.model('User').find({}).sort({ createdAt: -1 });
      return users;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
      }
      const user = await mongoose.model('User').findById(id);
      return user;
    } catch (error) {
      throw error;
    }
  }

  static async findByEmail(email) {
    try {
      const user = await mongoose.model('User').findOne({ email: email.toLowerCase() });
      return user;
    } catch (error) {
      throw error;
    }
  }

  static async create(userData) {
    try {
      const { name, email, password } = userData;
      
      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      
      const UserModel = mongoose.model('User');
      const user = new UserModel({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword
      });
      
      const savedUser = await user.save();
      return savedUser;
    } catch (error) {
      if (error.code === 11000) {
        const duplicateError = new Error('User with this email already exists');
        duplicateError.statusCode = 409;
        throw duplicateError;
      }
      throw error;
    }
  }

  static async update(id, userData) {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
      }

      const { name, email, password } = userData;
      const updateData = {
        name: name.trim(),
        email: email.toLowerCase().trim()
      };
      
      if (password) {
        const saltRounds = 12;
        updateData.password = await bcrypt.hash(password, saltRounds);
      }
      
      const user = await mongoose.model('User').findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );
      
      return user;
    } catch (error) {
      if (error.code === 11000) {
        const duplicateError = new Error('Email already taken by another user');
        duplicateError.statusCode = 409;
        throw duplicateError;
      }
      throw error;
    }
  }

  static async delete(id) {
    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return false;
      }
      
      const result = await mongoose.model('User').findByIdAndDelete(id);
      return !!result;
    } catch (error) {
      throw error;
    }
  }

  static async searchByName(name) {
    try {
      const users = await mongoose.model('User').find({
        name: { $regex: name, $options: 'i' }
      }).sort({ name: 1 });
      
      return users;
    } catch (error) {
      throw error;
    }
  }

  static async validatePassword(email, password) {
    try {
      const user = await mongoose.model('User').findOne({ 
        email: email.toLowerCase() 
      }).select('+password');
      
      if (!user) return null;
      
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) return null;
      
      // Return user without password
      const userObject = user.toObject();
      delete userObject.password;
      return userObject;
    } catch (error) {
      throw error;
    }
  }

  static async count() {
    try {
      return await mongoose.model('User').countDocuments();
    } catch (error) {
      throw error;
    }
  }
}

// Create the model
mongoose.model('User', userSchema);

module.exports = User;