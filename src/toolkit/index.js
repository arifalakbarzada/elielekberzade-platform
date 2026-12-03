import showAllDataSlicer from './slices/showAllDataSlice';
import userSlicer from './slices/userSlice';
import authSlice from './slices/authSlice';
import { configureStore } from '@reduxjs/toolkit';

const store = configureStore({
  reducer: {
    user: userSlicer,
    showAllData: showAllDataSlicer,
    auth: authSlice,
  }
});

export default store;