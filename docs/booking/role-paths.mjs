// Suggested pilot reading paths; editable in each guide's internal editor.
const path=(role,stage,order)=>({role,stage,order});
const team=(stage,order)=>['receptionist','assistant','administrator'].map(role=>path(role,stage,order));
export const bookingRolePaths={
  'team-calendar':[path('receptionist','start',10),path('assistant','start',10),path('administrator','start',50)],
  'availability':[path('receptionist','start',20),path('administrator','start',40)],
  'book-call':team('requests',10),
  'leave-message':team('requests',20),
  'manual-booking':team('requests',30),
  'email-status':team('prepare',20),
  'change-call':team('changes',10),
  'appointment-types':[path('administrator','start',10)],
  'team-settings':[path('administrator','start',20)],
  'booking-rules':[path('administrator','start',30)],
  'prep-form':[path('administrator','prepare',10)],
};
