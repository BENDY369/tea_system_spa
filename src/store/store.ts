import { configureStore } from "@reduxjs/toolkit"
import usersReducer from "./slices/usersSlice"
import clientsReducer from "./slices/clientsSlice"
import evaluationsReducer from "./slices/evaluationSlice"
import activitiesReducer from "./slices/activitiesSlice"
import treatmentPlanReducer from "./slices/treatmentPlanSlice"
import personalizedTreatmentReducer from "./slices/personalizedTreatmentSlice"
import aiSystemReducer from "./slices/iaSystemSlice"
import communicationReducer from "./slices/communicationSlice"
import patientReducer from './slices/patientSlice'
import activitiessReducer from './slices/activitiessSlice'
import notificationsReducer from './slices/notificationsSlice'
import userReducer from "./slices/userSlice"

export const store = configureStore({
  reducer: {
    user: userReducer,
    users: usersReducer,
    clients: clientsReducer,
    evaluations: evaluationsReducer,
    activities: activitiesReducer,
    treatmentPlans: treatmentPlanReducer,
    personalizedTreatments: personalizedTreatmentReducer,
    aiSystem: aiSystemReducer,
    communication: communicationReducer,
    patients: patientReducer,
    activitiess: activitiessReducer,
    notifications: notificationsReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch