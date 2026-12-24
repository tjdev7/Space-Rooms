export const initialRooms = [
  { id: 1, name: 'Conference Hall', capacity: 20, image: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=400&h=200&fit=crop' },
  { id: 2, name: 'Meeting Room', capacity: 6, image: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?w=400&h=200&fit=crop' },
  { id: 3, name: 'Game Room', capacity: 8, image: 'https://images.unsplash.com/photo-1614005958937-82bcc9316a5b?q=80&w=1031&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
  { id: 4, name: 'Engineer Hub', capacity: 12, image: 'https://plus.unsplash.com/premium_photo-1764691415779-1240207e7c51?q=80&w=871&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
];

export const initialBookings = [
  { id: 1, roomId: 1, date: '2026-07-05', timeSlot: '10:00-11:00', bookedBy: 'Alice' },
  { id: 2, roomId: 2, date: '2026-07-05', timeSlot: '14:00-15:00', bookedBy: 'Bob' },
];

export const TIME_SLOTS = [
  '09:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00',
  '13:00-14:00', '14:00-15:00', '15:00-16:00', '16:00-17:00',
];

export const todayStr = () => new Date().toISOString().split('T')[0];