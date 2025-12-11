import { UserService } from './userService';

// Create a singleton instance of UserService to be shared across routes
export const userService = new UserService();

