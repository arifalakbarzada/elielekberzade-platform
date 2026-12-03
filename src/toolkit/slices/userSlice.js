import { createSlice } from '@reduxjs/toolkit'
const userSlicer = createSlice({
  name: 'user',
  initialState: {
    role: '', // Possible roles: 'user', 'admin'
    isLogged: false, // User login state
    userData: null, // User data

  },
  reducers: {
    setRole: (state, action) => {
      state.role = action.payload;
    },
    setIsLogged: (state, action) => {
        state.isLogged = action.payload;
    },
    setUserData: (state, action) => {
        state.userData = action.payload;
    },
    },
});

export const { setRole, setIsLogged, setUserData } = userSlicer.actions;
export default userSlicer.reducer;