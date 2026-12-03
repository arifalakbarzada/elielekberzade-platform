import { createSlice } from "@reduxjs/toolkit";

const showAllDataSlice = createSlice({
  name: "showAllData",
  initialState: {   
    showAllData: false,
    allData: [],
  },
  reducers: {

    setShowAllData: (state, action) => {
        state.showAllData = action.payload;
    },
    setAllData: (state, action) => {
        state.allData = action.payload;
    },
    createNewData: (state, action) => {
        state.allData.push(action.payload);
    },
    editData: (state, action) => {
        const { id, updatedData } = action.payload;
        const index = state.allData.findIndex((data) => data.id === id);
        if (index !== -1) {
            state.allData[index] = { ...state.allData[index], ...updatedData };
        }
    },
    deleteData: (state, action) => {
        const idToDelete = action.payload;
        state.allData = state.allData.filter((data) => data.id !== idToDelete);
    }
  },
});


export const { setShowAllData, setAllData, createNewData, editData, deleteData } = showAllDataSlice.actions;
export default showAllDataSlice.reducer;
